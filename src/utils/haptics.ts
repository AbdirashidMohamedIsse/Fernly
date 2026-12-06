import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Haptics are a nicety: no-op on web and swallow errors on devices without them.

/** Light tap feedback for presses and page changes. */
export function lightHaptic(): void {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Success feedback for completed actions such as watering. */
export function successHaptic(): void {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
