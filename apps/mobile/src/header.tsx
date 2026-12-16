import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { font, useColors } from '@/theme';

// Our own header for every stack screen: a Hugeicons back arrow and an optional centred title.
type HeaderProps = { navigation: { goBack: () => void }; back?: unknown; options: { title?: string } };

export function Header({ navigation, back, options }: HeaderProps) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  const title = options.title ?? '';

  return (
    <View style={[styles.bar, { paddingTop: top, height: top + 52, backgroundColor: c.background }]}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.back, { opacity: pressed ? 0.5 : 1 }]}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={26} color={c.text} strokeWidth={1.8} />
        </Pressable>
      ) : null}
      {title ? (
        <Text numberOfLines={1} accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          {title}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { justifyContent: 'center' },
  back: { position: 'absolute', left: 16, bottom: 10, width: 32, height: 32, justifyContent: 'center' },
  title: { fontFamily: font, fontSize: 17, fontWeight: '600', textAlign: 'center', marginHorizontal: 64 },
});
