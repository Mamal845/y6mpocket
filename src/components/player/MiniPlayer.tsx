import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { GlassSurface } from '@/components/glass/GlassSurface';
import { MonoArtwork } from '@/components/list/MonoArtwork';
import type { Track } from '@/data/mockTracks';
import { springs } from '@/theme/motion';
import { radii, spacing, type GlassPerfMode, type ThemeTokens } from '@/theme/tokens';

export interface MiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  progress: number;
  tokens: ThemeTokens;
  perfMode: GlassPerfMode;
  onOpenFull: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const SWIPE_THRESHOLD = 52;

/**
 * Floating Mini-Player Pill di atas Floating Dock.
 * Swipe kiri/kanan untuk ganti lagu, ketuk untuk morph ke Full Player.
 */
export function MiniPlayer({
  track,
  isPlaying,
  progress,
  tokens,
  perfMode,
  onOpenFull,
  onTogglePlay,
  onNext,
  onPrev,
}: MiniPlayerProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, spacing.dockOffset) + 70;
  const translateX = useSharedValue(0);

  const triggerNext = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onNext();
  };

  const triggerPrev = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPrev();
  };

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-14, 14])
        .failOffsetY([-12, 12])
        .onUpdate((e) => {
          translateX.value = e.translationX * 0.55;
        })
        .onEnd((e) => {
          if (e.translationX < -SWIPE_THRESHOLD) {
            runOnJS(triggerNext)();
          } else if (e.translationX > SWIPE_THRESHOLD) {
            runOnJS(triggerPrev)();
          }
          translateX.value = withSpring(0, springs.bounce);
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onNext, onPrev]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const clampedPct = Math.max(0, Math.min(100, progress * 100));

  return (
    <View style={[styles.wrap, { bottom: bottomOffset }]}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          <Pressable
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onOpenFull();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Buka Full Player: ${track.title}`}
          >
            <GlassSurface
              tokens={tokens}
              perfMode={perfMode}
              borderRadius={radii.pill}
              contentStyle={styles.inner}
            >
              <MonoArtwork seed={track.artSeed} size={40} borderRadius={20} />

              <View style={styles.meta}>
                <Text
                  numberOfLines={1}
                  style={[styles.title, { color: tokens.textPrimary }]}
                >
                  {track.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.artist, { color: tokens.textSecondary }]}
                >
                  {track.artist}
                </Text>
              </View>

              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  triggerNext();
                }}
                hitSlop={8}
                accessibilityLabel="Lagu berikutnya"
                style={styles.iconBtn}
              >
                <Ionicons name="play-skip-forward" size={16} color={tokens.textPrimary} />
              </Pressable>

              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onTogglePlay();
                }}
                hitSlop={6}
                accessibilityLabel={isPlaying ? 'Jeda' : 'Putar'}
                style={[styles.playBtn, { backgroundColor: tokens.solidBg }]}
              >
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={16}
                  color={tokens.solidFg}
                  style={isPlaying ? undefined : styles.playIconOffset}
                />
              </Pressable>

              {/* Thin bottom progress rail */}
              <View style={styles.progressRail}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${clampedPct}%`,
                      backgroundColor: tokens.textPrimary,
                    },
                  ]}
                />
              </View>
            </GlassSurface>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 30,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 10,
    position: 'relative',
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  artist: {
    fontSize: 11,
    marginTop: 1,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.82,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconOffset: {
    marginLeft: 2,
  },
  progressRail: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 2,
    height: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(128, 128, 134, 0.24)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
});
