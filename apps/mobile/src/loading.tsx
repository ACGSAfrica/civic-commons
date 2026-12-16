import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View, type DimensionValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useColors } from '@/theme';

// The web app's loading states: the same round spinner, and pulsing blocks in the shape of what is coming.

export function Spinner({ color, size = 20 }: { color: string; size?: number }) {
  const [turn] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [turn]);

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M21 12a9 9 0 1 1-6.219-8.56"
          fill="none"
          stroke={color}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

// Wraps a group of bones so they pulse together and read as one "Loading" to screen readers.
export function Skeleton({ children }: { children: ReactNode }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const step = (toValue: number) =>
      Animated.timing(opacity, {
        toValue,
        duration: 1000,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([step(0.5), step(1)]));
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (mounted && !still) loop.start();
    });
    return () => {
      mounted = false;
      loop.stop();
    };
  }, [opacity]);

  return (
    <Animated.View accessible accessibilityLabel="Loading" style={[styles.group, { opacity }]}>
      {children}
    </Animated.View>
  );
}

export function Bone({ width = '100%', height }: { width?: DimensionValue; height: number }) {
  const c = useColors();
  return <View style={{ width, height, borderRadius: 2, backgroundColor: c.bone }} />;
}

// Stands in for a list of cards.
export function CardsSkeleton({ count = 4 }: { count?: number }) {
  const c = useColors();
  return (
    <Skeleton>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.card, { borderColor: c.border }]}>
          <Bone width="65%" height={18} />
          <Bone width="90%" height={14} />
        </View>
      ))}
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  group: { gap: 12 },
  card: { padding: 16, borderRadius: 2, borderWidth: StyleSheet.hairlineWidth, gap: 10 },
});
