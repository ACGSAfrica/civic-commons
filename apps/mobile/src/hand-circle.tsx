import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useColors } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LENGTH = 287; // a little over the path's 281, so no dot shows before drawing starts

// A hand-drawn circle around a word. Place it inside the word's own View; it draws itself once.
export function HandCircle() {
  const c = useColors();
  const [offset] = useState(() => new Animated.Value(LENGTH));

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (still) offset.setValue(0);
      else
        Animated.timing(offset, {
          toValue: 0,
          duration: 1100,
          delay: 300,
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          useNativeDriver: false,
        }).start();
    });
  }, [offset]);

  return (
    <View style={styles.centre} pointerEvents="none">
      <Svg style={styles.circle} viewBox="-16 -10 120 52">
        <AnimatedPath
          d="M70 0 C 30 -6, -10 2, -9 17 C -8 34, 40 39, 72 35 C 100 31, 104 10, 80 1 C 66 -4, 44 -4, 30 -1"
          fill="none"
          stroke={c.primary}
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={[LENGTH, LENGTH]}
          strokeDashoffset={offset}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  circle: { width: '136%', aspectRatio: 120 / 52 },
});
