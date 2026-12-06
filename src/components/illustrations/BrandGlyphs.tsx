import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

/** Monochrome Apple mark for the (UI-only) "Continue with Apple" button. */
export function AppleGlyph({ size = 20, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <Path
        d="M10 6.6c1.1 0 1.9-.8 3.2-.8 1.4 0 2.8.8 3.5 2.2-1.3.8-2 2-2 3.4 0 1.6.9 2.9 2.2 3.4-.6 1.7-1.9 3.7-3.4 3.7-1 0-1.4-.6-2.6-.6-1.3 0-1.7.6-2.7.6C6.4 18.5 4 15 4 11.6 4 8.3 6.1 6.1 8.2 6.1c.9 0 1.3.5 1.8.5Z"
        fill={color}
      />
      <Path d="M12.8 2.2c.1 1.4-1.2 3-2.6 2.9-.1-1.3 1.2-2.9 2.6-2.9Z" fill={color} />
    </Svg>
  );
}

/**
 * Monochrome "G" for the (UI-only) "Continue with Google" button. Drawn in Ink
 * rather than Google's colors so the screen stays within the Fernly palette.
 */
export function GoogleGlyph({ size = 20, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <Path
        d="M15.6 5.2 A7.4 7.4 0 1 0 17.4 10.6 H10.4"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
