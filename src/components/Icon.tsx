import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

import { colors } from '@/theme';

type SymbolName = Exclude<SymbolViewProps['name'], string>;

/**
 * One semantic name per icon, mapped to an SF Symbol on iOS and a Material
 * Symbol on Android and web (expo-symbols renders both).
 */
const ICONS = {
  leaf: { ios: 'leaf.fill', android: 'eco', web: 'eco' },
  leafOutline: { ios: 'leaf', android: 'eco', web: 'eco' },
  bell: { ios: 'bell.fill', android: 'notifications', web: 'notifications' },
  bellOutline: { ios: 'bell', android: 'notifications', web: 'notifications' },
  person: { ios: 'person.fill', android: 'person', web: 'person' },
  personOutline: { ios: 'person', android: 'person', web: 'person' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  minus: { ios: 'minus', android: 'remove', web: 'remove' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  camera: { ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  eye: { ios: 'eye', android: 'visibility', web: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  alert: { ios: 'exclamationmark.circle.fill', android: 'error', web: 'error' },
  drop: { ios: 'drop.fill', android: 'water_drop', web: 'water_drop' },
  sun: { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' },
  humidity: { ios: 'humidity.fill', android: 'humidity_percentage', web: 'humidity_percentage' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
} as const satisfies Record<string, SymbolName>;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

/** Decorative icon: hidden from screen readers; label the control that contains it. */
export function Icon({ name, size = 24, color = colors.ink, style }: Props) {
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color}
      weight="semibold"
      style={style}
      importantForAccessibility="no"
      aria-hidden
    />
  );
}
