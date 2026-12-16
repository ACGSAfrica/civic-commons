import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { useColorScheme } from 'react-native';

export const palette = {
  light: {
    background: '#FFFFFF',
    text: '#0E1A15',
    primary: '#0C6E4D',
    onPrimary: '#FFFFFF',
    muted: '#5A6560',
    border: '#DCE3DF',
    surface: '#F5F8F6',
    selected: '#E3F0EA',
    bone: '#EDEFEE',
    danger: '#CE2D22',
    toast: '#0E1A15',
    onToast: '#FFFFFF',
    toastSuccess: '#3DC28A',
    toastError: '#FF7A6E',
  },
  dark: {
    background: '#0D1311',
    text: '#EBEFED',
    primary: '#3DC28A',
    onPrimary: '#08130E',
    muted: '#9AA39F',
    border: '#262E2B',
    surface: '#151C19',
    selected: '#16322A',
    bone: '#1E2522',
    danger: '#FF7A6E',
    toast: '#2A3430',
    onToast: '#EBEFED',
    toastSuccess: '#3DC28A',
    toastError: '#FF7A6E',
  },
};

export type Colors = typeof palette.light;

export function useColors(): Colors {
  return palette[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

export function useNavigationTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  const c = palette[dark ? 'dark' : 'light'];
  const base = dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.background,
      card: c.background,
      text: c.text,
      border: c.border,
    },
  };
}

export const font = 'General Sans';
