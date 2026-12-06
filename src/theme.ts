/**
 * Fernly design system. Every color, font, radius, space and shadow in the app
 * comes from here; components never hardcode visual values.
 *
 * Contrast rules (WCAG AA, 4.5:1 for text):
 * - Ink and Forest text pass on Cream, Sage and any Sage tint.
 * - Muted text passes on Cream only, so use it on Cream surfaces.
 * - Cream text passes on Forest.
 * - Terracotta and Fern are for fills, icons and borders, never for body text:
 *   both are under 4.5:1 on Cream. Labels on Terracotta use Ink.
 */

export const colors = {
  cream: '#FAF5EA',
  forest: '#1F3D2B',
  fern: '#4C8B5A',
  sage: '#CFE0C8',
  terracotta: '#D9774B',
  ink: '#1B1B18',
  muted: '#6B6B63',
} as const;

export type ColorName = keyof typeof colors;

/** Turns a theme hex color into an rgba() string at the given opacity (0–1). */
export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const fonts = {
  display: 'Fraunces_600SemiBold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

export const fontSizes = {
  micro: 11,
  caption: 13,
  body: 16,
  title: 22,
  display: 28,
  headline: 32,
  wordmark: 44,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  card: 16,
  tile: 20,
  sheet: 28,
  pill: 999,
} as const;

/** Minimum touch target on every platform. */
export const touch = {
  min: 44,
} as const;

/** Soft, forest-tinted shadows only: low opacity, large blur. */
export const shadows = {
  card: `0px 12px 32px ${withAlpha(colors.forest, 0.1)}`,
  raised: `0px 16px 40px ${withAlpha(colors.forest, 0.16)}`,
  bar: `0px -8px 32px ${withAlpha(colors.forest, 0.08)}`,
  cta: `0px 10px 28px ${withAlpha(colors.terracotta, 0.32)}`,
} as const;

export const motion = {
  /** Total time the in-app splash stays on screen before cross-fading. */
  splashHoldMs: 2200,
  splashFadeMs: 450,
  labelFadeMs: 220,
  toastMs: 2800,
  /** Delay between items in a staggered entrance. */
  staggerMs: 70,
} as const;

/** Content never stretches wider than this on tablets and the web. */
export const layout = {
  maxContentWidth: 640,
} as const;
