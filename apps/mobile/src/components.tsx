import { Tick02Icon, ViewIcon, ViewOffIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type TextProps,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spinner } from '@/loading';
import { font, useColors } from '@/theme';

// `footer` pins the main action to the bottom, where it rides just above the keyboard while typing.
export function Screen({
  children,
  underHeader,
  footer,
}: {
  children: ReactNode;
  underHeader?: boolean;
  footer?: ReactNode;
}) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.background }}
      edges={underHeader ? ['left', 'right'] : ['top', 'left', 'right']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        enabled={!!footer}
        // Our stack header is 52pt below the status bar (see header.tsx).
        keyboardVerticalOffset={underHeader ? top + 52 : 0}
      >
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {children}
        </ScrollView>
        {footer ? <Footer>{footer}</Footer> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Footer({ children }: { children: ReactNode }) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  const keyboard = useKeyboardShown();
  return (
    <View
      style={[
        styles.footer,
        { borderTopColor: c.border, paddingBottom: keyboard ? 12 : Math.max(bottom, 12) },
      ]}
    >
      {children}
    </View>
  );
}

function useKeyboardShown() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const [show, hide] =
      Platform.OS === 'ios'
        ? (['keyboardWillShow', 'keyboardWillHide'] as const)
        : (['keyboardDidShow', 'keyboardDidHide'] as const);
    const subs = [
      Keyboard.addListener(show, () => setShown(true)),
      Keyboard.addListener(hide, () => setShown(false)),
    ];
    return () => subs.forEach((sub) => sub.remove());
  }, []);
  return shown;
}

export function Title(props: TextProps) {
  const c = useColors();
  return <Text {...props} style={[styles.title, { color: c.text }, props.style]} />;
}

export function Body({ muted, ...props }: TextProps & { muted?: boolean }) {
  const c = useColors();
  return <Text {...props} style={[styles.body, { color: muted ? c.muted : c.text }, props.style]} />;
}

export function Card({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  variant = 'primary',
  icon,
  loading,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'inverse' | 'subtle' | 'text';
  icon?: (color: string) => ReactNode;
  loading?: boolean;
}) {
  const c = useColors();
  const v = {
    primary: { fill: c.primary, border: c.primary, text: c.onPrimary },
    ghost: { fill: 'transparent', border: c.border, text: c.text },
    inverse: { fill: c.text, border: c.text, text: c.background },
    subtle: { fill: c.surface, border: c.surface, text: c.text },
    text: { fill: 'transparent', border: 'transparent', text: c.primary },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: v.fill, borderColor: v.border },
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      {loading ? (
        <Spinner color={v.text} />
      ) : (
        <>
          {icon?.(v.text)}
          <Text style={[styles.buttonText, { color: v.text }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function ErrorText(props: TextProps) {
  const c = useColors();
  return <Body accessibilityRole="alert" {...props} style={[{ color: c.danger }, props.style]} />;
}

export function Input({ error, ...props }: TextInputProps & { error?: string }) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const secret = !!props.secureTextEntry;
  return (
    <View style={styles.field}>
      <View>
        <TextInput
          placeholderTextColor={c.muted}
          accessibilityLabel={props.placeholder}
          accessibilityHint={error}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[
            styles.input,
            {
              color: c.text,
              borderColor: error ? c.danger : focused ? c.primary : c.surface,
              backgroundColor: focused ? c.background : c.surface,
            },
            secret && styles.secretInput,
            props.style,
          ]}
          secureTextEntry={secret && !revealed}
        />
        {secret ? (
          <Pressable
            onPress={() => setRevealed((r) => !r)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            hitSlop={8}
            style={styles.reveal}
          >
            <HugeiconsIcon icon={revealed ? ViewOffIcon : ViewIcon} size={20} color={c.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <ErrorText style={styles.fieldError}>{error}</ErrorText> : null}
    </View>
  );
}

export function Options({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.options}>
      {children}
    </View>
  );
}

export function Option({
  label,
  on,
  onPress,
  lead,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  lead?: ReactNode;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        { backgroundColor: on ? c.selected : c.surface, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View
        style={[
          styles.box,
          { borderColor: on ? c.primary : c.muted, backgroundColor: on ? c.primary : c.background },
        ]}
      >
        {on ? <HugeiconsIcon icon={Tick02Icon} size={14} color={c.onPrimary} strokeWidth={3} /> : null}
      </View>
      {lead}
      <Body style={[{ flex: 1 }, on && styles.chosen]}>{label}</Body>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 12 },
  footer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 4,
  },
  title: { fontFamily: font, fontSize: 26, fontWeight: '700' },
  body: { fontFamily: font, fontSize: 16, lineHeight: 22 },
  card: { padding: 16, borderRadius: 2, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
  button: {
    height: 52,
    borderWidth: 1,
    borderRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: { fontFamily: font, fontSize: 16, fontWeight: '600' },
  field: { gap: 6 },
  fieldError: { fontSize: 14, lineHeight: 20 },
  secretInput: { paddingRight: 52 },
  reveal: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: { gap: 8 },
  option: {
    minHeight: 56,
    borderRadius: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  box: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chosen: { fontWeight: '500' },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: font,
    fontSize: 16,
  },
});
