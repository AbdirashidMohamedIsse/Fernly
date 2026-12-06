import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedSplash } from '@/components/AnimatedSplash';
import { GardenProvider } from '@/state/garden';
import { OnboardingProvider, useOnboarding } from '@/state/onboarding';
import { SessionProvider, useSession } from '@/state/session';
import { ToastProvider } from '@/state/toast';
import { colors, fonts } from '@/theme';

// Keep the native splash up until fonts, the onboarding flag and the session are ready.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.display]: Fraunces_600SemiBold,
    [fonts.body]: DMSans_400Regular,
    [fonts.bodyMedium]: DMSans_500Medium,
    [fonts.bodyBold]: DMSans_700Bold,
  });

  return (
    <OnboardingProvider>
      <SessionProvider>
        <GardenProvider>
          <ToastProvider>
            {/* A font error should not trap the user on the splash: fall back to system fonts. */}
            <RootNavigator fontsReady={fontsLoaded || fontError !== null} />
          </ToastProvider>
        </GardenProvider>
      </SessionProvider>
    </OnboardingProvider>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const onboarding = useOnboarding();
  const { isLoading: sessionLoading, user } = useSession();
  const [splashDone, setSplashDone] = useState(false);
  const ready = fontsReady && !onboarding.isLoading && !sessionLoading;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  // Signed in only counts once onboarding is done, so the flow is always linear.
  const signedIn = user !== null && onboarding.hasOnboarded;

  return (
    <View style={styles.root}>
      <StatusBar style={splashDone ? 'dark' : 'light'} />

      {/*
        Redirect logic: each group is reachable only while its guard is true.
          onboarding  →  (auth)/sign-up  →  (tabs) + plant/[id] + add-plant
        When a flag flips, the screens whose guard turned false are removed from
        history, so the back gesture can never return to onboarding or sign-up
        from (tabs). The splash is an overlay, not a route, so it is never in history.
      */}
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: colors.cream },
        }}>
        <Stack.Protected guard={!onboarding.hasOnboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={onboarding.hasOnboarded && !signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="plant/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen
            name="add-plant"
            options={{
              presentation: 'transparentModal',
              animation: 'fade',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack.Protected>
      </Stack>

      {!splashDone && <AnimatedSplash onFinish={() => setSplashDone(true)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.forest,
  },
});
