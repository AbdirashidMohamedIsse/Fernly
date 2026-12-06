import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/Icon';
import { colors, fonts, fontSizes, layout, motion, radii, shadows, space } from '@/theme';

type Props = {
  /** Changing the id replays the toast, even with the same message. */
  id: number;
  message: string;
  onHidden: () => void;
};

/** A calm confirmation that drops in from the top and leaves on its own. */
export function Toast({ id, message, onHidden }: Props) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
    progress.set(0);
    progress.set(
      withSequence(
        withSpring(1, { duration: 500, dampingRatio: 0.72 }),
        withDelay(
          motion.toastMs,
          withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }, (finished) => {
            if (finished) scheduleOnRN(onHidden);
          }),
        ),
      ),
    );
  }, [id, message, onHidden, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.get() * 1.4),
    transform: [{ translateY: (1 - progress.get()) * -24 }, { scale: 0.96 + progress.get() * 0.04 }],
  }));

  return (
    <View style={[styles.host, { top: insets.top + space.sm }]} pointerEvents="none">
      <Animated.View style={[styles.toast, style]} accessibilityRole="alert" accessibilityLiveRegion="polite">
        <View style={styles.iconWell}>
          <Icon name="check" size={16} color={colors.forest} />
        </View>
        <Text style={styles.message}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    alignItems: 'center',
    zIndex: 20,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    maxWidth: layout.maxContentWidth,
    paddingVertical: space.md,
    paddingLeft: space.md,
    paddingRight: space.xl,
    borderRadius: radii.pill,
    backgroundColor: colors.forest,
    boxShadow: shadows.raised,
  },
  iconWell: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
  },
  message: {
    flexShrink: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.body,
    color: colors.cream,
  },
});
