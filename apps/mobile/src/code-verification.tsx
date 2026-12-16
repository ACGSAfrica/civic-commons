import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { Button, ErrorText } from '@/components';
import { notify } from '@/lib/notify';
import { font, useColors } from '@/theme';

const LENGTH = 6;
const RESEND_SECONDS = 30;

const blink = {
  animationName: { from: { opacity: 1 }, to: { opacity: 0 } },
  animationDuration: '500ms',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
} as const;

// Six boxes under one invisible field, so paste and iOS code autofill work. Submits on the sixth digit; a wrong
// code clears and shakes. After the VerseHunt and Mahu apps. Both callbacks return an error message, if any.
export function CodeVerification({
  busy,
  verify,
  resend,
}: {
  busy: boolean;
  verify: (code: string) => Promise<string | undefined>;
  resend: () => Promise<string | undefined>;
}) {
  const c = useColors();
  const still = useReducedMotion();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [focused, setFocused] = useState(false);
  const [pasted, setPasted] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);
  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeX.get() }] }));

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const onChangeText = async (text: string) => {
    if (busy) return;
    const digits = text.replace(/\D/g, '').slice(0, LENGTH);
    setPasted(digits.length - code.length > 1);
    setCode(digits);
    setError(undefined);
    if (digits.length < LENGTH) return;

    const message = await verify(digits);
    if (!message) return;
    setCode('');
    setError(message);
    AccessibilityInfo.announceForAccessibility(message);
    shakeX.set(
      withSequence(
        withTiming(-8, { duration: 40 }),
        withRepeat(withTiming(8, { duration: 80 }), 4, true),
        withTiming(0, { duration: 40 }),
      ),
    );
  };

  const onResend = async () => {
    const message = await resend();
    if (message) return notify.error(message);
    setWait(RESEND_SECONDS);
    setCode('');
    setError(undefined);
    notify.success('We’ve sent you a new code');
  };

  return (
    <>
      <View style={styles.field}>
        <View>
          <Animated.View
            style={[styles.boxes, shakeStyle]}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            {Array.from({ length: LENGTH }, (_, i) => {
              const digit = code[i];
              const active = focused && !busy && code.length === i;
              return (
                <Animated.View
                  key={i}
                  style={[
                    styles.box,
                    {
                      borderColor: error ? c.danger : digit || active ? c.primary : c.border,
                      transform: [{ scale: active && !still ? 1.05 : 1 }],
                      transitionProperty: ['borderColor', 'transform'],
                      transitionDuration: 150,
                    },
                  ]}
                >
                  {digit ? (
                    <Animated.View
                      key={digit}
                      entering={ZoomIn.duration(150).delay(pasted ? i * 40 : 0)}
                      exiting={FadeOut.duration(100)}
                    >
                      <Text style={[styles.digit, { color: c.text }]} maxFontSizeMultiplier={1.3}>
                        {digit}
                      </Text>
                    </Animated.View>
                  ) : active ? (
                    <Animated.View style={[styles.caret, { backgroundColor: c.primary }, !still && blink]} />
                  ) : null}
                </Animated.View>
              );
            })}
          </Animated.View>
          <TextInput
            value={code}
            onChangeText={onChangeText}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoFocus
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            caretHidden
            accessibilityLabel="6-digit code"
            accessibilityHint={error}
            accessibilityValue={{ text: `${code.length} of ${LENGTH} digits entered` }}
            style={styles.input}
          />
        </View>
        {error ? <ErrorText style={styles.error}>{error}</ErrorText> : null}
      </View>
      <Button
        title={wait ? `Send a new code in 0:${String(wait).padStart(2, '0')}` : 'Send a new code'}
        variant="text"
        onPress={onResend}
        loading={busy}
        disabled={!busy && wait > 0}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  boxes: { flexDirection: 'row', gap: 12 },
  box: {
    flex: 1,
    height: 56,
    borderWidth: 1.5,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: font, fontSize: 24, fontWeight: '500', fontVariant: ['tabular-nums'] },
  caret: { width: 2, height: 24 },
  // Not quite 0: iOS ignores touches on fully transparent views, and this one takes the taps and the paste menu.
  input: { ...StyleSheet.absoluteFill, opacity: 0.02 },
  error: { fontSize: 14, lineHeight: 20 },
});
