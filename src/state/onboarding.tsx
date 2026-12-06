import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'hasOnboarded';

type OnboardingState = {
  /** True until the stored flag has been read. */
  isLoading: boolean;
  hasOnboarded: boolean;
  completeOnboarding: () => Promise<void>;
  /** Demo helper: forget the flag so onboarding shows again. */
  resetOnboarding: () => Promise<void>;
};

const OnboardingContext = createContext<OnboardingState | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasOnboarded, setHasOnboarded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!cancelled) setHasOnboarded(value === 'true');
      })
      .catch(() => {
        // Unreadable storage: show onboarding again rather than block the app.
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, 'true');
    } finally {
      // Even if persisting fails, let the user into the app for this session.
      setHasOnboarded(true);
    }
  }, []);

  const resetOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } finally {
      setHasOnboarded(false);
    }
  }, []);

  const value = useMemo(
    () => ({ isLoading, hasOnboarded, completeOnboarding, resetOnboarding }),
    [isLoading, hasOnboarded, completeOnboarding, resetOnboarding],
  );

  return <OnboardingContext value={value}>{children}</OnboardingContext>;
}

export function useOnboarding(): OnboardingState {
  const context = use(OnboardingContext);
  if (!context) throw new Error('useOnboarding must be used inside <OnboardingProvider>');
  return context;
}
