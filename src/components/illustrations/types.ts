import type { ComponentType } from 'react';

export type IllustrationProps = {
  /** True while this illustration's slide is the visible one. */
  isActive: boolean;
  /** The box the illustration may draw in. */
  width: number;
  height: number;
  /** When true, looping and decorative motion must be skipped. */
  reduceMotion: boolean;
};

export type Illustration = ComponentType<IllustrationProps>;
