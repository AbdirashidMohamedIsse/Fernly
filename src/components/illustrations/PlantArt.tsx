import { memo, type ReactNode } from 'react';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import type { PlantKind } from '@/data/plants';
import { colors, withAlpha } from '@/theme';

const W = 120;
const H = 140;
const SOIL = { x: 60, y: 92 };

type Props = {
  kind: PlantKind;
  /** Rendered width; height follows the 120:140 canvas. */
  size: number;
  /** Color of the holes cut into leaves; match the surface behind the art. */
  holeColor?: string;
};

/**
 * Flat, emoji-free potted plant drawings, one per species. Static on purpose:
 * they are drawn many times in grids and lists.
 */
export const PlantArt = memo(function PlantArt({ kind, size, holeColor = colors.sage }: Props) {
  return (
    <Svg width={size} height={(size * H) / W} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      {FOLIAGE[kind](holeColor)}
      <Pot />
    </Svg>
  );
});

function Pot() {
  return (
    <G>
      <Ellipse cx={60} cy={137} rx={32} ry={3} fill={withAlpha(colors.forest, 0.1)} />
      <Path d="M40 100 H80 L76 132 Q75.5 136 72 136 H48 Q44.5 136 44 132 Z" fill={colors.terracotta} />
      <Path d="M60 100 H80 L76 132 Q75.5 136 72 136 H60 Z" fill={withAlpha(colors.forest, 0.1)} />
      <Path d="M46 106 L49 128" stroke={withAlpha(colors.cream, 0.35)} strokeWidth={3} strokeLinecap="round" />
      <Rect x={36} y={91} width={48} height={11} rx={5} fill={colors.terracotta} />
      <Rect x={37} y={98} width={46} height={4} fill={withAlpha(colors.forest, 0.1)} />
      <Ellipse cx={60} cy={92} rx={20} ry={2.5} fill={withAlpha(colors.forest, 0.55)} />
    </G>
  );
}

// ---- Shared leaf shapes (local space: base at 0,0, pointing up) ----------------

const LANCE = 'M0 0 C -13 -10 -13 -34 0 -46 C 13 -34 13 -10 0 0 Z';
const HEART = 'M0 -2 C -4 2 -12 0 -12 -8 C -12 -16 -4 -20 0 -26 C 4 -20 12 -16 12 -8 C 12 0 4 2 0 -2 Z';
const MONSTERA = 'M0 0 C -34 -4 -56 -34 -50 -64 C -45 -88 -20 -100 0 -92 C 20 -100 45 -88 50 -64 C 56 -34 34 -4 0 0 Z';
const MONSTERA_SLITS = ['M-50 -60 L-24 -55', 'M-46 -36 L-20 -39', 'M50 -60 L24 -55', 'M46 -36 L20 -39'];
const FIDDLE =
  'M0 0 C -14 -4 -18 -18 -14 -28 C -12 -34 -16 -40 -8 -44 C -2 -46 2 -46 8 -44 C 16 -40 12 -34 14 -28 C 18 -18 14 -4 0 0 Z';
const OVAL = 'M0 0 C -18 -8 -20 -38 0 -52 C 20 -38 18 -8 0 0 Z';
const SPATHE = 'M0 0 C -8 -6 -8 -20 0 -28 C 8 -20 8 -6 0 0 Z';

function at(x: number, y: number, rotate: number, scale: number): string {
  return `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`;
}

function Stem({ to, via, width = 2.5 }: { to: [number, number]; via?: [number, number]; width?: number }) {
  const [cx, cy] = via ?? [(SOIL.x + to[0]) / 2, (SOIL.y + to[1]) / 2 + 8];
  return (
    <Path
      d={`M${SOIL.x} ${SOIL.y} Q ${cx} ${cy} ${to[0]} ${to[1]}`}
      stroke={colors.forest}
      strokeWidth={width}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Rib({ length }: { length: number }) {
  return <Path d={`M0 -3 L0 ${-length}`} stroke={withAlpha(colors.cream, 0.3)} strokeWidth={1.5} strokeLinecap="round" />;
}

/** Point and tangent angle on the quadratic curve from the soil, for placing leaflets. */
function onCurve(via: [number, number], to: [number, number], t: number) {
  const x = (1 - t) ** 2 * SOIL.x + 2 * (1 - t) * t * via[0] + t ** 2 * to[0];
  const y = (1 - t) ** 2 * SOIL.y + 2 * (1 - t) * t * via[1] + t ** 2 * to[1];
  const dx = 2 * (1 - t) * (via[0] - SOIL.x) + 2 * t * (to[0] - via[0]);
  const dy = 2 * (1 - t) * (via[1] - SOIL.y) + 2 * t * (to[1] - via[1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI + 90 };
}

// ---- Foliage per species ------------------------------------------------------

const FOLIAGE: Record<PlantKind, (hole: string) => ReactNode> = {
  monstera: (hole) => (
    <G>
      {(
        [
          [82, 58, 32, 0.44, colors.forest],
          [38, 62, -36, 0.42, colors.fern],
          [60, 48, -3, 0.5, colors.fern],
        ] as const
      ).map(([x, y, r, s, fill]) => (
        <G key={`${x}-${y}`}>
          <Stem to={[x, y]} />
          <G transform={at(x, y, r, s)}>
            <Path d={MONSTERA} fill={fill} />
            <Path d="M0 -6 L0 -86" stroke={withAlpha(colors.cream, 0.28)} strokeWidth={3} strokeLinecap="round" />
            {MONSTERA_SLITS.map((d) => (
              <Path key={d} d={d} stroke={hole} strokeWidth={6} strokeLinecap="round" />
            ))}
          </G>
        </G>
      ))}
    </G>
  ),

  snake: () => (
    <G>
      {(
        [
          [46, 66, -12, colors.forest],
          [76, 60, 12, colors.forest],
          [55, 84, -3, colors.fern],
          [66, 76, 6, colors.fern],
        ] as const
      ).map(([x, h, lean, fill]) => (
        <Path
          key={x}
          d={`M${x - 7} 93 C ${x - 9} ${93 - h * 0.5} ${x + lean - 3} ${93 - h * 0.8} ${x + lean} ${93 - h} C ${x + lean + 3} ${93 - h * 0.8} ${x + 9} ${93 - h * 0.5} ${x + 7} 93 Z`}
          fill={fill}
          stroke={colors.sage}
          strokeWidth={1.5}
        />
      ))}
    </G>
  ),

  fern: () => (
    <G>
      {(
        [
          [34, 52, 10, 66],
          [40, 30, 22, 34],
          [52, 22, 44, 14],
          [68, 22, 76, 14],
          [80, 30, 98, 34],
          [86, 52, 110, 66],
        ] as const
      ).map(([cx, cy, tx, ty]) => {
        const d = `M60 92 Q ${cx} ${cy} ${tx} ${ty}`;
        return (
          <G key={`${tx}-${ty}`}>
            <Path d={d} stroke={colors.fern} strokeWidth={11} strokeDasharray="3.5 2" fill="none" />
            <Path d={d} stroke={colors.forest} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          </G>
        );
      })}
    </G>
  ),

  pothos: () => {
    const leaf = (x: number, y: number, r: number, s: number, fill: string) => (
      <G key={`${x}-${y}`} transform={at(x, y, r, s)}>
        <Path d={HEART} fill={fill} />
        <Path d="M-2 -6 Q -5 -12 -3 -18" stroke={withAlpha(colors.sage, 0.7)} strokeWidth={2} strokeLinecap="round" fill="none" />
      </G>
    );
    return (
      <G>
        <Path d="M50 92 Q 24 92 22 128" stroke={colors.fern} strokeWidth={2} fill="none" strokeLinecap="round" />
        <Path d="M70 92 Q 98 94 98 124" stroke={colors.fern} strokeWidth={2} fill="none" strokeLinecap="round" />
        {leaf(30, 100, 200, 0.9, colors.fern)}
        {leaf(22, 124, 170, 0.85, colors.forest)}
        {leaf(90, 100, 160, 0.9, colors.forest)}
        {leaf(98, 122, 190, 0.85, colors.fern)}
        <Stem to={[40, 70]} />
        <Stem to={[80, 68]} />
        <Stem to={[60, 54]} />
        {leaf(40, 70, -40, 1.25, colors.forest)}
        {leaf(80, 68, 40, 1.25, colors.forest)}
        {leaf(60, 54, 0, 1.4, colors.fern)}
        {leaf(48, 86, -70, 1, colors.fern)}
        {leaf(72, 86, 70, 1, colors.fern)}
      </G>
    );
  },

  fiddle: () => (
    <G>
      <Path d="M60 92 Q 57 60 61 26" stroke={colors.forest} strokeWidth={4} strokeLinecap="round" fill="none" />
      {(
        [
          [59, 80, -62, 0.7, colors.forest],
          [59, 72, 58, 0.75, colors.fern],
          [59, 58, -44, 0.8, colors.fern],
          [60, 46, 42, 0.8, colors.forest],
          [61, 30, -6, 0.85, colors.fern],
        ] as const
      ).map(([x, y, r, s, fill]) => (
        <G key={`${y}`} transform={at(x, y, r, s)}>
          <Path d={FIDDLE} fill={fill} />
          <Rib length={40} />
        </G>
      ))}
    </G>
  ),

  lily: () => (
    <G>
      <Stem to={[44, 34]} via={[50, 60]} width={2} />
      <Stem to={[76, 26]} via={[70, 56]} width={2} />
      {(
        [
          [-52, 1.3, colors.forest],
          [52, 1.3, colors.forest],
          [-26, 1.55, colors.fern],
          [26, 1.55, colors.fern],
          [0, 1.4, colors.forest],
        ] as const
      ).map(([r, s, fill]) => (
        <G key={r} transform={at(60, 92, r, s)}>
          <Path d={LANCE} fill={fill} />
          <Rib length={40} />
        </G>
      ))}
      {(
        [
          [44, 36, -12],
          [76, 28, 10],
        ] as const
      ).map(([x, y, r]) => (
        <G key={x} transform={at(x, y, r, 1)}>
          <Path d={SPATHE} fill={colors.cream} />
          <Rect x={-1.5} y={-18} width={3} height={12} rx={1.5} fill={colors.sage} />
        </G>
      ))}
    </G>
  ),

  zz: () => (
    <G>
      {(
        [
          [[44, 60], [34, 20]],
          [[60, 50], [60, 10]],
          [[76, 60], [88, 22]],
        ] as const
      ).map(([via, to]) => (
        <G key={`${to[0]}`}>
          <Path
            d={`M${SOIL.x} ${SOIL.y} Q ${via[0]} ${via[1]} ${to[0]} ${to[1]}`}
            stroke={colors.forest}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
          {[0.38, 0.55, 0.72, 0.88].map((t) => {
            const p = onCurve([via[0], via[1]], [to[0], to[1]], t);
            return (
              <G key={t}>
                <Ellipse cx={0} cy={-8} rx={4.5} ry={8.5} fill={colors.fern} transform={at(p.x, p.y, p.angle - 55, 1)} />
                <Ellipse cx={0} cy={-8} rx={4.5} ry={8.5} fill={colors.forest} transform={at(p.x, p.y, p.angle + 55, 1)} />
              </G>
            );
          })}
          <Ellipse cx={to[0]} cy={to[1] - 5} rx={4} ry={7} fill={colors.fern} />
        </G>
      ))}
    </G>
  ),

  calathea: () => (
    <G>
      {(
        [
          [38, 72, -50, 0.85],
          [82, 72, 50, 0.85],
          [50, 58, -18, 1.05],
          [70, 58, 18, 1.05],
        ] as const
      ).map(([x, y, r, s]) => (
        <G key={x}>
          <Stem to={[x, y]} width={2} />
          <G transform={at(x, y, r, s)}>
            <Path d={OVAL} fill={colors.forest} />
            <Path
              d="M0 -10 L-9 -15 M0 -10 L9 -15 M0 -20 L-12 -26 M0 -20 L12 -26 M0 -30 L-11 -35 M0 -30 L11 -35 M0 -40 L-7 -44 M0 -40 L7 -44"
              stroke={colors.fern}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <Path d="M0 -3 L0 -48" stroke={colors.sage} strokeWidth={1.5} strokeLinecap="round" />
          </G>
        </G>
      ))}
    </G>
  ),
};
