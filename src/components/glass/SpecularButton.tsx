import React from 'react';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { pressScale, springs } from '@/theme/motion';
import type { GlassPerfMode, ThemeTokens } from '@/theme/tokens';
import { GlassSurface } from './GlassSurface';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface SpecularButtonProps {
  tokens: ThemeTokens;
  perfMode: GlassPerfMode;
  onPress: () => void;
  size?: number;
  solid?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export function SpecularButton({
  tokens,
  perfMode,
  onPress,
  size = 40,
  solid = false,
  accessibilityLabel,
  style,
  children,
}: SpecularButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(pressScale.button, springs.bounce);
  };

  const handlePressOut = () => {
    scale.value = withSpring(pressScale.rest, springs.bounce);
  };

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const borderRadius = size / 2;

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[animatedStyle, style]}
    >
      {solid ? (
        <Animated.View
          style={[
            styles.solid,
            {
              width: size,
              height: size,
              borderRadius,
              backgroundColor: tokens.solidBg,
              shadowColor: tokens.glassShadowColor,
            },
          ]}
        >
          {children}
        </Animated.View>
      ) : (
        <GlassSurface
          tokens={tokens}
          perfMode={perfMode}
          borderRadius={borderRadius}
          contentStyle={[styles.center, { width: size, height: size }]}
        >
          {children}
        </GlassSurface>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
});
