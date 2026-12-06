import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

const PATHS = {
  /** Full-bleed top area with a soft wavy lower edge (onboarding, plant hero). */
  wave: 'M0 0 H100 V86 C 86 98, 68 92, 50 95 C 32 98, 14 101, 0 90 Z',
  /** Free-floating organic pebble (sign-up logo, accents). */
  pebble: 'M52 4 C 74 2 96 18 97 44 C 98 70 80 96 52 97 C 24 98 3 78 4 50 C 5 24 28 6 52 4 Z',
} as const;

type Props = {
  width: number;
  height: number;
  variant?: keyof typeof PATHS;
  color?: string;
};

/** Decorative Sage shape, stretched to fill its box. */
export function SageBlob({ width, height, variant = 'wave', color = colors.sage }: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <Path d={PATHS[variant]} fill={color} />
    </Svg>
  );
}
