import { useAuth, useUser } from '@clerk/expo';
import {
  ArrowRight01Icon,
  Book02Icon,
  Camera01Icon,
  Delete02Icon,
  InformationCircleIcon,
  LanguageSkillIcon,
  LegalDocument01Icon,
  Location01Icon,
  Mail01Icon,
  Moon02Icon,
  SecurityCheckIcon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import { router, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Flag } from '@/flag';
import { api } from '@/lib/api';
import { APPEARANCE_LABELS, useAppearance } from '@/lib/appearance';
import { PILLARS } from '@/lib/civic';
import { useMe } from '@/lib/me';
import { notify } from '@/lib/notify';
import { Bone } from '@/loading';
import { font, useColors } from '@/theme';

type Icon = typeof UserIcon;

// Laid out like the VerseHunt settings screen: profile on top, then grouped rows with an icon, a value and a chevron.
export default function Account() {
  const c = useColors();
  const { user } = useUser();
  const { data: me, isPending } = useMe();
  const { signOut } = useAuth();
  const queryClient = useQueryClient();
  const appearance = useAppearance();
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  const name = me?.full_name || user?.fullName || 'Learner';
  const email = me?.email ?? user?.primaryEmailAddress?.emailAddress ?? '';
  const loading = isPending && !me;

  const leave = async () => {
    await signOut();
    queryClient.clear();
  };

  const confirmSignOut = () =>
    Alert.alert('Sign out?', 'Your courses and certificates stay saved to your account.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: leave },
    ]);

  // Clerk stores the photo, so web and mobile show the same one without an API change.
  const savePhoto = async (file: string | null) => {
    if (!user) return;
    setPhotoBusy(true);
    try {
      await user.setProfileImage({ file });
      await user.reload();
      notify.success(file ? 'Photo updated' : 'Photo removed');
    } catch (e) {
      notify.error(e instanceof Error && e.message ? e.message : 'We couldn’t update your photo. Try again.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    const asset = res.canceled ? null : res.assets[0];
    if (!asset?.base64) return;
    await savePhoto(`data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`);
  };

  const changePhoto = () => {
    if (photoBusy) return;
    if (!user?.hasImage) return void pickPhoto();
    Alert.alert('Profile photo', undefined, [
      { text: 'Choose a new photo', onPress: pickPhoto },
      { text: 'Remove photo', style: 'destructive', onPress: () => savePhoto(null) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      'This permanently removes your profile, course progress and certificates. You can’t undo it.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await api.deleteMe();
              await leave();
            } catch (e) {
              setBusy(false);
              notify.error(
                e instanceof Error && e.message
                  ? e.message
                  : 'We couldn’t delete your account. Check your connection and try again.',
              );
            }
          },
        },
      ],
    );

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: c.background }]} edges={['top', 'left', 'right']}>
      <View style={[styles.bar, { borderBottomColor: c.border }]}>
        <Text accessibilityRole="header" style={[styles.barTitle, { color: c.text }]}>
          Account
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={confirmSignOut}
          hitSlop={8}
          style={({ pressed }) => [styles.signOut, { opacity: pressed ? 0.5 : 1 }]}
        >
          <Text style={[styles.signOutText, { color: c.danger }]}>Sign out</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profile}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            onPress={changePhoto}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            {user?.hasImage ? (
              <Image source={{ uri: user.imageUrl }} style={styles.avatar} accessibilityIgnoresInvertColors />
            ) : (
              <View style={[styles.avatar, { backgroundColor: c.selected }]}>
                <Text style={[styles.initials, { color: c.primary }]}>{initials(name)}</Text>
              </View>
            )}
            <View style={[styles.camera, { backgroundColor: c.primary, borderColor: c.background }]}>
              {photoBusy ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <HugeiconsIcon icon={Camera01Icon} size={16} color="#fff" strokeWidth={2} />
              )}
            </View>
          </Pressable>
          {loading ? (
            <Bone width={160} height={24} />
          ) : (
            <Text style={[styles.name, { color: c.text }]} numberOfLines={2}>
              {name}
            </Text>
          )}
          <Text style={[styles.email, { color: c.muted }]} numberOfLines={1}>
            {email}
          </Text>
        </View>

        <Section title="Account">
          <Row icon={UserIcon} title="Name" value={me?.full_name ?? undefined} href="/edit-name" />
          <Row icon={Mail01Icon} title="Email" value={email} />
        </Section>

        <Section title="Learning">
          <Row
            icon={Location01Icon}
            title="Country"
            value={me?.country ?? 'Not set'}
            lead={me?.country ? <Flag country={me.country} /> : null}
            href="/edit/country"
          />
          <Row
            icon={LanguageSkillIcon}
            title="Language"
            value={me?.preferred_language ?? 'Not set'}
            href="/edit/language"
          />
          <Row
            icon={Book02Icon}
            title="Topic"
            value={me?.pillar ? (PILLARS[me.pillar]?.short ?? me.pillar) : 'Not set'}
            href="/edit/topic"
          />
        </Section>

        <Section title="App settings">
          <Row
            icon={Moon02Icon}
            title="Appearance"
            value={APPEARANCE_LABELS[appearance]}
            href="/appearance"
          />
        </Section>

        <Section title="About">
          <Row icon={LegalDocument01Icon} title="Terms of use" href="/terms" />
          <Row icon={SecurityCheckIcon} title="Privacy policy" href="/privacy" />
          <Row
            icon={InformationCircleIcon}
            title="Version"
            value={Constants.expoConfig?.version ?? '1.0.0'}
          />
        </Section>

        <Section>
          <Row icon={Delete02Icon} title="Delete account" danger onPress={busy ? undefined : confirmDelete} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

function Section({ title, children }: { title?: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View>
      {title ? (
        <Text accessibilityRole="header" style={[styles.section, { color: c.muted }]}>
          {title.toUpperCase()}
        </Text>
      ) : (
        <View style={styles.gap} />
      )}
      {children}
    </View>
  );
}

function Row({
  icon,
  title,
  value,
  lead,
  href,
  onPress,
  danger,
}: {
  icon: Icon;
  title: string;
  value?: string;
  lead?: ReactNode;
  href?: Href;
  onPress?: () => void;
  danger?: boolean;
}) {
  const c = useColors();
  const press = href ? () => router.push(href) : onPress;
  const tint = danger ? c.danger : c.muted;
  return (
    <Pressable
      accessibilityRole={press ? 'button' : undefined}
      accessibilityLabel={value ? `${title}, ${value}` : title}
      disabled={!press}
      onPress={press}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? c.surface : 'transparent' }]}
    >
      <HugeiconsIcon icon={icon} size={22} color={tint} strokeWidth={1.8} />
      <Text style={[styles.rowTitle, { color: danger ? c.danger : c.text }]}>{title}</Text>
      {lead}
      {value ? (
        <Text style={[styles.value, { color: c.muted }]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {href ? <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={c.muted} strokeWidth={1.8} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { height: 52, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  barTitle: { fontFamily: font, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  signOut: { position: 'absolute', right: 20, height: 52, justifyContent: 'center' },
  signOutText: { fontFamily: font, fontSize: 16, fontWeight: '500' },
  content: { paddingBottom: 40, width: '100%', maxWidth: 600, alignSelf: 'center' },
  profile: { alignItems: 'center', paddingTop: 32, paddingHorizontal: 20, gap: 6 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: font, fontSize: 34, fontWeight: '600' },
  name: { fontFamily: font, fontSize: 22, fontWeight: '600', textAlign: 'center' },
  email: { fontFamily: font, fontSize: 15 },
  section: {
    fontFamily: font,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 8,
  },
  gap: { height: 40 },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
  },
  rowTitle: { flex: 1, fontFamily: font, fontSize: 16 },
  value: { fontFamily: font, fontSize: 15, flexShrink: 1, maxWidth: '55%', textAlign: 'right' },
});
