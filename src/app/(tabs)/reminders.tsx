import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { PlantThumb } from '@/components/PlantThumb';
import { STATUS_CHIP, StatusChip } from '@/components/StatusChip';
import type { Plant } from '@/data/plants';
import { useGarden } from '@/state/garden';
import { colors, fonts, fontSizes, layout, motion, radii, shadows, space, touch } from '@/theme';

function nextWaterIn(plant: Plant): number {
  if (plant.status === 'thirsty') return 0;
  return plant.waterDays.find((day) => day > 0) ?? plant.wateringEveryDays;
}

function dueLabel(days: number): string {
  if (days === 0) return 'Water today';
  if (days === 1) return 'Water tomorrow';
  return `Water in ${days} days`;
}

export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { plants } = useGarden();
  const contentWidth = Math.min(width, layout.maxContentWidth) - space.xl * 2;

  const sorted = [...plants].sort((a, b) => nextWaterIn(a) - nextWaterIn(b));
  const today = sorted.filter((plant) => nextWaterIn(plant) === 0);
  const later = sorted.filter((plant) => nextWaterIn(plant) > 0);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg }]}>
      <View style={[styles.inner, { width: contentWidth }]}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Reminders
          </Text>
          <Text style={styles.lead}>We&apos;ll nudge you when each plant is ready for a drink.</Text>
        </View>

        <Section title="Today" plants={today} empty="Nothing to water today. Enjoy the green." offset={0} />
        <Section title="Coming up" plants={later} empty="No upcoming waterings." offset={today.length} />
      </View>
    </ScrollView>
  );
}

function Section({ title, plants, empty, offset }: { title: string; plants: Plant[]; empty: string; offset: number }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {plants.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="check" size={18} color={colors.fern} />
          <Text style={styles.emptyText}>{empty}</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {plants.map((plant, index) => {
            const days = nextWaterIn(plant);
            const chip = STATUS_CHIP[plant.status];
            return (
              <Animated.View key={plant.id} entering={FadeInUp.delay(motion.staggerMs * (offset + index)).duration(380)}>
                <Pressable
                  onPress={() => router.push({ pathname: '/plant/[id]', params: { id: plant.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${plant.name}, ${plant.room}. ${dueLabel(days)}. ${chip.label}.`}
                  accessibilityHint="Opens plant details"
                  style={styles.row}>
                  <PlantThumb kind={plant.kind} size={52} />
                  <View style={styles.rowText}>
                    <Text style={styles.name}>{plant.name}</Text>
                    <Text style={styles.meta}>
                      {dueLabel(days)} · {plant.room}
                    </Text>
                  </View>
                  <StatusChip label={chip.label} tone={chip.tone} />
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { alignItems: 'center', paddingBottom: space.xxxl },
  inner: { gap: space.xxl },
  header: { gap: space.sm },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.display,
    lineHeight: 34,
    color: colors.ink,
  },
  lead: { fontFamily: fonts.body, fontSize: fontSizes.body, lineHeight: 24, color: colors.muted },
  section: { gap: space.md },
  sectionTitle: { fontFamily: fonts.display, fontSize: fontSizes.title, color: colors.ink },
  list: { gap: space.md },
  row: {
    minHeight: touch.min + space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  rowText: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bodyBold, fontSize: fontSizes.body, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: fontSizes.caption, color: colors.muted },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.lg,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  emptyText: { flex: 1, fontFamily: fonts.body, fontSize: fontSizes.body, color: colors.muted },
});
