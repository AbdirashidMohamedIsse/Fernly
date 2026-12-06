import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'fernly.user';
/** Simulated network latency for the mock sign-up. */
const MOCK_LATENCY_MS = 1200;

export type User = {
  name: string;
  email: string;
};

type SessionState = {
  /** True until the stored session has been read. */
  isLoading: boolean;
  user: User | null;
  signUp: (user: User) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);

function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Record<string, unknown>).name === 'string' &&
    typeof (value as Record<string, unknown>).email === 'string'
  );
}

/** Mock auth: no backend, the "account" is just saved on the device. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || raw === null) return;
        const parsed: unknown = JSON.parse(raw);
        if (isUser(parsed)) setUser(parsed);
      })
      .catch(() => {
        // Corrupt or unreadable session: start signed out.
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signUp = useCallback(async (next: User) => {
    await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } finally {
      setUser(next);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ isLoading, user, signUp, signOut }), [isLoading, user, signUp, signOut]);

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): SessionState {
  const context = use(SessionContext);
  if (!context) throw new Error('useSession must be used inside <SessionProvider>');
  return context;
}
