import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type AccessibilityActionEvent } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { OnboardingSlide } from '@/components/OnboardingSlide';
import { PaginationDots } from '@/components/PaginationDots';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ONBOARDING_SLIDES } from '@/content/onboarding-slides';
import { useOnboarding } from '@/state/onboarding';
import { colors, fonts, fontSizes, space } from '@/theme';
import { lightHaptic } from '@/utils/haptics';

const LAST = ONBOARDING_SLIDES.length - 1;

export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { completeOnboarding } = useOnboarding();

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const [finishing, setFinishing] = useState(false);

  // Shorter phones get a slightly smaller illustration so the copy never collides with the footer.
  const illustrationHeight = Math.round(height * (height < 700 ? 0.5 : 0.55));
  const isLast = index === LAST;

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x);
  });

  const onPageChange = (page: number) => {
    indexRef.current = page;
    setIndex(page);
    lightHaptic();
  };

  useAnimatedReaction(
    () => (width > 0 ? Math.round(scrollX.get() / width) : 0),
    (page, previous) => {
      if (previous !== null && page !== previous) scheduleOnRN(onPageChange, page);
    },
    [width],
  );

  // Keep the current page aligned if the window is resized (web, split-screen, rotation).
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: indexRef.current * width, animated: false });
  }, [width, scrollRef]);

  const goTo = (page: number) => {
    const target = Math.max(0, Math.min(LAST, page));
    scrollRef.current?.scrollTo({ x: target * width, animated: true });
  };

  const finish = () => {
    if (finishing) return;
    setFinishing(true);
    // The root layout's guards swap onboarding for Home once the flag flips.
    void completeOnboarding();
  };

  const onPrimaryPress = () => (isLast ? finish() : goTo(index + 1));

  const onPagerAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'increment') goTo(index + 1);
    if (event.nativeEvent.actionName === 'decrement') goTo(index - 1);
  };

  // Skip fades out as the last slide arrives.
  const skipStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.get(), [(LAST - 1) * width, (LAST - 0.5) * width], [1, 0], Extrapolation.CLAMP),
  }));

  const current = ONBOARDING_SLIDES[index];

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`${current.title} ${current.body}`}
        accessibilityValue={{ text: `Page ${index + 1} of ${ONBOARDING_SLIDES.length}` }}
        accessibilityHint="Swipe up or down to change page"
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onPagerAction}>
        {ONBOARDING_SLIDES.map((slide, i) => (
          <OnboardingSlide
            key={slide.key}
            data={slide}
            index={i}
            isActive={i === index}
            reduceMotion={reduceMotion}
            width={width}
            illustrationHeight={illustrationHeight}
            topInset={insets.top}
            scrollX={scrollX}
          />
        ))}
      </Animated.ScrollView>

      <Animated.View
        style={[styles.skip, { top: insets.top + space.sm }, skipStyle]}
        pointerEvents={isLast ? 'none' : 'auto'}>
        <Pressable
          onPress={() => {
            lightHaptic();
            finish();
          }}
          hitSlop={space.md}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
          accessibilityHint="Goes straight to your plants"
          accessibilityElementsHidden={isLast}
          importantForAccessibility={isLast ? 'no-hide-descendants' : 'auto'}
          style={styles.skipHit}>
          <Text style={styles.skipLabel}>Skip</Text>
        </Pressable>
      </Animated.View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.footerInner}>
          <PaginationDots count={ONBOARDING_SLIDES.length} scrollX={scrollX} pageWidth={width} />
          <PrimaryButton
            label={isLast ? 'Get started' : 'Continue'}
            accessibilityHint={isLast ? 'Finishes setup and opens Fernly' : 'Shows the next page'}
            onPress={onPrimaryPress}
            disabled={finishing}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  skip: {
    position: 'absolute',
    right: space.lg,
  },
  skipHit: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.body,
    color: colors.forest,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
  },
  footerInner: {
    width: '100%',
    maxWidth: 512,
    gap: space.xl,
  },
});
