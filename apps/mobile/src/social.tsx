import { useSSO } from '@clerk/expo/experimental';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { Icon } from '@/icons';
import { clerkMessage } from '@/lib/clerk-errors';
import { notify } from '@/lib/notify';
import { font, useColors } from '@/theme';

const providers = [
  { strategy: 'oauth_google', icon: 'google', label: 'Continue with Google', variant: 'subtle' },
  { strategy: 'oauth_apple', icon: 'apple', label: 'Continue with Apple', variant: 'inverse' },
] as const;
type Strategy = (typeof providers)[number]['strategy'];

// An "or" divider, then the Apple and Google buttons; sits below the email form.
// A successful flow activates the session and the root navigator then swaps to the tabs,
// so there is nothing to do on success.
export function SocialButtons() {
  const c = useColors();
  const { startSSOFlow } = useSSO();
  const [pending, setPending] = useState<Strategy | null>(null);

  const start = async (strategy: Strategy) => {
    setPending(strategy);
    try {
      const { createdSessionId, authSessionResult } = await startSSOFlow({ strategy });
      if (!createdSessionId && authSessionResult?.type === 'success') {
        notify.error('We couldn’t finish signing you in. Please try again or use email.');
      }
    } catch (e) {
      notify.error(clerkMessage(e));
    } finally {
      setPending(null);
    }
  };

  return (
    <>
      <View style={styles.divider}>
        <View style={[styles.rule, { backgroundColor: c.border }]} />
        <Text style={{ color: c.muted, fontFamily: font, fontSize: 14 }}>or</Text>
        <View style={[styles.rule, { backgroundColor: c.border }]} />
      </View>
      <View style={styles.buttons}>
        {providers.map((p) => (
          <Button
            key={p.strategy}
            title={p.label}
            variant={p.variant}
            icon={(color) => <Icon name={p.icon} size={20} color={color} />}
            loading={pending === p.strategy}
            disabled={pending !== null && pending !== p.strategy}
            onPress={() => start(p.strategy)}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  divider: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rule: { flex: 1, height: 1 },
  buttons: { gap: 16 },
});
