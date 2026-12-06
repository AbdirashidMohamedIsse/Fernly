import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DropletBurst } from '@/components/DropletBurst';
import { FAB } from '@/components/FAB';
import { Icon } from '@/components/Icon';
import { PlantCard } from '@/components/PlantCard';
import { PlantThumb } from '@/components/PlantThumb';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { Plant } from '@/data/plants';
import { useGarden } from '@/state/garden';
import { useSession } from '@/state/session';
import { colors, fonts, fontSizes, layout, motion, radii, shadows, space, touch, withAlpha } from '@/theme';
import { successHaptic } from '@/utils/haptics';

const GRID_GAP = space.lg;

function greeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function listNames(plants: Plant[]): string {
  const names = plants.map((plant) => plant.name);
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

export default function GardenScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { user } = useSession();
  const { plants } = useGarden();
  const [refreshing, setRefreshing] = useState(false);

  const firstName = user?.name.split(/\s+/)[0] ?? 'Sam';
  const contentWidth = Math.min(width, layout.maxContentWidth) - space.xl * 2;
  const cardWidth = (contentWidth - GRID_GAP) / 2;
  const today = new Date();

  const onRefresh = () => {
    setRefreshing(true);
    // Mock sync: nothing to fetch, but the gesture should still feel real.
    setTimeout(() => setRefreshing(false), 1100);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.fern} colors={[colors.fern]} />
        }>
        <View style={[styles.inner, { width: contentWidth }]}>
          <Animated.View entering={FadeInUp.duration(420)} style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.date}>
                {today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
              </Text>
              <Text style={styles.greeting} accessibilityRole="header">
                {greeting(today)}, {firstName}
              </Text>
            </View>
            <Pressable
              onPress={() => router.navigate('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Your profile"
              style={styles.avatar}>
              <Text style={styles.avatarInitial}>{firstName.charAt(0).toUpperCase()}</Text>
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(motion.staggerMs).duration(420)}>
            <TodayCard />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(motion.staggerMs * 2).duration(420)} style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Your plants
            </Text>
            <Text style={styles.sectionMeta}>{plants.length} plants</Text>
          </Animated.View>

          <View style={styles.grid}>
            {plants.map((plant, index) => (
              <Animated.View
                key={plant.id}
                entering={FadeInUp.delay(motion.staggerMs * (3 + index)).duration(420)}
                layout={LinearTransition.springify().damping(18)}>
                <PlantCard
                  plant={plant}
                  width={cardWidth}
                  onPress={() => router.push({ pathname: '/plant/[id]', params: { id: plant.id } })}
                />
              </Animated.View>
            ))}
          </View>
        </View>
      </ScrollView>

      <FAB
        onPress={() => router.push('/add-plant')}
        accessibilityLabel="Add a plant"
        accessibilityHint="Opens a sheet to add a new plant"
        style={styles.fab}
      />
    </View>
  );
}

function TodayCard() {
  const { plants, thirsty, waterAllThirsty } = useGarden();
  const [burst, setBurst] = useState(0);
  const count = thirsty.length;
  const allDone = count === 0;
  const preview = allDone ? plants.slice(0, 4) : thirsty.slice(0, 4);

  const waterAll = () => {
    successHaptic();
    setBurst((value) => value + 1);
    waterAllThirsty();
  };

  const title = allDone ? 'Everyone is watered' : `${count} ${count === 1 ? 'plant is' : 'plants are'} thirsty`;

  return (
    <View style={styles.today}>
      <View style={styles.todayTop}>
        <Text style={styles.todayEyebrow}>TODAY</Text>
        <Icon name="drop" size={18} color={colors.sage} />
      </View>

      {/* Keyed so the new count fades in instead of snapping. */}
      <Animated.Text key={title} entering={FadeIn.duration(320)} style={styles.todayTitle} accessibilityLiveRegion="polite">
        {title}
      </Animated.Text>

      <View style={styles.todayRow}>
        <View style={styles.thumbs}>
          <View style={styles.thumbStack} importantForAccessibility="no-hide-descendants">
            {preview.map((plant, index) => (
              <View key={plant.id} style={[index > 0 && styles.thumbOverlap, { zIndex: preview.length - index }]}>
                <PlantThumb kind={plant.kind} size={40} ringColor={colors.forest} />
              </View>
            ))}
          </View>
          <Text style={styles.todayNames} numberOfLines={2}>
            {allDone ? 'See you tomorrow' : listNames(thirsty)}
          </Text>
        </View>

        {allDone ? (
          <View style={styles.doneBadge} accessible accessibilityLabel="All done for today">
            <Icon name="check" size={16} color={colors.forest} />
            <Text style={styles.doneText}>Done</Text>
          </View>
        ) : (
          <PrimaryButton
            label="Water all"
            size="md"
            onPress={waterAll}
            accessibilityHint={`Marks ${listNames(thirsty)} as watered`}
          />
        )}
      </View>
      {/* Outside the button so it keeps playing after the button turns into "Done". */}
      <View style={styles.burstAnchor} pointerEvents="none">
          <DropletBurst trigger={burst} color={colors.sage} />
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  content: {
    alignItems: 'center',
    paddingBottom: space.xxxl * 2,
  },
  inner: {
    gap: space.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
  },
  headerText: {
    flex: 1,
    gap: space.xs,
  },
  date: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  greeting: {
    fontFamily: fonts.display,
    fontSize: fontSizes.display,
    lineHeight: 34,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
    borderWidth: 2,
    borderColor: colors.fern,
  },
  avatarInitial: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.forest,
  },
  today: {
    gap: space.md,
    padding: space.xl,
    borderRadius: radii.tile,
    backgroundColor: colors.forest,
    boxShadow: shadows.raised,
  },
  todayTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  todayEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.micro,
    letterSpacing: 1.2,
    color: colors.sage,
  },
  todayTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    lineHeight: 30,
    color: colors.cream,
  },
  todayRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.lg,
    marginTop: space.xs,
  },
  thumbs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    flexShrink: 1,
    flexGrow: 1,
    flexBasis: 160,
  },
  thumbStack: {
    flexDirection: 'row',
  },
  thumbOverlap: {
    marginLeft: -space.md,
  },
  todayNames: {
    flexShrink: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: withAlpha(colors.cream, 0.85),
  },
  doneBadge: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.sage,
  },
  doneText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.forest,
  },
  burstAnchor: {
    position: 'absolute',
    right: space.xxxl,
    bottom: space.xl,
    width: 80,
    height: 44,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space.sm,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.ink,
  },
  sectionMeta: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  fab: {
    right: space.xl,
    bottom: space.xl,
  },
});
