import { useEffect, useId, useState, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/Icon';
import { colors, fonts, fontSizes, radii, space, touch } from '@/theme';

type Props = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  /** Inline validation message; shown under the field and announced. */
  error?: string;
  /** Adds a show/hide toggle and masks the value. */
  secure?: boolean;
  leadingIcon?: IconName;
  ref?: Ref<TextInputInstance>;
};

/**
 * 56px field with a label above. Border: Sage at rest, Fern on focus,
 * Terracotta with an error. Grows with dynamic type.
 */
export function TextField({ label, error, secure = false, leadingIcon, ref, onFocus, onBlur, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secure);
  const focus = useSharedValue(0);
  const errorId = useId();

  useEffect(() => {
    focus.set(withTiming(focused ? 1 : 0, { duration: 180 }));
  }, [focused, focus]);

  const hasError = Boolean(error);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: hasError ? colors.terracotta : interpolateColor(focus.get(), [0, 1], [colors.sage, colors.fern]),
  }));

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label} nativeID={`${errorId}-label`}>
        {label}
      </Text>
      <Animated.View style={[styles.field, borderStyle]}>
        {leadingIcon && <Icon name={leadingIcon} size={20} color={colors.muted} />}
        <TextInput
          ref={ref}
          {...inputProps}
          secureTextEntry={secure && hidden}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          placeholderTextColor={colors.muted}
          selectionColor={colors.fern}
          cursorColor={colors.fern}
          accessibilityLabel={label}
          accessibilityHint={error}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          style={styles.input}
        />
        {secure && (
          <Pressable
            onPress={() => setHidden((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={space.xs}
            style={styles.toggle}>
            <Icon name={hidden ? 'eye' : 'eyeOff'} size={20} color={colors.muted} />
          </Pressable>
        )}
      </Animated.View>
      {hasError && (
        <View style={styles.errorRow} nativeID={errorId} accessibilityLiveRegion="polite">
          <Icon name="alert" size={16} color={colors.terracotta} />
          {/* Ink text keeps 4.5:1; the Terracotta icon and border carry the error color. */}
          <Text style={styles.error}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space.sm,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.ink,
  },
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.xs,
    borderRadius: radii.card,
    borderWidth: 1.5,
    backgroundColor: colors.cream,
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingVertical: space.md,
    paddingRight: space.md,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
    // Remove the browser focus ring; the animated border shows focus instead.
    outlineWidth: 0,
  },
  toggle: {
    width: touch.min,
    height: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  error: {
    flexShrink: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.ink,
  },
});
