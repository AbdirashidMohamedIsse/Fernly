import { StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { colors, fonts, fontSizes, radii, space, withAlpha } from '@/theme';

type Props = {
  icon: IconName;
  /** Short label, e.g. "Water". */
  label: string;
  /** The value, e.g. "Every 7 days". Emphasised over the label. */
  value: string;
};

/** Compact fact tile. Read as one element by screen readers. */
export function StatTile({ icon, label, value }: Props) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.iconWell}>
        <Icon name={icon} size={18} color={colors.fern} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    gap: space.xs,
    padding: space.md,
    borderRadius: radii.card,
    backgroundColor: withAlpha(colors.sage, 0.4),
  },
  iconWell: {
    width: 36,
    height: 36,
    marginBottom: space.xs,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
  },
  value: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    lineHeight: 20,
    color: colors.ink,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    // Ink, not Muted: Muted drops under 4.5:1 on the Sage tint.
    color: colors.ink,
  },
});
