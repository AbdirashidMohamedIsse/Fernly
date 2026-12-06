import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { PlantArt } from '@/components/illustrations/PlantArt';
import { STATUS_CHIP, StatusChip } from '@/components/StatusChip';
import type { Plant } from '@/data/plants';
import { usePressScale } from '@/hooks/usePressScale';
import { colors, fonts, fontSizes, radii, shadows, space, withAlpha } from '@/theme';

type Props = {
  plant: Plant;
  width: number;
  onPress: () => void;
};

const IMAGE_TINT = withAlpha(colors.sage, 0.6);

/** Grid card: Sage-tinted art area, name, room and a status chip. */
export function PlantCard({ plant, width, onPress }: Props) {
  const press = usePressScale();
  const chip = STATUS_CHIP[plant.status];

  return (
    <Animated.View style={[styles.shadow, { width }, press.style]}>
      <Pressable
        onPress={onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        accessibilityRole="button"
        accessibilityLabel={`${plant.name}, ${plant.species}, ${plant.room}. ${chip.label}.`}
        accessibilityHint="Opens plant details"
        style={styles.card}>
        <View style={styles.image}>
          <PlantArt kind={plant.kind} size={width * 0.62} holeColor={IMAGE_TINT} />
        </View>
        <View style={styles.body}>
          <View>
            <Text style={styles.name} numberOfLines={1}>
              {plant.name}
            </Text>
            <Text style={styles.room} numberOfLines={1}>
              {plant.room}
            </Text>
          </View>
          <StatusChip label={chip.label} tone={chip.tone} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radii.tile,
    boxShadow: shadows.card,
  },
  card: {
    borderRadius: radii.tile,
    overflow: 'hidden',
    backgroundColor: colors.cream,
  },
  image: {
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: space.sm,
    margin: space.sm,
    marginBottom: 0,
    borderRadius: radii.card,
    backgroundColor: IMAGE_TINT,
  },
  body: {
    gap: space.sm,
    padding: space.md,
    paddingTop: space.md,
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  room: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
});
