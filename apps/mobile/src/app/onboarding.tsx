import { useAuth } from '@clerk/expo';
import { ArrowLeft01Icon, Cancel01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  BackHandler,
  KeyboardAvoidingView,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CertificatePreview } from '@/certificate';
import { Body, Button, ErrorText, Footer, Input, Option, Options, Screen } from '@/components';
import { Flag } from '@/flag';
import { api, type User } from '@/lib/api';
import { COUNTRIES, LANGUAGES, PILLARS } from '@/lib/civic';
import { useMe, useSetMe } from '@/lib/me';
import { notify } from '@/lib/notify';
import { nameSchema } from '@/lib/schemas';
import { useZodForm } from '@/lib/use-zod-form';
import { Bone, Skeleton } from '@/loading';
import { font, useColors } from '@/theme';

// The same questions, wording and saving rules as apps/web/src/views/Onboarding.jsx.
const STEPS = ['country', 'language', 'topic', 'name', 'done'] as const;
const QUESTIONS = STEPS.length - 1;

// Resume at the first unanswered question. Topic is optional, so anyone without one lands there before the name.
function resumeStep(user: User) {
  if (user.onboarded || !user.country) return 0;
  if (!user.preferred_language) return 1;
  return user.pillar ? 3 : 2;
}

export default function Onboarding() {
  const { data: user, isPending, refetch } = useMe();
  if (user) return <OnboardingForm user={user} />;
  return (
    <Screen>
      {isPending ? (
        <OnboardingSkeleton />
      ) : (
        <>
          <ErrorText>We couldn’t load your profile. Check your connection and try again.</ErrorText>
          <Button title="Try again" onPress={() => refetch()} />
          <Button title="Go back" variant="text" onPress={() => router.dismissTo('/')} />
        </>
      )}
    </Screen>
  );
}

function OnboardingSkeleton() {
  return (
    <Skeleton>
      <Bone height={8} />
      <View style={styles.skeletonQuestion}>
        <Bone height={88} />
      </View>
      {[0, 1, 2, 3, 4].map((i) => (
        <Bone key={i} height={56} />
      ))}
    </Skeleton>
  );
}

function OnboardingForm({ user }: { user: User }) {
  const c = useColors();
  const { signOut } = useAuth();
  const queryClient = useQueryClient();
  const setMe = useSetMe();
  const [editing] = useState(user.onboarded);
  const [step, setStep] = useState(() => resumeStep(user));
  const form = useZodForm(nameSchema, { name: user.full_name ?? '' });
  const [country, setCountry] = useState(user.country ?? '');
  const [lang, setLang] = useState(user.preferred_language ?? 'English');
  const [pillar, setPillar] = useState(user.pillar ?? '');
  const [saving, setSaving] = useState(false);

  const key = STEPS[step];
  const name = form.values.name.trim();
  const firstName = name.split(' ')[0];

  const [title, tip] = {
    country: [
      'Where are you learning from?',
      `${editing ? 'Let’s update your profile.' : `Akwaaba${firstName ? `, ${firstName}` : ''}!`} Some courses cover laws and funds for one country only.`,
    ],
    language: [
      'Which language do you learn best in?',
      `${country === 'Other' ? 'Got it.' : `Nice, ${country}!`} You can change this any time.`,
    ],
    topic: ['What do you want to understand first?', 'Pick one, or skip and browse everything.'],
    name: [
      'What name should your certificates show?',
      'Last one. Spell it the way you want it on an official record.',
    ],
    done: [
      `You’re all set, ${firstName}`,
      'Here’s what I saved. You can change it any time from your profile.',
    ],
  }[key];

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(title);
    // Only when the step changes, not while the name in the title is being typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const leave = () => {
    if (editing) return router.dismissTo('/profile');
    Alert.alert(
      'Log out and exit setup?',
      'Your answers so far are saved. You can pick up where you left off next time you sign in.',
      [
        { text: 'Keep going', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            queryClient.clear();
          },
        },
      ],
    );
  };

  const back = () => {
    if (saving) return;
    if (key === 'done') router.dismissTo('/');
    else if (step > 0) setStep(step - 1);
    else leave();
  };

  // Android's back button steps back through the questions instead of leaving setup.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  });

  // Best effort, so a returning learner resumes here. The final save resends everything.
  const next = (answer: Parameters<typeof api.updateMe>[0]) => {
    api.updateMe(answer).catch(() => {});
    setStep(step + 1);
  };

  const save = async () => {
    const valid = form.validate();
    if (!valid || saving) return;
    setSaving(true);
    try {
      setMe(
        await api.updateMe({
          full_name: valid.name,
          country,
          preferred_language: lang,
          pillar: pillar || null,
          onboarded: true,
        }),
      );
      setStep(QUESTIONS);
    } catch (e) {
      notify.error(
        e instanceof Error && e.message
          ? e.message
          : 'We couldn’t save your profile. Check your connection and try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const footer = {
    country: <Button title="Continue" disabled={!country} onPress={() => next({ country })} />,
    language: <Button title="Continue" onPress={() => next({ preferred_language: lang })} />,
    topic: (
      <>
        <Button title="Continue" disabled={!pillar} onPress={() => next({ pillar })} />
        <Button
          title="Skip for now"
          variant="text"
          onPress={() => {
            setPillar('');
            next({ pillar: null });
          }}
        />
      </>
    ),
    name: <Button title="Save my profile" onPress={save} loading={saving} />,
    done: pillar ? (
      <>
        <Button
          title={`Start with ${PILLARS[pillar].short}`}
          onPress={() => router.dismissTo({ pathname: '/courses', params: { pillar } })}
        />
        <Button title="Go to home instead" variant="text" onPress={() => router.dismissTo('/')} />
      </>
    ) : (
      <Button title="Go to home" onPress={() => router.dismissTo('/')} />
    ),
  }[key];

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: c.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        {key === 'done' ? null : (
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={step > 0 ? 'Back' : editing ? 'Close' : 'Exit and log out'}
              hitSlop={10}
              disabled={saving}
              onPress={back}
              style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
            >
              <HugeiconsIcon
                icon={step > 0 ? ArrowLeft01Icon : Cancel01Icon}
                size={26}
                color={c.text}
                strokeWidth={1.8}
              />
            </Pressable>
            <Progress value={step + 1} />
          </View>
        )}

        {/* Keyed by step, so every question starts at the top. */}
        <ScrollView
          key={key}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Guide title={title} tip={tip} />

          {key === 'country' && (
            <Options label="Country">
              {COUNTRIES.map((x) => (
                <Option
                  key={x}
                  label={x}
                  on={country === x}
                  onPress={() => setCountry(x)}
                  lead={<Flag country={x} />}
                />
              ))}
            </Options>
          )}

          {key === 'language' && (
            <Options label="Language">
              {LANGUAGES.map((x) => (
                <Option key={x} label={x} on={lang === x} onPress={() => setLang(x)} />
              ))}
            </Options>
          )}

          {key === 'topic' && (
            <Options label="Topic to start with">
              {Object.entries(PILLARS).map(([k, p]) => (
                // Tapping the chosen topic again clears it, since the step is optional.
                <Option
                  key={k}
                  label={p.label}
                  on={pillar === k}
                  onPress={() => setPillar(pillar === k ? '' : k)}
                />
              ))}
            </Options>
          )}

          {key === 'name' && (
            <View style={styles.form}>
              <Input
                accessibilityLabel="Full name"
                placeholder="e.g. Ama Serwaa Mensah"
                {...form.field('name')}
                autoFocus
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="name"
                textContentType="name"
                maxLength={100}
                returnKeyType="done"
                onSubmitEditing={save}
              />
            </View>
          )}

          {key === 'done' && (
            <View style={styles.form}>
              <View style={[styles.summary, { borderColor: c.border }]}>
                {[
                  ['Certificate name', name],
                  ['Country', country],
                  ['Language', lang],
                  ['Starting with', pillar ? PILLARS[pillar].short : 'Home'],
                ].map(([label, value], i) => (
                  <View
                    key={label}
                    accessible
                    style={[
                      styles.summaryRow,
                      { borderTopColor: c.border, borderTopWidth: i ? StyleSheet.hairlineWidth : 0 },
                    ]}
                  >
                    <Body muted>{label}</Body>
                    <Body style={styles.summaryValue}>{value}</Body>
                  </View>
                ))}
              </View>
              <CertificatePreview name={name} />
            </View>
          )}
        </ScrollView>

        <Footer>{footer}</Footer>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Progress({ value }: { value: number }) {
  const c = useColors();
  const done = value / QUESTIONS;
  const [progress] = useState(() => new Animated.Value(done));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: done,
      duration: 280,
      easing: Easing.bezier(0.77, 0, 0.175, 1),
      useNativeDriver: true,
    }).start();
  }, [progress, done]);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Question ${value} of ${QUESTIONS}`}
      accessibilityValue={{ min: 0, max: QUESTIONS, now: value }}
      style={[styles.track, { backgroundColor: c.border }]}
    >
      {/* Scaled rather than resized, so it animates off the JS thread. */}
      <Animated.View
        style={[styles.fill, { backgroundColor: c.primary, transform: [{ scaleX: progress }] }]}
      />
    </View>
  );
}

// The guide: our logo asking the question, with a short tip on why we ask.
function Guide({ title, tip }: { title: string; tip: string }) {
  const c = useColors();
  const surface = { backgroundColor: c.background, borderColor: c.border };
  return (
    <View style={styles.guide}>
      <Image accessible={false} source={require('../../assets/logo-square.png')} style={styles.logo} />
      <View style={[styles.bubble, surface]}>
        <View style={[styles.tail, surface]} />
        <Text accessibilityRole="header" style={[styles.question, { color: c.text }]}>
          {title}
        </Text>
        <Body muted style={styles.tip}>
          {tip}
        </Body>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, height: 52, paddingHorizontal: 20 },
  track: { flex: 1, height: 8, borderRadius: 2, overflow: 'hidden' },
  fill: { ...StyleSheet.absoluteFill, transformOrigin: 'left' },
  content: { width: '100%', maxWidth: 600, alignSelf: 'center', padding: 20, gap: 20 },
  skeletonQuestion: { paddingVertical: 16 },
  guide: { flexDirection: 'row', gap: 14 },
  logo: { width: 44, height: 44, borderRadius: 22 },
  bubble: { flex: 1, borderWidth: 1, borderRadius: 2, paddingHorizontal: 16, paddingVertical: 14, gap: 4 },
  tail: {
    position: 'absolute',
    left: -6,
    top: 16,
    width: 10,
    height: 10,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  question: { fontFamily: font, fontSize: 19, lineHeight: 24, fontWeight: '600' },
  tip: { fontSize: 15, lineHeight: 20 },
  form: { gap: 16 },
  summary: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 2, paddingHorizontal: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 13 },
  summaryValue: { flexShrink: 1, textAlign: 'right', fontWeight: '500' },
});
