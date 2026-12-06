import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/hooks/usePressScale';
import { colors, fonts, fontSizes, radii, space } from '@/theme';
import { lightHaptic } from '@/utils/haptics';

type Props = {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/** Quiet secondary pill: Cream fill, soft Sage outline, Ink label. */
export function OutlineButton({ label, onPress, icon, accessibilityLabel, accessibilityHint }: Props) {
  const press = usePressScale();
  return (
    <Animated.View style={press.style}>
      <Pressable
        onPress={() => {
          lightHaptic();
          onPress();
        }}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        style={styles.button}>
        {icon}
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.sage,
    backgroundColor: colors.cream,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
});
