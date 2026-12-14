import { Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { APPEARANCE_LABELS, setAppearance, useAppearance, type AppearanceMode } from '@/lib/appearance';
import { font, palette, useColors, type Colors } from '@/theme';

const MODES: AppearanceMode[] = ['system', 'light', 'dark'];

export default function AppearanceSheet() {
  const c = useColors();
  const current = useAppearance();
  return (
    <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: c.background }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
        Appearance
      </Text>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {MODES.map((mode) => {
          const on = mode === current;
          return (
            <Pressable
              key={mode}
              accessibilityRole="radio"
              accessibilityLabel={APPEARANCE_LABELS[mode]}
              accessibilityState={{ checked: on }}
              onPress={() => {
                if (on) return;
                void Haptics.selectionAsync();
                setAppearance(mode);
              }}
              style={({ pressed }) => [styles.option, { opacity: pressed ? 0.7 : 1 }]}
            >
              <View>
                <Preview colors={mode === 'dark' ? palette.dark : palette.light} />
                {/* System shows light on the left and dark on the right. */}
                {mode === 'system' ? (
                  <View style={styles.half}>
                    <View style={styles.shift}>
                      <Preview colors={palette.dark} />
                    </View>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, { color: c.text }]}>{APPEARANCE_LABELS[mode]}</Text>
              <View
                style={[
                  styles.check,
                  on ? { backgroundColor: c.primary } : { borderWidth: 1.5, borderColor: c.border },
                ]}
              >
                {on ? (
                  <HugeiconsIcon icon={Tick02Icon} size={16} color={c.onPrimary} strokeWidth={2.5} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

// A tiny screen in that theme's colours: logo, two lines of text and two cards.
function Preview({ colors: p }: { colors: Colors }) {
  const bar = (width: number | '100%', height = 6) => (
    <View style={{ width, height, borderRadius: 2, backgroundColor: p.border }} />
  );
  return (
    <View style={[styles.preview, { backgroundColor: p.background, borderColor: p.border }]}>
      <View style={[styles.logo, { backgroundColor: p.primary }]} />
      {bar(24)}
      {bar(56)}
      {bar('100%', 24)}
      {bar('100%', 24)}
    </View>
  );
}

const W = 96;

const styles = StyleSheet.create({
  sheet: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 20 },
  title: { fontFamily: font, fontSize: 20, fontWeight: '600', textAlign: 'center', marginBottom: 28 },
  options: { flexDirection: 'row', justifyContent: 'space-around' },
  option: { alignItems: 'center', gap: 12, paddingVertical: 8 },
  preview: { width: W, height: 144, padding: 12, gap: 8, borderRadius: 2, borderWidth: 1 },
  logo: { width: 20, height: 20, borderRadius: 10 },
  half: { position: 'absolute', top: 0, bottom: 0, left: W / 2, right: 0, overflow: 'hidden' },
  shift: { marginLeft: -W / 2 },
  label: { fontFamily: font, fontSize: 16, fontWeight: '500' },
  check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
