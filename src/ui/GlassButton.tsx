import type React from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { COLORS } from '../const/colors';

interface GlassButtonProps {
  testID?: string;
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'normal' | 'large';
  style?: ViewStyle;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  testID,
  title,
  onPress,
  variant = 'primary',
  size = 'normal',
  style,
  disabled = false,
  accessibilityLabel,
}) => {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      focusable={!disabled}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        (hovered || focused) && styles.highlight,
        size === 'large' && styles.large,
        variant === 'primary' && styles.primary,
        variant === 'danger' && styles.danger,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      <Text
        maxFontSizeMultiplier={size === 'large' ? 1.6 : 2}
        style={[
          styles.text,
          size === 'large' && styles.largeText,
          variant === 'primary' && styles.primaryText,
          variant === 'danger' && styles.dangerText,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  highlight: { outlineWidth: 2, outlineColor: COLORS.neonCyan, outlineStyle: 'solid' },
  button: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { minHeight: 72 },
  primary: { backgroundColor: COLORS.chromeGold },
  danger: { borderWidth: 2, borderColor: COLORS.neonMagenta },
  text: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  largeText: {
    fontFamily: 'HazardDisplay',
    fontSize: 32,
    letterSpacing: 0.5,
  },
  primaryText: { color: COLORS.backgroundDeep },
  dangerText: { color: COLORS.neonMagenta },
  dimmed: { opacity: 0.5 },
});
