import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const PRESS_SPRING = { damping: 18, stiffness: 320, mass: 0.6 } as const;

/** Spring-to-scale press feedback shared by every tappable surface. */
export function usePressScale(pressedScale = 0.97) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return {
    style,
    onPressIn: () => scale.set(withSpring(pressedScale, PRESS_SPRING)),
    onPressOut: () => scale.set(withSpring(1, PRESS_SPRING)),
  };
}
