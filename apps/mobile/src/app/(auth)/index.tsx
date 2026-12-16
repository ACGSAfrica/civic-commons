import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Animated, Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Backdrop } from '@/backdrops';
import { Button } from '@/components';
import { HandCircle } from '@/hand-circle';
import { font, useColors } from '@/theme';

// Cut-out portraits, all on the same 900x1080 canvas; credits in assets/welcome/CREDITS.txt.
const slides = [
  require('../../../assets/welcome/01.webp'),
  require('../../../assets/welcome/02.webp'),
  require('../../../assets/welcome/03.webp'),
];
const ASPECT = 900 / 1080;

function Slider() {
  const c = useColors();
  const { width, height: screen } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const [scrollX] = useState(() => new Animated.Value(0));

  // Portraits fill the width of a phone and are cropped at the bottom, which leaves room above their heads.
  // The cap stops tablets cropping into the face.
  const room = height * 0.86;
  const imageWidth = Math.min(width, room * ASPECT * 1.45);
  const visible = Math.min(imageWidth / ASPECT, room);

  return (
    <View
      style={[styles.slider, { height: screen * 0.56 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.stage} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        {/* The backgrounds travel with the portraits. */}
        <Animated.View
          style={[styles.backdrops, { transform: [{ translateX: Animated.multiply(scrollX, -1) }] }]}
        >
          {slides.map((_, i) => (
            <View key={i} style={{ width }}>
              <Backdrop slide={i} />
            </View>
          ))}
        </Animated.View>
        {/* Only as tall as the portraits: iOS blurs the background behind any scroll view that reaches the status bar. */}
        <Animated.ScrollView
          style={[styles.scroller, { height: visible }]}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: true,
          })}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        >
          {slides.map((source, i) => (
            <View key={i} style={[styles.slide, { width }]}>
              <Image source={source} style={{ width: imageWidth, height: imageWidth / ASPECT }} />
            </View>
          ))}
        </Animated.ScrollView>
      </View>
      <View style={styles.bars}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.bar, { backgroundColor: i === index ? c.primary : c.border }]} />
        ))}
      </View>
    </View>
  );
}

export default function Welcome() {
  const c = useColors();
  const focused = useIsFocused();

  return (
    <SafeAreaView edges={['bottom']} style={[styles.flex, { backgroundColor: c.background }]}>
      {/* The slider behind the status bar is light in both themes. */}
      {focused ? <StatusBar style="dark" /> : null}
      <Slider />

      <View style={styles.panel}>
        <View style={styles.copy}>
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel="Know how your country works"
            style={styles.headline}
          >
            <Text style={[styles.title, { color: c.text }]}>Know how your </Text>
            <View style={styles.circled}>
              <Text style={[styles.title, { color: c.text }]}>country</Text>
              <HandCircle />
            </View>
            <Text style={[styles.title, { color: c.text }]}> works</Text>
          </View>
          <Text style={[styles.subtitle, { color: c.muted }]}>
            Short lessons, quizzes and a certificate at the end.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button title="Create an account" onPress={() => router.push('/sign-up')} />
          <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Gives way first on small phones or with large text, so the buttons always fit.
  slider: { flexShrink: 1 },
  panel: { flexGrow: 1, justifyContent: 'flex-end' },
  stage: { flex: 1, overflow: 'hidden' },
  backdrops: { position: 'absolute', top: 0, bottom: 0, left: 0, flexDirection: 'row' },
  scroller: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  slide: { alignItems: 'center', overflow: 'hidden' },
  bars: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: 20 },
  bar: { width: 24, height: 3, borderRadius: 2 },
  copy: { paddingHorizontal: 32, paddingTop: 24, paddingBottom: 32 },
  headline: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  circled: { marginHorizontal: 10 },
  title: { fontFamily: font, fontSize: 24, fontWeight: '600' },
  subtitle: { fontFamily: font, fontSize: 16, lineHeight: 22, marginTop: 24, textAlign: 'center' },
  actions: { paddingHorizontal: 24, paddingBottom: 40, gap: 12 },
});
