import Svg, { Ellipse, Path } from 'react-native-svg';

import { colors, withAlpha } from '@/theme';

const DROP = 'M12 1 C 12 1 2 13 2 20 a10 10 0 0 0 20 0 C 22 13 12 1 12 1 Z';

type Props = {
  size?: number;
  filled?: boolean;
  color?: string;
};

/**
 * Water droplet drawn in SVG so filled and outline states look identical on
 * every platform (symbol fonts differ on fill support).
 */
export function DropletIcon({ size = 20, filled = true, color = colors.fern }: Props) {
  return (
    <Svg width={(size * 24) / 31} height={size} viewBox="0 0 24 31" aria-hidden>
      <Path
        d={DROP}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={filled ? 0 : 2.5}
        strokeLinejoin="round"
      />
      {filled && <Ellipse cx={8} cy={20} rx={2.5} ry={4} fill={withAlpha(colors.cream, 0.6)} />}
    </Svg>
  );
}
