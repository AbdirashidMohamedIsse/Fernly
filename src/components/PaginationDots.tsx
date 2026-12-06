import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { colors, radii, space } from '@/theme';

const DOT = 8;
const ACTIVE_DOT = 24;

type Props = {
  count: number;
  /** Horizontal scroll offset of the pager, in px. */
  scrollX: SharedValue<number>;
  pageWidth: number;
};

/**
 * Dots driven directly by the pager's scroll offset, so the active pill
 * stretches and shrinks continuously under the finger rather than snapping.
 */
export function PaginationDots({ count, scrollX, pageWidth }: Props) {
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <Dot key={index} index={index} scrollX={scrollX} pageWidth={pageWidth} />
      ))}
    </View>
  );
}

function Dot({ index, scrollX, pageWidth }: { index: number; scrollX: SharedValue<number>; pageWidth: number }) {
  const style = useAnimatedStyle(() => {
    const position = pageWidth > 0 ? scrollX.get() / pageWidth : 0;
    const input = [index - 1, index, index + 1];
    return {
      width: interpolate(position, input, [DOT, ACTIVE_DOT, DOT], Extrapolation.CLAMP),
      backgroundColor: interpolateColor(position, input, [colors.sage, colors.forest, colors.sage]),
    };
  });

  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  dot: {
    height: DOT,
    borderRadius: radii.pill,
  },
});
