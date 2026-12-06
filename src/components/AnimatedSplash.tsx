import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { SproutLogo } from '@/components/illustrations/SproutLogo';
import { colors, fonts, fontSizes, motion, space } from '@/theme';

const LOGO_SIZE = 112;
const WORDMARK_DELAY_MS = 600;
const TAGLINE_DELAY_MS = 1000;
const FADE_IN_MS = 450;
const enter = { duration: FADE_IN_MS, easing: Easing.out(Easing.cubic) };

type Props = {
  /** Called once the splash has fully faded out and can be unmounted. */
  onFinish: () => void;
};

/**
 * In-app splash shown right after the native splash hides. It sits above the
 * navigator, so fading it out reveals (cross-fades into) the destination screen.
 */
export function AnimatedSplash({ onFinish }: Props) {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  const glow = useSharedValue(0);
  const wordmark = useSharedValue(0);
  const tagline = useSharedValue(0);
  const screen = useSharedValue(1);

  useEffect(() => {
    if (!reduceMotion) {
      glow.set(
        withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
    }
    wordmark.set(withDelay(WORDMARK_DELAY_MS, withTiming(1, enter)));
    tagline.set(withDelay(TAGLINE_DELAY_MS, withTiming(1, enter)));
    screen.set(
      withDelay(
        motion.splashHoldMs,
        withTiming(0, { duration: motion.splashFadeMs, easing: Easing.inOut(Easing.quad) }, (finished) => {
          if (finished) scheduleOnRN(onFinish);
        }),
      ),
    );
  }, [reduceMotion, glow, wordmark, tagline, screen, onFinish]);

  const screenStyle = useAnimatedStyle(() => ({ opacity: screen.get() }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.7 + glow.get() * 0.3,
    transform: [{ scale: 0.94 + glow.get() * 0.1 }],
  }));

  const wordmarkStyle = useAnimatedStyle(() => ({
    opacity: wordmark.get(),
    transform: [{ translateY: (1 - wordmark.get()) * 16 }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({ opacity: tagline.get() }));

  const glowSize = width * 1.3;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.container, screenStyle]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Fernly. Grow something good.">
      <Animated.View
        style={[styles.glow, { width: glowSize, height: glowSize }, glowStyle]}
        pointerEvents="none">
        <Svg width={glowSize} height={glowSize} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="splashGlow" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.fern} stopOpacity={0.2} />
              <Stop offset="0.55" stopColor={colors.fern} stopOpacity={0.08} />
              <Stop offset="1" stopColor={colors.fern} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#splashGlow)" />
        </Svg>
      </Animated.View>

      <View style={styles.content}>
        <SproutLogo size={LOGO_SIZE} />
        <Animated.Text style={[styles.wordmark, wordmarkStyle]}>Fernly</Animated.Text>
        <Animated.Text style={[styles.tagline, taglineStyle]}>Grow something good.</Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  glow: {
    position: 'absolute',
  },
  content: {
    alignItems: 'center',
    // Optical centering: nudge the lockup slightly above the true center.
    marginBottom: space.xxxl,
  },
  wordmark: {
    marginTop: space.lg,
    fontFamily: fonts.display,
    fontSize: fontSizes.wordmark,
    letterSpacing: -0.5,
    color: colors.cream,
  },
  tagline: {
    marginTop: space.sm,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    letterSpacing: 0.2,
    color: colors.sage,
  },
});
