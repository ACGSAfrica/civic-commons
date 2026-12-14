import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

// Light, dark or follow the phone. Saved on the device and applied before the first screen draws.
export type AppearanceMode = 'system' | 'light' | 'dark';

const KEY = 'appearance';
const listeners = new Set<() => void>();
let mode = (SecureStore.getItem(KEY) as AppearanceMode | null) ?? 'system';
const apply = () => Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
apply();

export function setAppearance(next: AppearanceMode) {
  mode = next;
  apply();
  SecureStore.setItem(KEY, next);
  listeners.forEach((l) => l());
}

export function useAppearance() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => mode,
  );
}

export const APPEARANCE_LABELS: Record<AppearanceMode, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};
