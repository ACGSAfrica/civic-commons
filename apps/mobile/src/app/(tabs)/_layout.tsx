import { Redirect, Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useMe } from '@/lib/me';
import { font, useColors } from '@/theme';

type IconProps = { color: string; knock: string; focused: boolean };

// Geometric set: outline when idle, solid with knocked-out detail when active.
const icons = {
  home: ({ color, knock, focused }: IconProps) =>
    focused ? (
      <>
        <Path d="M4 11 12 4l8 7v9H6z" fill={color} />
        <Rect x={10} y={14} width={4} height={6.2} fill={knock} stroke="none" />
      </>
    ) : (
      <>
        <Path d="M4 11 12 4l8 7M6 9.5V20h12V9.5" />
        <Rect x={10} y={14} width={4} height={6} />
      </>
    ),
  courses: ({ color, focused }: IconProps) =>
    focused ? (
      <>
        <Path d="M12 3.5 21 8l-9 4.5L3 8z" fill={color} />
        <Path d="M3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5" strokeWidth={2.4} />
      </>
    ) : (
      <Path d="M12 3.5 21 8l-9 4.5L3 8zM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5" />
    ),
  learning: ({ color, knock, focused }: IconProps) =>
    focused ? (
      <>
        <Circle cx={12} cy={12} r={8.5} fill={color} />
        <Path d="M10 8.8v6.4l5.2-3.2z" fill={knock} stroke={knock} strokeWidth={1.2} />
      </>
    ) : (
      <>
        <Circle cx={12} cy={12} r={8.5} />
        <Path d="M10 8.8v6.4l5.2-3.2z" />
      </>
    ),
  account: ({ color, knock, focused }: IconProps) =>
    focused ? (
      <>
        <Circle cx={12} cy={12} r={8.5} fill={color} />
        <Circle cx={12} cy={10} r={3} stroke={knock} />
        <Path d="M6.5 18.2a6.5 6.5 0 0 1 11 0" stroke={knock} />
      </>
    ) : (
      <>
        <Circle cx={12} cy={12} r={8.5} />
        <Circle cx={12} cy={10} r={3} />
        <Path d="M6.5 18.2a6.5 6.5 0 0 1 11 0" />
      </>
    ),
};

export default function TabsLayout() {
  const c = useColors();
  const { data: me } = useMe();
  if (me && !me.onboarded) return <Redirect href="/onboarding" />;

  const tab = (title: string, Icon: (p: IconProps) => React.ReactNode) => ({
    title,
    tabBarIcon: ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={String(color)}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Icon color={String(color)} knock={c.background} focused={focused} />
      </Svg>
    ),
  });

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.background, borderTopColor: c.border },
        tabBarLabelStyle: { fontFamily: font },
      }}
    >
      <Tabs.Screen name="index" options={tab('Home', icons.home)} />
      <Tabs.Screen name="courses" options={tab('Courses', icons.courses)} />
      <Tabs.Screen name="learning" options={tab('My learning', icons.learning)} />
      <Tabs.Screen name="profile" options={tab('Account', icons.account)} />
    </Tabs>
  );
}
