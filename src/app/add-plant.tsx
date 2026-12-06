import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon, type IconName } from '@/components/Icon';
import { PlantThumb } from '@/components/PlantThumb';
import { PrimaryButton } from '@/components/PrimaryButton';
import { DIFFICULTY_TONE, StatusChip } from '@/components/StatusChip';
import { TextField } from '@/components/TextField';
import { ROOMS, SPECIES, speciesById, type Room, type Species } from '@/data/plants';
import { useGarden } from '@/state/garden';
import { useToast } from '@/state/toast';
import { colors, fonts, fontSizes, radii, shadows, space, touch, withAlpha } from '@/theme';
import { lightHaptic, successHaptic } from '@/utils/haptics';

type Method = 'photo' | 'search';

const STEP_TITLES = ['How should we find it?', 'Which plant is it?', 'Make it yours'] as const;
const LAST_STEP = STEP_TITLES.length - 1;
const MIN_DAYS = 1;
const MAX_DAYS = 30;
const DISMISS_DISTANCE = 120;
const SHEET_SPRING = { duration: 520, dampingRatio: 0.82 } as const;

export default function AddPlantSheet() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { addPlant } = useGarden();
  const { showToast } = useToast();

  const sheetWidth = Math.min(width, 560);
  const sheetHeight = Math.min(height * 0.9, 780);

  const [step, setStep] = useState(0);
  const [method, setMethod] = useState<Method | null>(null);
  const [speciesId, setSpeciesId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [nickname, setNickname] = useState('');
  const [room, setRoom] = useState<Room>('Living room');
  const [days, setDays] = useState(7);
  const [closing, setClosing] = useState(false);

  // ---- Sheet motion: slide up on open, follow the handle, slide down to close.
  const offset = useSharedValue(sheetHeight);
  const backdrop = useSharedValue(0);
  const isClosing = useSharedValue(false);

  useEffect(() => {
    offset.set(withSpring(0, SHEET_SPRING));
    backdrop.set(withTiming(1, { duration: 280 }));
  }, [offset, backdrop]);

  // Slides the sheet away, then pops the route. Stable, so the pan handler can use it.
  const close = useCallback(
    (after?: () => void) => {
      if (isClosing.get()) return;
      isClosing.set(true);
      setClosing(true);
      const finish = () => {
        router.back();
        after?.();
      };
      backdrop.set(withTiming(0, { duration: 220 }));
      offset.set(
        withTiming(sheetHeight, { duration: 260, easing: Easing.in(Easing.cubic) }, (done) => {
          if (done) scheduleOnRN(finish);
        }),
      );
    },
    [isClosing, backdrop, offset, sheetHeight],
  );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy > 4,
        onPanResponderMove: (_, g) => offset.set(Math.max(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > DISMISS_DISTANCE || g.vy > 1.2) close();
          else offset.set(withSpring(0, SHEET_SPRING));
        },
        onPanResponderTerminate: () => offset.set(withSpring(0, SHEET_SPRING)),
      }),
    [offset, close],
  );

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.get() }));

  // ---- Steps slide horizontally; the progress bar follows.
  const stepX = useSharedValue(0);
  const progress = useSharedValue(1 / STEP_TITLES.length);
  useEffect(() => {
    stepX.set(withTiming(-step * sheetWidth, { duration: 340, easing: Easing.out(Easing.cubic) }));
    progress.set(withTiming((step + 1) / STEP_TITLES.length, { duration: 340 }));
  }, [step, sheetWidth, stepX, progress]);

  const trackStyle = useAnimatedStyle(() => ({ transform: [{ translateX: stepX.get() }] }));
  const progressStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  const species = speciesId ? speciesById(speciesId) : null;
  const canContinue = (step === 0 && method !== null) || (step === 1 && species !== null) || step === 2;

  const selectSpecies = (next: Species) => {
    lightHaptic();
    setSpeciesId(next.id);
    setDays(next.wateringEveryDays);
  };

  const next = () => {
    if (!canContinue) return;
    if (step < LAST_STEP) {
      setStep(step + 1);
      return;
    }
    if (!species) return;
    successHaptic();
    const plant = addPlant({ speciesId: species.id, nickname, room, wateringEveryDays: days });
    close(() => showToast(`${plant.name} joined your garden`));
  };

  const back = () => {
    if (step === 0) close();
    else setStep(step - 1);
  };

  return (
    <View style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => close()}
          accessibilityRole="button"
          accessibilityLabel="Close add plant"
        />
      </Animated.View>

      <KeyboardAvoidingView behavior="padding" style={[styles.avoider, { paddingTop: insets.top + space.lg }]} pointerEvents="box-none">
        <Animated.View
          style={[styles.sheet, { width: sheetWidth, height: sheetHeight }, sheetStyle]}
          accessibilityViewIsModal
          aria-modal>
          <View {...pan.panHandlers} style={styles.handleArea}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.stepLabel}>
                Step {step + 1} of {STEP_TITLES.length}
              </Text>
              <Text style={styles.title} accessibilityRole="header">
                {STEP_TITLES[step]}
              </Text>
            </View>
            <Pressable onPress={() => close()} accessibilityRole="button" accessibilityLabel="Close" style={styles.closeButton}>
              <Icon name="close" size={18} color={colors.forest} />
            </Pressable>
          </View>

          <View
            style={styles.progressTrack}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Add plant progress"
            accessibilityValue={{ min: 1, max: STEP_TITLES.length, now: step + 1, text: `Step ${step + 1} of ${STEP_TITLES.length}` }}>
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>

          <View style={styles.viewport}>
            <Animated.View style={[styles.track, { width: sheetWidth * STEP_TITLES.length }, trackStyle]}>
              <Step width={sheetWidth} active={step === 0}>
                <MethodStep method={method} onChange={(value) => { lightHaptic(); setMethod(value); }} />
              </Step>
              <Step width={sheetWidth} active={step === 1}>
                <SpeciesStep
                  photo={method === 'photo'}
                  query={query}
                  onQuery={setQuery}
                  selectedId={speciesId}
                  onSelect={selectSpecies}
                />
              </Step>
              <Step width={sheetWidth} active={step === 2}>
                <DetailsStep
                  species={species}
                  nickname={nickname}
                  onNickname={setNickname}
                  room={room}
                  onRoom={(value) => { lightHaptic(); setRoom(value); }}
                  days={days}
                  onDays={(value) => { lightHaptic(); setDays(value); }}
                />
              </Step>
            </Animated.View>
          </View>

          <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
            <Pressable
              onPress={back}
              accessibilityRole="button"
              accessibilityLabel={step === 0 ? 'Cancel' : 'Back'}
              accessibilityHint={step === 0 ? 'Closes without adding a plant' : 'Goes to the previous step'}
              style={styles.backButton}>
              <Text style={styles.backLabel}>{step === 0 ? 'Cancel' : 'Back'}</Text>
            </Pressable>
            <PrimaryButton
              label={step === LAST_STEP ? 'Add plant' : 'Next'}
              onPress={next}
              disabled={!canContinue || closing}
              accessibilityHint={step === LAST_STEP ? 'Adds the plant to your garden' : 'Goes to the next step'}
              style={styles.nextButton}
            />
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Step({ width, active, children }: { width: number; active: boolean; children: ReactNode }) {
  return (
    <View
      style={{ width }}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      pointerEvents={active ? 'auto' : 'none'}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.stepContent}>
        {children}
      </ScrollView>
    </View>
  );
}

// ---- Step 1 --------------------------------------------------------------------

function MethodStep({ method, onChange }: { method: Method | null; onChange: (method: Method) => void }) {
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      <OptionCard
        icon="camera"
        title="Take a photo"
        description="Point your camera at a leaf and we'll identify it."
        selected={method === 'photo'}
        onPress={() => onChange('photo')}
      />
      <OptionCard
        icon="search"
        title="Search by name"
        description="Pick from our library of common houseplants."
        selected={method === 'search'}
        onPress={() => onChange('search')}
      />
    </View>
  );
}

type OptionCardProps = {
  icon: IconName;
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
};

function OptionCard({ icon, title, description, selected, onPress }: OptionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}. ${description}`}
      style={[styles.option, selected && styles.selected]}>
      <View style={styles.optionIcon}>
        <Icon name={icon} size={26} color={colors.forest} />
      </View>
      <View style={styles.optionText}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionDescription}>{description}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected && <Icon name="check" size={14} color={colors.cream} />}
      </View>
    </Pressable>
  );
}

// ---- Step 2 --------------------------------------------------------------------

type SpeciesStepProps = {
  photo: boolean;
  query: string;
  onQuery: (query: string) => void;
  selectedId: string | null;
  onSelect: (species: Species) => void;
};

function SpeciesStep({ photo, query, onQuery, selectedId, onSelect }: SpeciesStepProps) {
  const needle = query.trim().toLowerCase();
  const results = SPECIES.filter(
    (item) => !needle || item.name.toLowerCase().includes(needle) || item.latin.toLowerCase().includes(needle),
  );

  return (
    <View style={styles.stepStack}>
      {photo && (
        <View style={styles.notice}>
          <Icon name="camera" size={18} color={colors.forest} />
          <Text style={styles.noticeText}>Photo ID is simulated in this preview. Pick the closest match.</Text>
        </View>
      )}
      <TextField
        label="Search plants"
        placeholder="Try “fern” or “pothos”"
        leadingIcon="search"
        value={query}
        onChangeText={onQuery}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
      />
      <View style={styles.list} accessibilityRole="radiogroup">
        {results.map((item) => {
          const selected = item.id === selectedId;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSelect(item)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${item.name}, ${item.latin}. ${item.difficulty} care.`}
              style={[styles.speciesRow, selected && styles.selected]}>
              <PlantThumb kind={item.kind} size={52} />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{item.name}</Text>
                <Text style={styles.optionDescription}>{item.latin}</Text>
              </View>
              <StatusChip label={item.difficulty} tone={DIFFICULTY_TONE[item.difficulty]} />
            </Pressable>
          );
        })}
        {results.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No matches for “{query.trim()}”</Text>
            <Text style={styles.optionDescription}>Try a common name like “monstera” or “snake plant”.</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ---- Step 3 --------------------------------------------------------------------

type DetailsStepProps = {
  species: Species | null;
  nickname: string;
  onNickname: (value: string) => void;
  room: Room;
  onRoom: (room: Room) => void;
  days: number;
  onDays: (days: number) => void;
};

function DetailsStep({ species, nickname, onNickname, room, onRoom, days, onDays }: DetailsStepProps) {
  return (
    <View style={styles.stepStack}>
      {species && (
        <View style={styles.summary}>
          <PlantThumb kind={species.kind} size={56} />
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>{species.name}</Text>
            <Text style={styles.optionDescription}>{species.latin}</Text>
          </View>
        </View>
      )}

      <TextField
        label="Nickname"
        placeholder={species ? `e.g. Monty the ${species.name.toLowerCase()}` : 'e.g. Monty'}
        value={nickname}
        onChangeText={onNickname}
        autoCapitalize="words"
        maxLength={24}
        returnKeyType="done"
      />

      <View style={styles.group}>
        <Text style={styles.groupLabel}>Room</Text>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {ROOMS.map((item) => {
            const selected = item === room;
            return (
              <Pressable
                key={item}
                onPress={() => onRoom(item)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={item}
                style={[styles.roomChip, selected && styles.roomChipOn]}>
                <Text style={[styles.roomLabel, selected && styles.roomLabelOn]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupLabel}>Watering</Text>
        <View style={styles.stepper}>
          <StepperButton
            icon="minus"
            label="One day less between waterings"
            disabled={days <= MIN_DAYS}
            onPress={() => onDays(Math.max(MIN_DAYS, days - 1))}
          />
          <View style={styles.stepperValue} accessible accessibilityLiveRegion="polite" accessibilityLabel={`Water every ${days} days`}>
            <Text style={styles.stepperNumber}>{days}</Text>
            <Text style={styles.stepperUnit}>{days === 1 ? 'Every day' : `days between waterings`}</Text>
          </View>
          <StepperButton
            icon="plus"
            label="One day more between waterings"
            disabled={days >= MAX_DAYS}
            onPress={() => onDays(Math.min(MAX_DAYS, days + 1))}
          />
        </View>
        {species && days !== species.wateringEveryDays && (
          <Text style={styles.optionDescription}>
            Fernly suggests every {species.wateringEveryDays} days for a {species.name.toLowerCase()}.
          </Text>
        )}
      </View>
    </View>
  );
}

function StepperButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[styles.stepperButton, disabled && styles.stepperButtonDisabled]}>
      <Icon name={icon} size={20} color={colors.forest} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdrop: {
    backgroundColor: withAlpha(colors.forest, 0.45),
  },
  avoider: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    maxHeight: '100%',
    overflow: 'hidden',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: colors.cream,
    boxShadow: shadows.raised,
  },
  handleArea: {
    height: touch.min - space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: withAlpha(colors.forest, 0.2),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    paddingHorizontal: space.xl,
  },
  headerText: {
    flex: 1,
    gap: space.xs,
  },
  stepLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.display,
    lineHeight: 34,
    color: colors.ink,
  },
  closeButton: {
    width: touch.min,
    height: touch.min,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.sage, 0.6),
  },
  progressTrack: {
    height: 6,
    marginHorizontal: space.xl,
    marginTop: space.lg,
    borderRadius: radii.pill,
    overflow: 'hidden',
    backgroundColor: colors.sage,
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.fern,
  },
  viewport: {
    flex: 1,
    overflow: 'hidden',
  },
  track: {
    flex: 1,
    flexDirection: 'row',
  },
  stepContent: {
    padding: space.xl,
  },
  stepStack: {
    gap: space.xl,
  },
  options: {
    gap: space.lg,
  },
  option: {
    minHeight: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.xl,
    borderRadius: radii.tile,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  selected: {
    borderColor: colors.fern,
    backgroundColor: withAlpha(colors.fern, 0.08),
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  optionDescription: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    lineHeight: 18,
    color: colors.muted,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: colors.fern,
    backgroundColor: colors.fern,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.card,
    backgroundColor: withAlpha(colors.sage, 0.5),
  },
  noticeText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.ink,
  },
  list: {
    gap: space.sm,
  },
  speciesRow: {
    minHeight: touch.min + space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.card,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  empty: {
    gap: space.xs,
    padding: space.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  group: {
    gap: space.sm,
  },
  groupLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.ink,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  roomChip: {
    minHeight: touch.min,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radii.pill,
    backgroundColor: withAlpha(colors.sage, 0.5),
  },
  roomChipOn: {
    backgroundColor: colors.forest,
  },
  roomLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  roomLabelOn: {
    fontFamily: fonts.bodyBold,
    color: colors.cream,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.md,
    borderRadius: radii.tile,
    backgroundColor: colors.cream,
    boxShadow: shadows.card,
  },
  stepperButton: {
    width: touch.min + space.xs,
    height: touch.min + space.xs,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
  },
  stepperButtonDisabled: {
    opacity: 0.4,
  },
  stepperValue: {
    flex: 1,
    alignItems: 'center',
  },
  stepperNumber: {
    fontFamily: fonts.display,
    fontSize: fontSizes.display,
    color: colors.ink,
  },
  stepperUnit: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.muted,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.md,
    paddingHorizontal: space.xl,
    backgroundColor: colors.cream,
    boxShadow: shadows.bar,
  },
  backButton: {
    minHeight: touch.min,
    minWidth: touch.min,
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  backLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.forest,
  },
  nextButton: {
    flex: 1,
  },
});
