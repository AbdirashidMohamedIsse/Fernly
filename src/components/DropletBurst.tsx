import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { DropletIcon } from '@/components/illustrations/DropletIcon';
import { colors } from '@/theme';

const DROPS = [
  { x: -26, rise: 40, size: 14, delay: 0 },
  { x: 0, rise: 56, size: 18, delay: 80 },
  { x: 26, rise: 44, size: 14, delay: 160 },
] as const;

type Props = {
  /** Increment to play the burst. 0 renders nothing. */
  trigger: number;
  color?: string;
};

/**
 * A little splash of droplets rising from the center of its parent. Place it
 * inside a relatively positioned container (it fills it and ignores touches).
 * With reduce motion on, Reanimated skips straight to the end, so nothing flies.
 */
export function DropletBurst({ trigger, color = colors.fern }: Props) {
  if (trigger === 0) return null;
  return (
    <View style={styles.layer} pointerEvents="none" aria-hidden>
      {DROPS.map((drop) => (
        <Drop key={`${trigger}-${drop.x}`} {...drop} color={color} />
      ))}
    </View>
  );
}

function Drop({ x, rise, size, delay, color }: { x: number; rise: number; size: number; delay: number; color: string }) {
  const p = useSharedValue(0);

  useEffect(() => {
    p.set(withDelay(delay, withTiming(1, { duration: 720, easing: Easing.out(Easing.cubic) })));
  }, [p, delay]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.get(), [0, 0.15, 0.7, 1], [0, 1, 1, 0]),
    transform: [
      { translateX: x * p.get() },
      { translateY: -rise * p.get() },
      { scale: 0.6 + 0.4 * p.get() },
    ],
  }));

  return (
    <Animated.View style={[styles.drop, style]}>
      <DropletIcon size={size} color={color} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  drop: {
    position: 'absolute',
  },
});
