import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSizes, radii, shadows, space } from '@/theme';

import type { IllustrationProps } from './types';

const ENTER_SPRING = { duration: 750, dampingRatio: 0.68 } as const;
const STAGGER_MS = 140;

type CardSpec = {
  title: string;
  detail: string;
  time: string;
  icon: 'droplet' | 'check';
};

const CARDS: CardSpec[] = [
  { title: 'Monty needs water', detail: 'Monstera · soil is dry', time: 'now', icon: 'droplet' },
  { title: 'Fern is thriving', detail: 'Boston fern · watered 2 days ago', time: '9:41', icon: 'check' },
];

/** Two stacked reminder cards that spring in, staggered, when the slide becomes active. */
export function ReminderCardsIllustration({ isActive, width, height }: IllustrationProps) {
  const first = useSharedValue(0);
  const second = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      // withSpring honours the system reduce-motion setting and jumps to the end.
      first.set(withDelay(STAGGER_MS, withSpring(1, ENTER_SPRING)));
      second.set(withDelay(STAGGER_MS * 2, withSpring(1, ENTER_SPRING)));
    } else {
      // Reset off-screen so the entrance replays each time the slide is reached.
      first.set(0);
      second.set(0);
    }
  }, [isActive, first, second]);

  const cardWidth = Math.min(width * 0.82, 320);

  return (
    <View
      style={[styles.stack, { width: cardWidth, maxHeight: height }]}
      importantForAccessibility="no-hide-descendants"
      aria-hidden>
      <NotificationCard card={CARDS[0]} progress={first} />
      <NotificationCard card={CARDS[1]} progress={second} offset />
    </View>
  );
}

function NotificationCard({
  card,
  progress,
  offset = false,
}: {
  card: CardSpec;
  progress: SharedValue<number>;
  offset?: boolean;
}) {
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.get() * 1.5),
    transform: [
      { translateX: (1 - progress.get()) * 90 },
      { rotate: `${(1 - progress.get()) * 6 + (offset ? -1.5 : 0)}deg` },
      { scale: offset ? 0.95 : 1 },
    ],
  }));

  return (
    <Animated.View style={[styles.card, offset && styles.cardOffset, style]}>
      <View style={[styles.iconWell, card.icon === 'check' && styles.iconWellCheck]}>
        {card.icon === 'droplet' ? <DropletIcon /> : <CheckIcon />}
      </View>
      <View style={styles.copy}>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>FERNLY</Text>
          <Text style={styles.meta}>{card.time}</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {card.title}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {card.detail}
        </Text>
      </View>
    </Animated.View>
  );
}

function DropletIcon() {
  return (
    <Svg width={18} height={22} viewBox="0 0 24 31">
      <Path d="M12 1 C 12 1 2 13 2 20 a10 10 0 0 0 20 0 C 22 13 12 1 12 1 Z" fill={colors.fern} />
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path d="M5 12.5 L10 17 L19 7" stroke={colors.cream} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  cardOffset: {
    marginLeft: space.xl,
    marginRight: -space.sm,
  },
  iconWell: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
  },
  iconWellCheck: {
    backgroundColor: colors.fern,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.micro,
    letterSpacing: 0.8,
    color: colors.muted,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  detail: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
});
