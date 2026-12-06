import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { colors, fonts, fontSizes, space, touch, withAlpha } from '@/theme';
import { lightHaptic } from '@/utils/haptics';

export type AccordionItemData = {
  title: string;
  body: string;
};

const timing = { duration: 260, easing: Easing.out(Easing.cubic) };

/** Stack of expandable rows; any number can be open at once. */
export function Accordion({ items }: { items: readonly AccordionItemData[] }) {
  return (
    <View>
      {items.map((item, index) => (
        <AccordionItem key={item.title} item={item} last={index === items.length - 1} />
      ))}
    </View>
  );
}

function AccordionItem({ item, last }: { item: AccordionItemData; last: boolean }) {
  const [open, setOpen] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);

  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(open ? 1 : 0, timing));
  }, [open, progress]);

  const bodyStyle = useAnimatedStyle(() => ({
    height: contentHeight * progress.get(),
    opacity: progress.get(),
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.get() * 180}deg` }],
  }));

  return (
    <View style={[styles.item, !last && styles.divider]}>
      <Pressable
        onPress={() => {
          lightHaptic();
          setOpen((value) => !value);
        }}
        accessibilityRole="button"
        accessibilityLabel={item.title}
        accessibilityState={{ expanded: open }}
        accessibilityHint={open ? 'Collapses this tip' : 'Expands this tip'}
        style={styles.header}>
        <Text style={styles.title}>{item.title}</Text>
        <Animated.View style={chevronStyle}>
          <Icon name="chevronDown" size={18} color={colors.forest} />
        </Animated.View>
      </Pressable>

      <Animated.View style={[styles.clip, bodyStyle]} aria-hidden={!open}>
        {/* Absolutely positioned so it can be measured at its natural height while clipped. */}
        <View style={styles.measure} onLayout={(event) => setContentHeight(event.nativeEvent.layout.height)}>
          <Text style={styles.body}>{item.body}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    paddingVertical: space.xs,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: withAlpha(colors.forest, 0.12),
  },
  header: {
    minHeight: touch.min + space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  title: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  clip: {
    overflow: 'hidden',
  },
  measure: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    paddingBottom: space.md,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 24,
    color: colors.muted,
  },
});
