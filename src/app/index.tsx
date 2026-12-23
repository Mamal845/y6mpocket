import React, { type ComponentRef, useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingDock } from '@/components/glass/FloatingDock';
import { GlassSurface } from '@/components/glass/GlassSurface';
import { FullPlayer } from '@/components/player/FullPlayer';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { SearchSheet } from '@/components/player/SearchSheet';
import { LibraryScreen } from '@/screens/LibraryScreen';
import { NowScreen } from '@/screens/NowScreen';
import { PocketScreen } from '@/screens/PocketScreen';
import { useAppStore } from '@/store/useAppStore';
import { radii, spacing } from '@/theme/tokens';

export default function Y6MPocketApp() {
  const {
    tokens,
    accentMode,
    perfMode,
    activeTab,
    setActiveTab,
    setSearchOpen,
    currentTrack,
    isPlaying,
    currentTime,
    networkOnline,
    offlineOnly,
    toggleNetworkOnline,
    togglePlay,
    nextTrack,
    prevTrack,
    setFullPlayerOpen,
    toastMessage,
  } = useAppStore();

  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [activeTab]);

  const isOnline = networkOnline && !offlineOnly;
  const statusLabel = offlineOnly
    ? 'Offline Only'
    : networkOnline
      ? 'Online · Hybrid'
      : 'Offline';

  const topPad = Math.max(insets.top, 14);
  const bottomPad = Math.max(insets.bottom, spacing.dockOffset);
  const progress =
    currentTrack.duration > 0 ? currentTime / currentTrack.duration : 0;

  return (
    <View style={[styles.root, { backgroundColor: tokens.bg }]}>
      <StatusBar style={tokens.isDark ? 'light' : 'dark'} />

      {/* Optional Soft Ambient Tint layer (max 0.14 opacity, off in Lite Glass) */}
      {accentMode === 'ambient' && perfMode === 'smooth' && (
        <View
          pointerEvents="none"
          style={[
            styles.ambientLayer,
            { backgroundColor: currentTrack.ambient },
          ]}
        />
      )}

      {/* Scrollable Screen Content */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: topPad + 64,
            paddingBottom: bottomPad + 160,
          },
        ]}
      >
        {activeTab === 'now' && <NowScreen />}
        {activeTab === 'library' && <LibraryScreen />}
        {activeTab === 'pocket' && <PocketScreen />}
      </ScrollView>

      {/* Floating Top Header Bar */}
      <View
        pointerEvents="box-none"
        style={[styles.topBar, { paddingTop: topPad + 8 }]}
      >
        <View style={styles.brand}>
          <View style={[styles.brandBadge, { backgroundColor: tokens.solidBg }]}>
            <Ionicons name="musical-notes" size={13} color={tokens.solidFg} />
          </View>
          <Text style={[styles.brandText, { color: tokens.textPrimary }]}>
            Y6MPocket
          </Text>
        </View>

        <Pressable
          onPress={toggleNetworkOnline}
          accessibilityRole="button"
          accessibilityLabel="Ganti mode koneksi Online atau Offline"
        >
          <GlassSurface
            tokens={tokens}
            perfMode={perfMode}
            borderRadius={radii.pill}
            contentStyle={styles.statusPill}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: tokens.textPrimary,
                  opacity: isOnline ? 1 : 0.35,
                },
              ]}
            />
            <Text style={[styles.statusText, { color: tokens.textPrimary }]}>
              {statusLabel}
            </Text>
          </GlassSurface>
        </Pressable>
      </View>

      {/* Toast Feedback */}
      {toastMessage && (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(180)}
          pointerEvents="none"
          style={[styles.toastWrap, { top: topPad + 62 }]}
        >
          <GlassSurface
            tokens={tokens}
            perfMode={perfMode}
            variant="strong"
            borderRadius={radii.pill}
            contentStyle={styles.toastInner}
          >
            <Text style={[styles.toastText, { color: tokens.textPrimary }]}>
              {toastMessage}
            </Text>
          </GlassSurface>
        </Animated.View>
      )}

      {/* Floating Mini-Player Pill (above dock) */}
      <MiniPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        progress={progress}
        tokens={tokens}
        perfMode={perfMode}
        onOpenFull={() => setFullPlayerOpen(true)}
        onTogglePlay={togglePlay}
        onNext={() => nextTrack(false)}
        onPrev={prevTrack}
      />

      {/* Floating Glass Dock + Detached Search Button + Bottom Fade Mask */}
      <FloatingDock
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSearch={() => setSearchOpen(true)}
        tokens={tokens}
        perfMode={perfMode}
      />

      {/* Floating Search Glass Sheet */}
      <SearchSheet />

      {/* Morphing Full Player Overlay + Pocket Mode */}
      <FullPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  ambientLayer: {
    position: 'absolute',
    top: -60,
    left: -40,
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.75,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 25,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandBadge: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  toastWrap: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 65,
  },
  toastInner: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  toastText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
