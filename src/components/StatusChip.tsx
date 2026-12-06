import { StyleSheet, Text, View } from 'react-native';

import type { Difficulty, PlantStatus } from '@/data/plants';
import { colors, fonts, fontSizes, radii, space, withAlpha } from '@/theme';

export type ChipTone = 'terracotta' | 'fern' | 'muted';

const TONES: Record<ChipTone, { dot: string; background: string }> = {
  terracotta: { dot: colors.terracotta, background: withAlpha(colors.terracotta, 0.16) },
  fern: { dot: colors.fern, background: withAlpha(colors.fern, 0.16) },
  muted: { dot: colors.muted, background: withAlpha(colors.muted, 0.12) },
};

export const STATUS_CHIP: Record<PlantStatus, { label: string; tone: ChipTone }> = {
  thirsty: { label: 'Thirsty', tone: 'terracotta' },
  happy: { label: 'Happy', tone: 'fern' },
  'needs-light': { label: 'Needs light', tone: 'muted' },
};

export const DIFFICULTY_TONE: Record<Difficulty, ChipTone> = {
  Easy: 'fern',
  Medium: 'muted',
  Hard: 'terracotta',
};

type Props = {
  label: string;
  tone: ChipTone;
};

/**
 * Tinted pill with a colored dot. The tone carries the color; the label stays
 * Ink so it keeps 4.5:1 contrast (Terracotta and Fern text would not).
 */
export function StatusChip({ label, tone }: Props) {
  const { dot, background } = TONES[tone];
  return (
    <View style={[styles.chip, { backgroundColor: background }]}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text style={styles.label} maxFontSizeMultiplier={1.6}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.sm,
    paddingVertical: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radii.pill,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    color: colors.ink,
  },
});
