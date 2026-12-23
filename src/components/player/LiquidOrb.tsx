import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { springs } from '@/theme/motion';
import type { GlassPerfMode, ThemeTokens } from '@/theme/tokens';

export interface LiquidOrbProps {
  tokens: ThemeTokens;
  perfMode: GlassPerfMode;
  isPlaying: boolean;
  size: number;
  children: React.ReactNode;
}

/**
 * Audio-Reactive Monochrome Orb di belakang artwork Full Player.
 * Menggunakan animasi spring napas halus di UI thread; ditenangkan pada mode Lite Glass.
 */
export function LiquidOrb({
  tokens,
  perfMode,
  isPlaying,
  size,
  children,
}: LiquidOrbProps) {
  const blobScale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.35);

  useEffect(() => {
    if (perfMode === 'lite' || !isPlaying) {
      cancelAnimation(blobScale);
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      blobScale.value = withSpring(1, springs.orb);
      ringScale.value = withSpring(1, springs.orb);
      ringOpacity.value = withTiming(perfMode === 'lite' ? 0.14 : 0.28, { duration: 280 });
      return;
    }

    blobScale.value = withRepeat(
      withSequence(
        withSpring(1.13, { ...springs.orb, damping: 14 }),
        withSpring(0.98, { ...springs.orb, damping: 16 }),
        withSpring(1.08, { ...springs.orb, damping: 15 })
      ),
      -1,
      true
    );

    ringScale.value = withRepeat(
      withSequence(
        withSpring(1.07, springs.orb),
        withSpring(1.0, springs.orb)
      ),
      -1,
      true
    );

    ringOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 900 }),
        withTiming(0.3, { duration: 1100 })
      ),
      -1,
      true
    );

    return () => {
      cancelAnimation(blobScale);
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
    };
  }, [isPlaying, perfMode, blobScale, ringScale, ringOpacity]);

  const blobStyle = useAnimatedStyle(() => ({
    transform: [{ scale: blobScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            width: size + 46,
            height: size + 46,
            borderRadius: (size + 46) / 2,
            backgroundColor: tokens.orbColor,
          },
          blobStyle,
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            width: size + 24,
            height: size + 24,
            borderRadius: 34,
            borderColor: tokens.orbRing,
          },
          ringStyle,
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  blob: {
    position: 'absolute',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
  },
});
