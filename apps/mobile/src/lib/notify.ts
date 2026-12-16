import * as Haptics from 'expo-haptics';
import { AccessibilityInfo } from 'react-native';
import { toast } from 'sonner-native';

// Screen readers don't read a toast by themselves, so each one is also announced. The delay stops VoiceOver
// cutting it off while it re-reads the button that was just tapped. Same approach as the Proloda app.
function show(type: 'success' | 'error', haptic: Haptics.NotificationFeedbackType, message: string) {
  void Haptics.notificationAsync(haptic).catch(() => {});
  toast[type](message);
  setTimeout(() => AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true }), 500);
}

export const notify = {
  success: (message: string) => show('success', Haptics.NotificationFeedbackType.Success, message),
  error: (message: string) => show('error', Haptics.NotificationFeedbackType.Error, message),
};
