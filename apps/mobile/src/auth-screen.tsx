import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Body, Screen, Title } from '@/components';

// Shared layout for log in and sign up: heading, the form, anything below it (social buttons),
// and the main actions pinned to the bottom.
export function AuthScreen({
  title,
  subtitle,
  children,
  below,
  actions,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  below?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <Screen underHeader footer={actions}>
      <View style={styles.sections}>
        <View style={styles.heading}>
          <Title accessibilityRole="header" style={styles.title}>
            {title}
          </Title>
          <Body muted>{subtitle}</Body>
        </View>
        <View style={styles.form}>{children}</View>
        {below}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 32 },
  heading: { gap: 8 },
  title: { fontSize: 24, fontWeight: '500' },
  form: { gap: 16 },
});
