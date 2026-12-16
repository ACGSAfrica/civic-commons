import { useEffect, useState } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Toaster as Sonner } from 'sonner-native';

import { font, useColors } from '@/theme';

// A dark pill at the top with a round status icon, after the Proloda app. Show one with `notify`.
export function Toaster() {
  const c = useColors();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const screenReader = useScreenReader();
  return (
    <Sonner
      // A toast's own window makes VoiceOver lose its place, so with a screen reader on it stays in the app's.
      fullWindowOverlay={!screenReader}
      theme={scheme}
      offset={60}
      duration={3000}
      icons={{
        success: <ToastIcon color={c.toastSuccess} glyph="M6.5 10.4l2.4 2.4 4.6-5.1" />,
        error: <ToastIcon color={c.toastError} glyph="M7.4 7.4l5.2 5.2M12.6 7.4l-5.2 5.2" />,
      }}
      toastOptions={{
        style: {
          alignSelf: 'center',
          maxWidth: '90%',
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 2,
          backgroundColor: c.toast,
          shadowOpacity: scheme === 'dark' ? 0 : 0.18,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
        },
        toastContentStyle: { alignItems: 'center', gap: 12 },
        textContainerStyle: { flex: 0, flexShrink: 1 },
        titleStyle: { fontFamily: font, fontSize: 16, lineHeight: 22, fontWeight: '500', color: c.onToast },
      }}
    />
  );
}

function ToastIcon({ color, glyph }: { color: string; glyph: string }) {
  const c = useColors();
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Circle cx={10} cy={10} r={10} fill={color} />
      <Path
        d={glyph}
        stroke={c.toast}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function useScreenReader() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled().then(setOn);
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => sub.remove();
  }, []);
  return on;
}
