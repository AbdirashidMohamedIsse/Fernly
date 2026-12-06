import { StyleSheet, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import type { Illustration } from '@/components/illustrations/types';
import { colors, fonts, fontSizes, space, withAlpha } from '@/theme';

export type OnboardingSlideData = {
  key: string;
  title: string;
  body: string;
  Illustration: Illustration;
};

type Props = {
  data: OnboardingSlideData;
  index: number;
  isActive: boolean;
  reduceMotion: boolean;
  /** Width of one page (the window width). */
  width: number;
  /** Height of the Sage illustration area at the top of the page. */
  illustrationHeight: number;
  /** Safe-area top inset; the blob bleeds under it. */
  topInset: number;
  scrollX: SharedValue<number>;
};

/** How far the illustration lags behind the page: 0 = locked to it, 1 = static. */
const PARALLAX = 0.45;

/** Organic Sage blob with a soft wavy lower edge (stretched to fit the area). */
const BLOB = 'M0 0 H100 V86 C 86 98, 68 92, 50 95 C 32 98, 14 101, 0 90 Z';

export function OnboardingSlide({
  data,
  index,
  isActive,
  reduceMotion,
  width,
  illustrationHeight,
  topInset,
  scrollX,
}: Props) {
  const { Illustration } = data;
  const input = [(index - 1) * width, index * width, (index + 1) * width];

  // The page itself moves 1:1 with the finger; pushing the artwork the other
  // way by a fraction of that makes it travel slower than the text.
  const illustrationStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(scrollX.get(), input, [-width * PARALLAX, 0, width * PARALLAX], Extrapolation.CLAMP) },
    ],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.get(), input, [0, 1, 0], Extrapolation.CLAMP),
  }));

  const artTop = topInset + space.xxxl;
  const artHeight = illustrationHeight - artTop - space.xxxl;
  const artWidth = width - space.xxl * 2;

  return (
    <View style={[styles.page, { width }]}>
      <View style={{ height: illustrationHeight }}>
        <Svg
          width={width}
          height={illustrationHeight}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
          aria-hidden>
          <Path d={BLOB} fill={colors.sage} />
        </Svg>
        <Svg width={width} height={illustrationHeight} style={StyleSheet.absoluteFill} aria-hidden>
          <Circle cx={width * 0.14} cy={illustrationHeight * 0.32} r={44} fill={withAlpha(colors.cream, 0.35)} />
          <Circle cx={width * 0.88} cy={illustrationHeight * 0.7} r={28} fill={withAlpha(colors.cream, 0.3)} />
        </Svg>

        <Animated.View style={[styles.art, { top: artTop, height: artHeight }, illustrationStyle]}>
          <Illustration isActive={isActive} width={artWidth} height={artHeight} reduceMotion={reduceMotion} />
        </Animated.View>
      </View>

      <Animated.View style={[styles.copy, textStyle]}>
        <Text style={styles.title} accessibilityRole="header">
          {data.title}
        </Text>
        <Text style={styles.body}>{data.body}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  art: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    paddingHorizontal: space.xl,
    paddingTop: space.xxl,
    gap: space.md,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.headline,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 24,
    color: colors.muted,
  },
});
