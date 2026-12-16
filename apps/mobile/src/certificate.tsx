import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { font } from '@/theme';

// A small version of the web certificate (CertificateView.jsx). Paper colours, so it looks the same in dark mode.
// Sized from its own width, and hidden from screen readers because it only repeats the learner's name.
export function CertificatePreview({ name }: { name: string }) {
  const [width, setWidth] = useState(0);
  const s = (n: number) => (n * width) / 350;
  const text = (size: number, color = '#5F6461', weight: '400' | '600' = '400') => ({
    fontFamily: font,
    fontSize: s(size),
    fontWeight: weight,
    color,
  });

  return (
    <View
      style={styles.paper}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {width ? (
        <View style={[styles.frame, { margin: s(8), padding: s(14) }]}>
          <View style={styles.row}>
            <Image
              source={require('../assets/logo-square.png')}
              style={{ width: s(16), height: s(16), borderRadius: s(8), marginRight: s(5) }}
            />
            <Text allowFontScaling={false} style={[text(10, '#151917', '600'), styles.grow]}>
              Africa Civic Commons
            </Text>
            <Text allowFontScaling={false} style={[text(7), { letterSpacing: s(0.6) }]}>
              CERTIFICATE OF COMPLETION
            </Text>
          </View>
          <View style={styles.middle}>
            <Text allowFontScaling={false} style={text(10.5)}>
              This certifies that
            </Text>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[text(25, '#151917', '600'), { letterSpacing: s(-0.5) }]}
            >
              {name}
            </Text>
            <Text allowFontScaling={false} style={[text(10.5), { marginTop: s(8) }]}>
              has completed the course
            </Text>
            <Text allowFontScaling={false} style={text(14, '#0C6E4D', '600')}>
              Your first course
            </Text>
          </View>
          <View style={[styles.seal, { width: s(44), height: s(44), right: s(14), bottom: s(12) }]}>
            <Text allowFontScaling={false} style={[text(6, '#A0740F', '600'), { letterSpacing: s(0.6) }]}>
              VERIFIED
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    aspectRatio: 1000 / 707,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(21,25,23,0.25)',
  },
  frame: { flex: 1, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(21,25,23,0.3)' },
  row: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
  middle: { flex: 1, justifyContent: 'center' },
  seal: {
    position: 'absolute',
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: '#A0740F',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
