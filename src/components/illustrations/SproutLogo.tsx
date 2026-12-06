import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors, withAlpha } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const VIEWBOX = '0 0 120 120';
const STEM = 'M60 112 C 57 96, 63 78, 60 60';
const STEM_LENGTH = 56;

const LEFT_LEAF = 'M60 60 C 50 63, 25 56, 19 31 C 40 27, 58 40, 60 60 Z';
const LEFT_RIB = 'M58 58 Q 40 47 24 35';
const RIGHT_LEAF = 'M60 60 C 62 39, 80 19, 105 21 C 105 46, 84 63, 60 60 Z';
const RIGHT_RIB = 'M62 58 Q 81 43 100 26';

// Stem 0–300ms, leaves spring 260–600ms: 600ms in total.
const STEM_MS = 300;
const LEAF_DELAY_MS = 260;
const LEAF_SPRING = { duration: 340, dampingRatio: 0.55 } as const;

type Props = {
  size: number;
  /** onDark for Forest backgrounds (splash), onLight for Sage or Cream. */
  tone?: 'onDark' | 'onLight';
};

const TONES = {
  onDark: { stem: colors.sage, left: colors.fern, right: colors.sage, leftRib: withAlpha(colors.forest, 0.35), rightRib: withAlpha(colors.fern, 0.55) },
  onLight: { stem: colors.forest, left: colors.fern, right: colors.forest, leftRib: withAlpha(colors.forest, 0.35), rightRib: withAlpha(colors.sage, 0.45) },
} as const;

/**
 * Two-leaf sprout. The stem draws upward, then both leaves spring open from
 * the node where they meet the stem (the exact center of the canvas, so the
 * leaf layers can rotate around "50% 50%").
 */
export function SproutLogo({ size, tone = 'onDark' }: Props) {
  const palette = TONES[tone];
  const stem = useSharedValue(0);
  const leaves = useSharedValue(0);

  useEffect(() => {
    stem.set(withTiming(1, { duration: STEM_MS, easing: Easing.out(Easing.cubic) }));
    leaves.set(withDelay(LEAF_DELAY_MS, withSpring(1, LEAF_SPRING)));
  }, [stem, leaves]);

  const stemProps = useAnimatedProps(() => ({
    strokeDashoffset: STEM_LENGTH * (1 - stem.get()),
  }));

  const leftStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, leaves.get() * 2),
    transform: [{ rotate: `${(1 - leaves.get()) * 40}deg` }, { scale: leaves.get() }],
  }));

  const rightStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, leaves.get() * 2),
    transform: [{ rotate: `${(1 - leaves.get()) * -40}deg` }, { scale: leaves.get() }],
  }));

  return (
    <View
      style={{ width: size, height: size }}
      importantForAccessibility="no-hide-descendants"
      aria-hidden>
      <Svg width={size} height={size} viewBox={VIEWBOX} style={StyleSheet.absoluteFill}>
        <AnimatedPath
          d={STEM}
          stroke={palette.stem}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={STEM_LENGTH}
          animatedProps={stemProps}
        />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, styles.leafLayer, leftStyle]}>
        <Svg width={size} height={size} viewBox={VIEWBOX}>
          <Path d={LEFT_LEAF} fill={palette.left} />
          <Path d={LEFT_RIB} stroke={palette.leftRib} strokeWidth={2} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, styles.leafLayer, rightStyle]}>
        <Svg width={size} height={size} viewBox={VIEWBOX}>
          <Path d={RIGHT_LEAF} fill={palette.right} />
          <Path d={RIGHT_RIB} stroke={palette.rightRib} strokeWidth={2} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  leafLayer: {
    transformOrigin: '50% 50%',
  },
});
