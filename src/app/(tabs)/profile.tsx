import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OutlineButton } from '@/components/OutlineButton';
import { StatTile } from '@/components/StatTile';
import { useGarden } from '@/state/garden';
import { useOnboarding } from '@/state/onboarding';
import { useSession } from '@/state/session';
import { colors, fonts, fontSizes, layout, radii, space } from '@/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { user, signOut } = useSession();
  const { plants, thirsty, reset } = useGarden();
  const { resetOnboarding } = useOnboarding();
  const contentWidth = Math.min(width, layout.maxContentWidth) - space.xl * 2;
  const name = user?.name ?? 'Sam';
  const rooms = new Set(plants.map((plant) => plant.room)).size;

  const resetDemo = async () => {
    reset();
    // Onboarding first: with it unset the guards go straight to onboarding, never via sign-up.
    await resetOnboarding();
    await signOut();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + space.xl }]}>
      <View style={[styles.inner, { width: contentWidth }]}>
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name} accessibilityRole="header">
            {name}
          </Text>
          {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
        </View>

        <View style={styles.stats}>
          <StatTile icon="leaf" label="Plants" value={String(plants.length)} />
          <StatTile icon="drop" label="Thirsty" value={String(thirsty.length)} />
          <StatTile icon="calendar" label="Rooms" value={String(rooms)} />
        </View>

        <View style={styles.actions}>
          <OutlineButton label="Sign out" onPress={() => void signOut()} accessibilityHint="Returns to sign up" />
          <OutlineButton
            label="Reset demo"
            onPress={() => void resetDemo()}
            accessibilityHint="Signs out, restores the sample garden and replays onboarding"
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { alignItems: 'center', paddingBottom: space.xxxl },
  inner: { gap: space.xxl },
  identity: { alignItems: 'center', gap: space.sm },
  avatar: {
    width: 88,
    height: 88,
    marginBottom: space.sm,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
    borderWidth: 3,
    borderColor: colors.fern,
  },
  avatarInitial: { fontFamily: fonts.display, fontSize: fontSizes.headline, color: colors.forest },
  name: { fontFamily: fonts.display, fontSize: fontSizes.display, color: colors.ink },
  email: { fontFamily: fonts.body, fontSize: fontSizes.body, color: colors.muted },
  stats: { flexDirection: 'row', gap: space.md },
  actions: { gap: space.md },
});
