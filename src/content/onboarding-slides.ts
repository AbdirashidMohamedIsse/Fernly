import { MonsteraIllustration } from '@/components/illustrations/MonsteraIllustration';
import { ReminderCardsIllustration } from '@/components/illustrations/ReminderCardsIllustration';
import type { OnboardingSlideData } from '@/components/OnboardingSlide';

export const ONBOARDING_SLIDES: readonly OnboardingSlideData[] = [
  {
    key: 'know-your-plants',
    title: 'Meet every plant, by name.',
    body: 'Snap a photo and Fernly tells you what it is and exactly how to care for it.',
    Illustration: MonsteraIllustration,
  },
  {
    key: 'never-forget-to-water',
    title: 'A gentle nudge, right on time.',
    body: "Set it once. We'll remind you when each plant is thirsty, based on light, pot size and season.",
    Illustration: ReminderCardsIllustration,
  },
];
