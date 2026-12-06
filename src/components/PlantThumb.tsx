import { StyleSheet, View } from 'react-native';

import { PlantArt } from '@/components/illustrations/PlantArt';
import type { PlantKind } from '@/data/plants';
import { colors, radii } from '@/theme';

type Props = {
  kind: PlantKind;
  size: number;
  /** Ring color separating overlapping thumbnails; match the surface behind. */
  ringColor?: string;
};

/** Round Sage avatar with the plant drawing peeking out of the frame. */
export function PlantThumb({ kind, size, ringColor }: Props) {
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size },
        ringColor !== undefined && { borderWidth: 2, borderColor: ringColor },
      ]}>
      <View style={styles.art}>
        <PlantArt kind={kind} size={size * 0.95} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: radii.pill,
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: colors.sage,
  },
  art: {
    marginTop: '6%',
  },
});
