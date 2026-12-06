import type { BottomTabBarProps } from 'expo-router/tabs';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/Icon';
import { colors, fonts, fontSizes, radii, shadows, space, touch } from '@/theme';
import { lightHaptic } from '@/utils/haptics';

/** Icon pair (active, inactive) and label per tab route name. */
const TABS: Record<string, { label: string; active: IconName; inactive: IconName }> = {
  index: { label: 'Garden', active: 'leaf', inactive: 'leafOutline' },
  reminders: { label: 'Reminders', active: 'bell', inactive: 'bellOutline' },
  profile: { label: 'Profile', active: 'person', inactive: 'personOutline' },
};

/** Custom Cream tab bar with a Sage pill that springs in behind the active icon. */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.md) }]} role="tablist">
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = index === state.index;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            lightHaptic();
            navigateToTab(route.key);
          }
        };

        return (
          <TabItem
            key={route.key}
            label={tab.label}
            icon={focused ? tab.active : tab.inactive}
            focused={focused}
            position={`${index + 1} of ${state.routes.length}`}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
          />
        );
      })}
    </View>
  );
}

type TabItemProps = {
  label: string;
  icon: IconName;
  focused: boolean;
  position: string;
  onPress: () => void;
  onLongPress: () => void;
};

function TabItem({ label, icon, focused, position, onPress, onLongPress }: TabItemProps) {
  const active = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    active.set(withSpring(focused ? 1 : 0, { duration: 420, dampingRatio: 0.7 }));
  }, [focused, active]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: active.get(),
    transform: [{ scaleX: 0.5 + active.get() * 0.5 }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      role="tab"
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={`${label}, tab, ${position}`}
      style={styles.item}>
      <View style={styles.iconSlot}>
        <Animated.View style={[styles.pill, pillStyle]} />
        <Icon name={icon} size={22} color={focused ? colors.forest : colors.muted} />
      </View>
      <Text style={[styles.label, focused && styles.labelActive]} maxFontSizeMultiplier={1.4} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: space.sm,
    paddingHorizontal: space.lg,
    backgroundColor: colors.cream,
    boxShadow: shadows.bar,
  },
  item: {
    flex: 1,
    minHeight: touch.min + space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  iconSlot: {
    width: 64,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.pill,
    backgroundColor: colors.sage,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  labelActive: {
    fontFamily: fonts.bodyBold,
    color: colors.forest,
  },
});
