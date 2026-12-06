import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { usePressScale } from '@/hooks/usePressScale';
import { colors, fonts, fontSizes, motion, radii, shadows, space, touch, withAlpha } from '@/theme';
import { lightHaptic } from '@/utils/haptics';

type Props = {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  disabled?: boolean;
  /** Shows a spinner in place of the label and blocks presses. */
  loading?: boolean;
  /** lg = 56px (screen CTA), md = 48px (inside cards). */
  size?: 'lg' | 'md';
  style?: StyleProp<ViewStyle>;
};

/**
 * Terracotta pill CTA. Springs to 0.97 while pressed, gives a light haptic,
 * and cross-fades its label whenever the `label` prop changes.
 */
export function PrimaryButton({
  label,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
  loading = false,
  size = 'lg',
  style,
}: Props) {
  const press = usePressScale();
  const fade = useSharedValue(1);
  const inactive = disabled || loading;

  // Keep the outgoing label around so it can fade out under the new one.
  const [current, setCurrent] = useState(label);
  const [previous, setPrevious] = useState<string | null>(null);
  if (label !== current) {
    setPrevious(current);
    setCurrent(label);
  }

  useEffect(() => {
    if (previous === null) return;
    fade.set(0);
    fade.set(withTiming(1, { duration: motion.labelFadeMs }));
  }, [current, previous, fade]);

  const currentStyle = useAnimatedStyle(() => ({ opacity: fade.get() }));
  const previousStyle = useAnimatedStyle(() => ({ opacity: 1 - fade.get() }));

  return (
    <Animated.View style={[styles.shadow, disabled && !loading && styles.disabled, press.style, style]}>
      <Pressable
        onPress={() => {
          lightHaptic();
          onPress();
        }}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: inactive, busy: loading }}
        style={[styles.button, size === 'md' && styles.medium]}>
        {/* Soft top highlight gives the pill a little dimension. */}
        <LinearGradient
          colors={[withAlpha(colors.cream, 0.28), withAlpha(colors.cream, 0)]}
          end={{ x: 0.5, y: 0.6 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={[styles.labels, loading && styles.hidden]}>
          {previous !== null && (
            <Animated.Text style={[styles.label, styles.stacked, previousStyle]} aria-hidden>
              {previous}
            </Animated.Text>
          )}
          <Animated.Text style={[styles.label, currentStyle]}>{current}</Animated.Text>
        </View>
        {loading && <ActivityIndicator color={colors.ink} style={StyleSheet.absoluteFill} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radii.pill,
    boxShadow: shadows.cta,
  },
  disabled: {
    opacity: 0.6,
  },
  button: {
    minHeight: 56,
    paddingHorizontal: space.xxl,
    paddingVertical: space.md,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.terracotta,
  },
  medium: {
    minHeight: Math.max(48, touch.min),
    paddingHorizontal: space.xl,
    paddingVertical: space.sm,
  },
  labels: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    letterSpacing: 0.2,
    textAlign: 'center',
    // Ink keeps the label at AA contrast on terracotta (cream would be ~2.9:1).
    color: colors.ink,
  },
  stacked: {
    position: 'absolute',
  },
});
