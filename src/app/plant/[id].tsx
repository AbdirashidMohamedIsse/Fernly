import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Accordion } from '@/components/Accordion';
import { DropletBurst } from '@/components/DropletBurst';
import { Icon } from '@/components/Icon';
import { DropletIcon } from '@/components/illustrations/DropletIcon';
import { PlantArt } from '@/components/illustrations/PlantArt';
import { SageBlob } from '@/components/illustrations/SageBlob';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatTile } from '@/components/StatTile';
import { STATUS_CHIP, StatusChip } from '@/components/StatusChip';
import type { Plant } from '@/data/plants';
import { useGarden } from '@/state/garden';
import { colors, fonts, fontSizes, layout, radii, shadows, space, touch, withAlpha } from '@/theme';
import { lightHaptic, successHaptic } from '@/utils/haptics';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BAR_HEIGHT = 56;

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlant } = useGarden();
  const plant = getPlant(id);

  if (!plant) return <NotFound />;
  return <PlantDetail plant={plant} />;
}

function PlantDetail({ plant }: { plant: Plant }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const { markWatered } = useGarden();
  const [burst, setBurst] = useState(0);

  const heroHeight = Math.round(Math.min(420, height * 0.46));
  const artSize = Math.min(width * 0.52, heroHeight * 0.58);
  const contentWidth = Math.min(width, layout.maxContentWidth);
  const chip = STATUS_CHIP[plant.status];
  const wateredToday = plant.lastWateredDaysAgo === 0;

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  // Parallax: the hero moves at a fraction of the scroll speed and stretches on pull-down.
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.get(),
          [-heroHeight, 0, heroHeight],
          [-heroHeight / 2, 0, heroHeight * 0.6],
        ),
      },
      { scale: interpolate(scrollY.get(), [-heroHeight, 0], [1.8, 1], Extrapolation.CLAMP) },
    ],
  }));

  const artStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, heroHeight * 0.6], [1, 0], Extrapolation.CLAMP),
  }));

  // Compact title bar fades in as the hero collapses.
  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [heroHeight - 140, heroHeight - 80], [0, 1], Extrapolation.CLAMP),
  }));

  // Gentle idle sway for the hero plant; skipped with reduce motion.
  const sway = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    sway.set(-1);
    sway.set(withRepeat(withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reduceMotion, sway]);
  const swayStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${sway.get() * 1.5}deg` }] }));

  const water = () => {
    successHaptic();
    setBurst((value) => value + 1);
    markWatered(plant.id);
  };

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: BAR_HEIGHT + insets.bottom + space.xxxl }}>
        <Animated.View style={[{ height: heroHeight }, heroStyle]} importantForAccessibility="no-hide-descendants">
          <View style={StyleSheet.absoluteFill}>
            <SageBlob width={width} height={heroHeight + space.xl} />
          </View>
          <Animated.View style={[styles.heroArt, { paddingTop: insets.top + space.lg }, artStyle]}>
            <Animated.View style={[styles.swayOrigin, swayStyle]}>
              <PlantArt kind={plant.kind} size={artSize} />
            </Animated.View>
            <View style={styles.heroBurst}>
              <DropletBurst trigger={burst} />
            </View>
          </Animated.View>
        </Animated.View>

        <View style={[styles.sheet, { width: contentWidth }]}>
          <View style={styles.titleBlock}>
            <Text style={styles.title} accessibilityRole="header">
              {plant.name}
            </Text>
            <Text style={styles.species}>
              {plant.species} · {plant.room}
            </Text>
            {/* Keyed so a status change pops the new chip in. */}
            <Animated.View key={plant.status} entering={ZoomIn.springify().damping(14)} style={styles.chip}>
              <StatusChip label={chip.label} tone={chip.tone} />
            </Animated.View>
          </View>

          <View style={styles.stats}>
            <StatTile icon="drop" label="Water" value={`Every ${plant.wateringEveryDays} days`} />
            <StatTile icon="sun" label="Light" value={plant.light} />
            <StatTile icon="humidity" label="Humidity" value={plant.humidity} />
          </View>

          <CareSchedule plant={plant} />

          <View style={styles.card}>
            <Text style={styles.cardTitle} accessibilityRole="header">
              Care tips
            </Text>
            <Accordion items={plant.tips.slice(0, 3)} />
          </View>
        </View>
      </Animated.ScrollView>

      <Animated.View
        style={[styles.compactHeader, { paddingTop: insets.top, height: insets.top + BAR_HEIGHT }, headerStyle]}
        pointerEvents="none">
        <Text style={styles.compactTitle} numberOfLines={1} aria-hidden>
          {plant.name}
        </Text>
      </Animated.View>

      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Back"
        accessibilityHint="Returns to your garden"
        style={[styles.back, { top: insets.top + space.sm }]}>
        <Icon name="back" size={20} color={colors.forest} />
      </Pressable>

      <View style={[styles.bar, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.barInner}>
          <View style={styles.barBurst} pointerEvents="none">
            <DropletBurst trigger={burst} />
          </View>
          <PrimaryButton
            label={wateredToday ? 'Watered today' : 'Mark as watered'}
            onPress={water}
            disabled={wateredToday}
            accessibilityHint={wateredToday ? undefined : `Logs a watering for ${plant.name}`}
          />
        </View>
      </View>
    </View>
  );
}

function CareSchedule({ plant }: { plant: Plant }) {
  const { toggleWaterDay } = useGarden();
  const today = new Date();

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} accessibilityRole="header">
          Care schedule
        </Text>
        <Text style={styles.cardHint}>Tap a day to plan watering</Text>
      </View>
      <View style={styles.week}>
        {Array.from({ length: 7 }, (_, offset) => {
          const date = new Date(today);
          date.setDate(today.getDate() + offset);
          const planned = plant.waterDays.includes(offset);
          const isToday = offset === 0;
          const dayName = DAY_NAMES[date.getDay()];
          return (
            <Pressable
              key={offset}
              onPress={() => {
                lightHaptic();
                toggleWaterDay(plant.id, offset);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: planned }}
              accessibilityLabel={`${isToday ? 'Today, ' : ''}${dayName} ${date.getDate()}. ${planned ? 'Watering planned' : 'No watering'}`}
              accessibilityHint="Toggles watering for this day"
              style={styles.dayHit}>
              <View style={[styles.day, isToday && styles.dayToday, planned && styles.dayPlanned]}>
                <Text style={[styles.dayName, isToday && styles.dayNameToday]} maxFontSizeMultiplier={1.3}>
                  {dayName.slice(0, 3)}
                </Text>
                <Text style={styles.dayNumber} maxFontSizeMultiplier={1.3}>
                  {date.getDate()}
                </Text>
                <DropletIcon size={16} filled={planned} color={planned ? colors.fern : colors.muted} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.notFound, { paddingTop: insets.top + space.xxxl }]}>
      <Text style={styles.title} accessibilityRole="header">
        Plant not found
      </Text>
      <Text style={styles.species}>It may have been removed from your garden.</Text>
      <PrimaryButton label="Back to garden" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  heroArt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swayOrigin: {
    transformOrigin: 'bottom',
  },
  heroBurst: {
    position: 'absolute',
    width: 120,
    height: 120,
    top: '35%',
  },
  sheet: {
    alignSelf: 'center',
    marginTop: -space.xl,
    gap: space.xl,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: colors.cream,
  },
  titleBlock: {
    gap: space.xs,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.display,
    lineHeight: 34,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  species: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.muted,
  },
  chip: {
    marginTop: space.sm,
    alignSelf: 'flex-start',
  },
  stats: {
    flexDirection: 'row',
    gap: space.md,
  },
  card: {
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.tile,
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  cardHeader: {
    gap: space.xs,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.ink,
  },
  cardHint: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  week: {
    flexDirection: 'row',
    marginHorizontal: -space.sm,
  },
  dayHit: {
    flex: 1,
    minWidth: touch.min - space.sm,
    minHeight: touch.min,
    paddingHorizontal: 2,
  },
  day: {
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.sm,
    borderRadius: radii.card,
  },
  dayToday: {
    backgroundColor: withAlpha(colors.sage, 0.45),
  },
  dayPlanned: {
    backgroundColor: withAlpha(colors.fern, 0.14),
  },
  dayName: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.micro,
    color: colors.ink,
  },
  dayNameToday: {
    fontFamily: fonts.bodyBold,
  },
  dayNumber: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  compactHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  compactTitle: {
    maxWidth: '60%',
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  back: {
    position: 'absolute',
    left: space.lg,
    width: touch.min,
    height: touch.min,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingTop: space.lg,
    paddingHorizontal: space.xl,
    backgroundColor: colors.cream,
    boxShadow: shadows.bar,
  },
  barInner: {
    width: '100%',
    maxWidth: 512,
  },
  barBurst: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 56,
  },
  notFound: {
    flex: 1,
    gap: space.lg,
    paddingHorizontal: space.xl,
    backgroundColor: colors.cream,
  },
});
