import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { colors, radii, withAlpha } from '@/theme';

import type { IllustrationProps } from './types';

const CANVAS_W = 260;
const CANVAS_H = 300;
const VIEWBOX = `0 0 ${CANVAS_W} ${CANVAS_H}`;
/** Where the stems leave the soil: every leaf sways around this point. */
const STEM_BASE = { x: 130, y: 212 };

// A monstera leaf in local space: base at (0, 0), pointing straight up.
const LEAF = 'M0 0 C -34 -4 -56 -34 -50 -64 C -45 -88 -20 -100 0 -92 C 20 -100 45 -88 50 -64 C 56 -34 34 -4 0 0 Z';
const MIDRIB = 'M0 -6 L0 -86';
const SLITS = [
  'M-50 -60 L-24 -55',
  'M-46 -36 L-20 -39',
  'M-31 -15 L-12 -23',
  'M50 -60 L24 -55',
  'M46 -36 L20 -39',
  'M31 -15 L12 -23',
];

type LeafSpec = {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  fill: string;
  sway: { amplitude: number; duration: number; delay: number };
};

// Back to front.
const LEAVES: LeafSpec[] = [
  { x: 182, y: 108, rotate: 34, scale: 0.9, fill: colors.forest, sway: { amplitude: 2.5, duration: 3100, delay: 200 } },
  { x: 78, y: 120, rotate: -38, scale: 0.85, fill: colors.fern, sway: { amplitude: 3, duration: 2700, delay: 0 } },
  { x: 130, y: 102, rotate: -4, scale: 1, fill: colors.fern, sway: { amplitude: 2, duration: 3400, delay: 500 } },
  { x: 178, y: 168, rotate: 64, scale: 0.55, fill: colors.forest, sway: { amplitude: 3.5, duration: 2500, delay: 350 } },
];

/** Decorative potted monstera whose leaves sway, with a floating water droplet. */
export function MonsteraIllustration({ width, height, reduceMotion }: IllustrationProps) {
  const scale = Math.min(width / CANVAS_W, height / CANVAS_H);
  const w = CANVAS_W * scale;
  const h = CANVAS_H * scale;
  const origin = `${STEM_BASE.x * scale}px ${STEM_BASE.y * scale}px`;

  return (
    <View
      style={{ width: w, height: h }}
      importantForAccessibility="no-hide-descendants"
      aria-hidden>
      {LEAVES.map((leaf) => (
        <SwayLayer key={`${leaf.x}-${leaf.y}`} origin={origin} reduceMotion={reduceMotion} {...leaf.sway}>
          <Svg width={w} height={h} viewBox={VIEWBOX}>
            <Path
              d={`M${STEM_BASE.x} ${STEM_BASE.y} Q ${(STEM_BASE.x + leaf.x) / 2} ${leaf.y + 50} ${leaf.x} ${leaf.y}`}
              stroke={colors.forest}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <G transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.scale})`}>
              <Path d={LEAF} fill={leaf.fill} />
              <Path d={MIDRIB} stroke={withAlpha(colors.cream, 0.28)} strokeWidth={3} strokeLinecap="round" />
              {SLITS.map((d) => (
                <Path key={d} d={d} stroke={colors.sage} strokeWidth={6} strokeLinecap="round" />
              ))}
              <Circle cx={-14} cy={-66} r={4.5} fill={colors.sage} />
              <Circle cx={13} cy={-44} r={4} fill={colors.sage} />
            </G>
          </Svg>
        </SwayLayer>
      ))}

      {/* Pot sits on top so the stems disappear into the soil. */}
      <Svg width={w} height={h} viewBox={VIEWBOX} style={StyleSheet.absoluteFill}>
        <Ellipse cx={130} cy={295} rx={72} ry={5} fill={withAlpha(colors.forest, 0.1)} />
        <Path d="M90 220 L170 220 L160 288 Q 159 295 151 295 L109 295 Q 101 295 100 288 Z" fill={colors.terracotta} />
        <Path d="M130 220 L170 220 L160 288 Q 159 295 151 295 L130 295 Z" fill={withAlpha(colors.forest, 0.1)} />
        <Path d="M102 232 L108 280" stroke={withAlpha(colors.cream, 0.35)} strokeWidth={5} strokeLinecap="round" />
        <Rect x={82} y={204} width={96} height={20} rx={8} fill={colors.terracotta} />
        <Rect x={82} y={218} width={96} height={6} fill={withAlpha(colors.forest, 0.1)} />
        <Ellipse cx={130} cy={206} rx={42} ry={4} fill={withAlpha(colors.forest, 0.55)} />
      </Svg>

      <Droplet scale={scale} reduceMotion={reduceMotion} />
    </View>
  );
}

type SwayLayerProps = {
  origin: string;
  amplitude: number;
  duration: number;
  delay: number;
  reduceMotion: boolean;
  children: ReactNode;
};

function SwayLayer({ origin, amplitude, duration, delay, reduceMotion, children }: SwayLayerProps) {
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    t.set(-1);
    t.set(
      withDelay(
        delay,
        withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true),
      ),
    );
  }, [reduceMotion, delay, duration, t]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${t.get() * amplitude}deg` }],
  }));

  return <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: origin }, style]}>{children}</Animated.View>;
}

function Droplet({ scale, reduceMotion }: { scale: number; reduceMotion: boolean }) {
  const float = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    float.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reduceMotion, float]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -10 * float.get() }],
  }));

  const size = 30 * scale;

  return (
    <Animated.View
      style={[styles.droplet, { left: 26 * scale, top: 166 * scale, width: size, height: size * 1.3 }, style]}>
      <Svg width={size} height={size * 1.3} viewBox="0 0 24 31">
        <Path d="M12 1 C 12 1 2 13 2 20 a10 10 0 0 0 20 0 C 22 13 12 1 12 1 Z" fill={colors.fern} />
        <Ellipse cx={8} cy={20} rx={2.5} ry={4} fill={withAlpha(colors.cream, 0.7)} />
      </Svg>
      <View style={[styles.sparkle, { width: 6 * scale, height: 6 * scale, top: -4 * scale, left: 32 * scale }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  droplet: {
    position: 'absolute',
  },
  sparkle: {
    position: 'absolute',
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
  },
});
