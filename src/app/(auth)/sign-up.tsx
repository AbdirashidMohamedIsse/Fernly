import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppleGlyph, GoogleGlyph } from '@/components/illustrations/BrandGlyphs';
import { SageBlob } from '@/components/illustrations/SageBlob';
import { SproutLogo } from '@/components/illustrations/SproutLogo';
import { OutlineButton } from '@/components/OutlineButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TextField } from '@/components/TextField';
import { useSession } from '@/state/session';
import { useToast } from '@/state/toast';
import { colors, fonts, fontSizes, space, touch, withAlpha } from '@/theme';

type FieldName = 'name' | 'email' | 'password';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = 'Tell us what to call you.';
  if (!EMAIL.test(values.email.trim())) errors.email = "That email doesn't look quite right.";
  if (values.password.length < 8) errors.password = 'Use at least 8 characters.';
  return errors;
}

/** Space kept above a focused field when scrolling it into view. */
const FOCUS_MARGIN = space.xxxl;

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { signUp } = useSession();
  const { showToast } = useToast();

  const [values, setValues] = useState<Values>({ name: '', email: '', password: '' });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  // y of the form inside the scroll content, and of each field inside the form.
  const formY = useRef(0);
  const fieldY = useRef<Record<FieldName, number>>({ name: 0, email: 0, password: 0 });

  const errors = validate(values);
  const visibleError = (field: FieldName) => (submitted || touched[field] ? errors[field] : undefined);

  const setField = (field: FieldName) => (text: string) => setValues((current) => ({ ...current, [field]: text }));

  // KeyboardAvoidingView shrinks the viewport; this makes sure the focused
  // field then sits near the top of what's left, so the keyboard never covers it.
  const revealField = (field: FieldName) => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: Math.max(0, formY.current + fieldY.current[field] - FOCUS_MARGIN), animated: true });
    }, 250);
  };

  const submit = async () => {
    setSubmitted(true);
    if (Object.keys(errors).length > 0 || loading) return;
    setLoading(true);
    const firstName = values.name.trim().split(/\s+/)[0];
    try {
      await signUp({ name: values.name.trim(), email: values.email.trim() });
      // The root layout's guards swap (auth) for (tabs) now that there's a user.
      showToast(`Welcome to Fernly, ${firstName}`);
    } catch {
      setLoading(false);
      showToast('Something went wrong. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl },
        ]}>
        <View style={styles.inner}>
          <View style={styles.logo}>
            <View style={StyleSheet.absoluteFill}>
              <SageBlob width={112} height={104} variant="pebble" />
            </View>
            <SproutLogo size={72} tone="onLight" />
          </View>

          <View style={styles.intro}>
            <Text style={styles.headline} accessibilityRole="header">
              Let&apos;s get growing.
            </Text>
            <Text style={styles.lead}>Create an account to keep your garden and reminders in one place.</Text>
          </View>

          <View style={styles.form} onLayout={(event) => (formY.current = event.nativeEvent.layout.y)}>
            <View onLayout={(event: LayoutChangeEvent) => (fieldY.current.name = event.nativeEvent.layout.y)}>
              <TextField
                label="Name"
                placeholder="Sam Rivera"
                value={values.name}
                onChangeText={setField('name')}
                onFocus={() => revealField('name')}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                error={visibleError('name')}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
            </View>
            <View onLayout={(event: LayoutChangeEvent) => (fieldY.current.email = event.nativeEvent.layout.y)}>
              <TextField
                ref={emailRef}
                label="Email"
                placeholder="you@example.com"
                value={values.email}
                onChangeText={setField('email')}
                onFocus={() => revealField('email')}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                error={visibleError('email')}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
            </View>
            <View onLayout={(event: LayoutChangeEvent) => (fieldY.current.password = event.nativeEvent.layout.y)}>
              <TextField
                ref={passwordRef}
                label="Password"
                placeholder="At least 8 characters"
                value={values.password}
                onChangeText={setField('password')}
                onFocus={() => revealField('password')}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                error={visibleError('password')}
                secure
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={() => void submit()}
              />
            </View>

            <PrimaryButton
              label="Create account"
              loading={loading}
              onPress={() => void submit()}
              accessibilityHint="Creates your Fernly account"
              style={styles.cta}
            />
          </View>

          <View style={styles.divider} importantForAccessibility="no-hide-descendants">
            <View style={styles.rule} />
            <Text style={styles.or}>or</Text>
            <View style={styles.rule} />
          </View>

          <View style={styles.social}>
            <OutlineButton
              label="Continue with Apple"
              icon={<AppleGlyph />}
              onPress={() => showToast('Apple sign-in is coming soon')}
            />
            <OutlineButton
              label="Continue with Google"
              icon={<GoogleGlyph />}
              onPress={() => showToast('Google sign-in is coming soon')}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Pressable
              onPress={() => showToast('Log in is coming soon')}
              accessibilityRole="link"
              accessibilityLabel="Log in"
              hitSlop={space.sm}
              style={styles.link}>
              <Text style={styles.linkText}>Log in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: space.xl,
  },
  inner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: space.xl,
  },
  logo: {
    width: 112,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intro: {
    gap: space.sm,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: fontSizes.headline,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  lead: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 24,
    color: colors.muted,
  },
  form: {
    gap: space.lg,
  },
  cta: {
    marginTop: space.sm,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: withAlpha(colors.forest, 0.2),
  },
  or: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  social: {
    gap: space.md,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.muted,
  },
  link: {
    minHeight: touch.min,
    justifyContent: 'center',
  },
  linkText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.forest,
    textDecorationLine: 'underline',
  },
});
