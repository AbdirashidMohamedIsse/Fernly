import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { usePressScale } from '@/hooks/usePressScale';
import { colors, radii, shadows } from '@/theme';
import { lightHaptic } from '@/utils/haptics';

type Props = {
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/** Floating Terracotta "+" action. Position it with `style`. */
export function FAB({ onPress, accessibilityLabel, accessibilityHint, style }: Props) {
  const press = usePressScale(0.92);
  return (
    <Animated.View style={[styles.shadow, press.style, style]}>
      <Pressable
        onPress={() => {
          lightHaptic();
          onPress();
        }}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={styles.button}>
        <Icon name="plus" size={26} color={colors.ink} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
    borderRadius: radii.pill,
    boxShadow: shadows.cta,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.terracotta,
  },
});
