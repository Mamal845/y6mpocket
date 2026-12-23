import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import {
  GlassSegmentedControl,
  type SegmentOption,
} from '@/components/glass/GlassSegmentedControl';
import { GlassSurface } from '@/components/glass/GlassSurface';
import { SpecularButton } from '@/components/glass/SpecularButton';
import { FlatTrackRow } from '@/components/list/FlatTrackRow';
import { MonoArtwork } from '@/components/list/MonoArtwork';
import { useAppStore, type FullPlayerView } from '@/store/useAppStore';
import { motionDurations, springs } from '@/theme/motion';
import { radii, spacing, tabularNums } from '@/theme/tokens';
import { LiquidOrb } from './LiquidOrb';
import { LyricsView } from './LyricsView';
import { ScrubBar } from './ScrubBar';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const FP_SEGMENTS: readonly SegmentOption<FullPlayerView>[] = [
  { value: 'player', label: 'Player' },
  { value: 'lyrics', label: 'Lyrics' },
  { value: 'queue', label: 'Up Next' },
];

const RING_CIRCUMFERENCE = 2 * Math.PI * 42;

export function FullPlayer() {
  const {
    tokens,
    accentMode,
    perfMode,
    fullPlayerOpen,
    setFullPlayerOpen,
    fpView,
    setFpView,
    pocketLocked,
    setPocketLocked,
    currentTrack,
    isPlaying,
    currentTime,
    shuffle,
    repeat,
    tracks,
    queue,
    isPlayable,
    selectAndPlay,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    seekBy,
    toggleShuffle,
    toggleRepeat,
    toggleFavorite,
    moveQueueItem,
    removeQueueItem,
    showToast,
  } = useAppStore();

  const insets = useSafeAreaInsets();
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const artworkSize = Math.min(248, screenWidth - 88);

  const translateY = useSharedValue(screenHeight);
  const backdropOpacity = useSharedValue(0);
  const unlockProgress = useSharedValue(0);
  const rippleBackOpacity = useSharedValue(0);
  const rippleFwdOpacity = useSharedValue(0);

  const [unlockHolding, setUnlockHolding] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (fullPlayerOpen) {
      translateY.value = withSpring(0, springs.morph);
      backdropOpacity.value = withTiming(1, { duration: 280 });
    } else {
      translateY.value = withSpring(screenHeight, springs.morph);
      backdropOpacity.value = withTiming(0, { duration: 220 });
    }
  }, [fullPlayerOpen, screenHeight, translateY, backdropOpacity]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, []);

  const dismiss = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFullPlayerOpen(false);
  };

  const dismissPan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY(12)
        .onUpdate((e) => {
          if (e.translationY > 0) {
            translateY.value = e.translationY;
          }
        })
        .onEnd((e) => {
          if (e.translationY > 110 || e.velocityY > 700) {
            runOnJS(dismiss)();
          } else {
            translateY.value = withSpring(0, springs.morph);
          }
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [screenHeight]
  );

  const flashRipple = (dir: 'back' | 'fwd') => {
    const target = dir === 'back' ? rippleBackOpacity : rippleFwdOpacity;
    target.value = withSpring(1, springs.bounce);
    setTimeout(() => {
      target.value = withTiming(0, { duration: motionDurations.seekFeedbackFadeMs });
    }, 340);
  };

  const doubleTapBack = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          runOnJS(seekBy)(-motionDurations.doubleTapSeekSeconds);
          runOnJS(flashRipple)('back');
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seekBy]
  );

  const doubleTapFwd = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          runOnJS(seekBy)(motionDurations.doubleTapSeekSeconds);
          runOnJS(flashRipple)('fwd');
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seekBy]
  );

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: 1 - Math.min(0.04, Math.max(0, translateY.value / screenHeight) * 0.04) },
    ],
    opacity: backdropOpacity.value,
  }));

  const rippleBackStyle = useAnimatedStyle(() => ({
    opacity: rippleBackOpacity.value,
    transform: [{ scale: 0.85 + rippleBackOpacity.value * 0.15 }],
  }));

  const rippleFwdStyle = useAnimatedStyle(() => ({
    opacity: rippleFwdOpacity.value,
    transform: [{ scale: 0.85 + rippleFwdOpacity.value * 0.15 }],
  }));

  const unlockCircleProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - unlockProgress.value),
  }));

  const handleUnlockPressIn = () => {
    setUnlockHolding(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    unlockProgress.value = withTiming(1, {
      duration: motionDurations.pocketUnlockHoldMs,
    });
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPocketLocked(false);
      setUnlockHolding(false);
      unlockProgress.value = 0;
      showToast('Pocket Mode dibuka');
    }, motionDurations.pocketUnlockHoldMs);
  };

  const handleUnlockPressOut = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setUnlockHolding(false);
    unlockProgress.value = withTiming(0, { duration: 180 });
  };

  const queueTracks = queue
    .map((id) => tracks.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <Animated.View
      pointerEvents={fullPlayerOpen ? 'auto' : 'none'}
      style={[
        styles.root,
        { backgroundColor: tokens.bg },
        sheetStyle,
      ]}
    >
      {/* Subtle ambient tint layer (max 0.14 opacity) */}
      {accentMode === 'ambient' && perfMode === 'smooth' && (
        <View
          pointerEvents="none"
          style={[
            styles.ambientGlow,
            { backgroundColor: currentTrack.ambient },
          ]}
        />
      )}

      {/* Top drag handle & header */}
      <GestureDetector gesture={dismissPan}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <View style={styles.dragHandle} />
          <View style={styles.headerRow}>
            <SpecularButton
              tokens={tokens}
              perfMode={perfMode}
              size={38}
              onPress={dismiss}
              accessibilityLabel="Minimize player"
            >
              <Ionicons name="chevron-down" size={20} color={tokens.textPrimary} />
            </SpecularButton>

            <GlassSurface
              tokens={tokens}
              perfMode={perfMode}
              borderRadius={radii.pill}
              contentStyle={styles.formatBadge}
            >
              <Text style={[styles.formatText, { color: tokens.textPrimary }]}>
                {currentTrack.cached ? 'CACHED · Offline' : currentTrack.bitrate}
              </Text>
            </GlassSurface>

            <SpecularButton
              tokens={tokens}
              perfMode={perfMode}
              size={38}
              onPress={() => {
                setPocketLocked(true);
                showToast('Pocket Mode aktif — layar terkunci');
              }}
              accessibilityLabel="Aktifkan Pocket Mode"
            >
              <Ionicons name="lock-closed-outline" size={16} color={tokens.textPrimary} />
            </SpecularButton>
          </View>
        </View>
      </GestureDetector>

      {/* Main Dynamic Area */}
      <View style={styles.body}>
        {fpView === 'player' && (
          <View style={styles.playerView}>
            <View style={styles.orbSection}>
              <LiquidOrb
                tokens={tokens}
                perfMode={perfMode}
                isPlaying={isPlaying}
                size={artworkSize}
              >
                <View
                  style={[
                    styles.artworkShell,
                    {
                      width: artworkSize,
                      height: artworkSize,
                      shadowColor: '#000',
                    },
                  ]}
                >
                  <MonoArtwork
                    seed={currentTrack.artSeed}
                    size={artworkSize}
                    borderRadius={28}
                  />

                  {/* Left / Right Double-Tap Seek Zones */}
                  <View style={styles.doubleTapOverlay}>
                    <GestureDetector gesture={doubleTapBack}>
                      <View style={styles.tapHalf} />
                    </GestureDetector>
                    <GestureDetector gesture={doubleTapFwd}>
                      <View style={styles.tapHalf} />
                    </GestureDetector>
                  </View>

                  <Animated.View
                    pointerEvents="none"
                    style={[styles.seekRipple, styles.seekLeft, rippleBackStyle]}
                  >
                    <GlassSurface
                      tokens={tokens}
                      perfMode={perfMode}
                      borderRadius={radii.pill}
                      contentStyle={styles.seekRippleInner}
                    >
                      <Text style={[styles.seekRippleText, { color: tokens.textPrimary }]}>
                        -10s
                      </Text>
                    </GlassSurface>
                  </Animated.View>

                  <Animated.View
                    pointerEvents="none"
                    style={[styles.seekRipple, styles.seekRight, rippleFwdStyle]}
                  >
                    <GlassSurface
                      tokens={tokens}
                      perfMode={perfMode}
                      borderRadius={radii.pill}
                      contentStyle={styles.seekRippleInner}
                    >
                      <Text style={[styles.seekRippleText, { color: tokens.textPrimary }]}>
                        +10s
                      </Text>
                    </GlassSurface>
                  </Animated.View>
                </View>
              </LiquidOrb>
            </View>

            {/* Title + Favorite */}
            <View style={styles.titleRow}>
              <View style={styles.titleMeta}>
                <Text
                  numberOfLines={1}
                  style={[styles.trackTitle, { color: tokens.textPrimary }]}
                >
                  {currentTrack.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.trackArtist, { color: tokens.textSecondary }]}
                >
                  {currentTrack.artist}
                </Text>
              </View>
              <SpecularButton
                tokens={tokens}
                perfMode={perfMode}
                size={42}
                onPress={() => toggleFavorite(currentTrack.id)}
                accessibilityLabel="Favorit"
              >
                <Ionicons
                  name={currentTrack.favorite ? 'heart' : 'heart-outline'}
                  size={18}
                  color={tokens.textPrimary}
                />
              </SpecularButton>
            </View>

            {/* Dynamic Scrubbing Bar */}
            <View style={styles.scrubWrap}>
              <ScrubBar
                currentTime={currentTime}
                duration={currentTrack.duration}
                onSeek={seekTo}
                tokens={tokens}
              />
            </View>

            {/* Transport Controls */}
            <View style={styles.controlsRow}>
              <Pressable
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleShuffle();
                }}
                hitSlop={8}
                style={[styles.auxBtn, { opacity: shuffle ? 1 : 0.48 }]}
              >
                <Ionicons
                  name="shuffle"
                  size={20}
                  color={shuffle ? tokens.textPrimary : tokens.textSecondary}
                />
              </Pressable>

              <Pressable
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  prevTrack();
                }}
                hitSlop={8}
                style={styles.skipBtn}
              >
                <Ionicons name="play-skip-back" size={26} color={tokens.textPrimary} />
              </Pressable>

              <SpecularButton
                tokens={tokens}
                perfMode={perfMode}
                size={68}
                solid
                onPress={togglePlay}
                accessibilityLabel={isPlaying ? 'Jeda' : 'Putar'}
              >
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={28}
                  color={tokens.solidFg}
                  style={isPlaying ? undefined : styles.playOffset}
                />
              </SpecularButton>

              <Pressable
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  nextTrack(false);
                }}
                hitSlop={8}
                style={styles.skipBtn}
              >
                <Ionicons name="play-skip-forward" size={26} color={tokens.textPrimary} />
              </Pressable>

              <Pressable
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleRepeat();
                }}
                hitSlop={8}
                style={[styles.auxBtn, { opacity: repeat ? 1 : 0.48 }]}
              >
                <Ionicons
                  name="repeat"
                  size={20}
                  color={repeat ? tokens.textPrimary : tokens.textSecondary}
                />
              </Pressable>
            </View>
          </View>
        )}

        {fpView === 'lyrics' && (
          <LyricsView
            lyrics={currentTrack.lyrics}
            currentTime={currentTime}
            onSeek={seekTo}
            tokens={tokens}
          />
        )}

        {fpView === 'queue' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.queueContent}
          >
            <View style={styles.queueHeader}>
              <Text style={[styles.queueTitle, { color: tokens.textPrimary }]}>
                Antrean Berikutnya
              </Text>
              <Text style={[styles.queueSub, { color: tokens.textMuted }]}>
                {queueTracks.length} lagu
              </Text>
            </View>
            {queueTracks.map((t, i) => (
              <FlatTrackRow
                key={`${t.id}-${i}`}
                track={t}
                tokens={tokens}
                isCurrent={t.id === currentTrack.id}
                isPlaying={isPlaying}
                playable={isPlayable(t)}
                onPress={() => selectAndPlay(t.id)}
                showDivider={i < queueTracks.length - 1}
                queueControls={{
                  onMoveUp: () => moveQueueItem(i, -1),
                  onMoveDown: () => moveQueueItem(i, 1),
                  onRemove: () => removeQueueItem(i),
                }}
              />
            ))}
          </ScrollView>
        )}
      </View>

      {/* Bottom Segmented Switcher */}
      <View style={[styles.bottomSeg, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <GlassSegmentedControl
          options={FP_SEGMENTS}
          value={fpView}
          onChange={setFpView}
          tokens={tokens}
          perfMode={perfMode}
        />
      </View>

      {/* Pocket Mode Touch Lock Overlay */}
      {pocketLocked && (
        <View style={styles.pocketOverlay}>
          {perfMode === 'smooth' && (
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <View style={[StyleSheet.absoluteFill, styles.pocketScrim]} />

          <Pressable
            onPressIn={handleUnlockPressIn}
            onPressOut={handleUnlockPressOut}
            style={styles.unlockRingWrap}
            accessibilityRole="button"
            accessibilityLabel="Tahan 1,2 detik untuk membuka Pocket Mode"
          >
            <Svg width={98} height={98} style={styles.unlockSvg}>
              <Circle
                cx={49}
                cy={49}
                r={42}
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={4}
              />
              <AnimatedCircle
                cx={49}
                cy={49}
                r={42}
                fill="none"
                stroke="#FAFAFA"
                strokeWidth={4}
                strokeDasharray={`${RING_CIRCUMFERENCE}`}
                strokeLinecap="round"
                animatedProps={unlockCircleProps}
              />
            </Svg>
            <Ionicons
              name={unlockHolding ? 'lock-open-outline' : 'lock-closed-outline'}
              size={26}
              color="#FAFAFA"
            />
          </Pressable>

          <Text style={styles.pocketTitle}>Pocket Mode Aktif</Text>
          <Text style={styles.pocketSub}>
            Tekan &amp; tahan ikon gembok 1,2 dtk untuk membuka sentuhan
          </Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    flexDirection: 'column',
  },
  ambientGlow: {
    position: 'absolute',
    top: 80,
    alignSelf: 'center',
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.9,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 14,
    backgroundColor: 'rgba(128, 128, 134, 0.45)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formatBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  formatText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    ...tabularNums,
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  playerView: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  orbSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkShell: {
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.45,
    shadowRadius: 36,
    elevation: 14,
  },
  doubleTapOverlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
  },
  tapHalf: {
    flex: 1,
  },
  seekRipple: {
    position: 'absolute',
    top: '50%',
    marginTop: -18,
  },
  seekLeft: {
    left: 14,
  },
  seekRight: {
    right: 14,
  },
  seekRippleInner: {
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  seekRippleText: {
    fontSize: 12,
    fontWeight: '700',
    ...tabularNums,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  titleMeta: {
    flex: 1,
    minWidth: 0,
  },
  trackTitle: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  trackArtist: {
    fontSize: 14,
    marginTop: 2,
  },
  scrubWrap: {
    marginTop: 14,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 12,
    marginBottom: 4,
  },
  auxBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playOffset: {
    marginLeft: 3,
  },
  queueContent: {
    paddingVertical: 14,
    paddingBottom: 40,
  },
  queueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  queueTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  queueSub: {
    fontSize: 11,
    ...tabularNums,
  },
  bottomSeg: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.sm,
  },
  pocketOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pocketScrim: {
    backgroundColor: 'rgba(9, 9, 11, 0.88)',
  },
  unlockRingWrap: {
    width: 98,
    height: 98,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  unlockSvg: {
    position: 'absolute',
    transform: [{ rotate: '-90deg' }],
  },
  pocketTitle: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '600',
  },
  pocketSub: {
    color: '#A1A1AA',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginTop: 6,
    lineHeight: 18,
  },
});
