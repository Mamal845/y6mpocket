import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassSurface } from '@/components/glass/GlassSurface';
import { SpecularButton } from '@/components/glass/SpecularButton';
import { FlatTrackRow } from '@/components/list/FlatTrackRow';
import { useAppStore } from '@/store/useAppStore';
import { hairline, radii, spacing } from '@/theme/tokens';

export function SearchSheet() {
  const {
    tokens,
    perfMode,
    searchOpen,
    setSearchOpen,
    tracks,
    currentId,
    isPlaying,
    isPlayable,
    selectAndPlay,
    toggleFavorite,
    cacheTrackOffline,
  } = useAppStore();

  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.format.toLowerCase().includes(q)
    );
  }, [tracks, query]);

  if (!searchOpen) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(160)}
      style={styles.overlay}
    >
      {perfMode === 'smooth' && (
        <BlurView
          intensity={28}
          tint={tokens.isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Pressable
        style={styles.backdropScrim}
        onPress={() => setSearchOpen(false)}
      />

      <Animated.View
        entering={SlideInDown.springify().damping(26).stiffness(260)}
        exiting={SlideOutDown.duration(180)}
        style={[
          styles.sheetWrap,
          {
            top: Math.max(insets.top, 16) + 12,
            bottom: Math.max(insets.bottom, 16) + 8,
          },
        ]}
      >
        <GlassSurface
          tokens={tokens}
          perfMode={perfMode}
          variant="strong"
          borderRadius={radii.sheet}
          style={styles.sheetFlex}
          contentStyle={styles.sheetInner}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: tokens.textPrimary }]}>
              Cari Lagu
            </Text>
            <SpecularButton
              tokens={tokens}
              perfMode={perfMode}
              size={34}
              onPress={() => setSearchOpen(false)}
              accessibilityLabel="Tutup pencarian"
            >
              <Ionicons name="close" size={16} color={tokens.textPrimary} />
            </SpecularButton>
          </View>

          <View
            style={[
              styles.inputBar,
              {
                borderColor: tokens.divider,
                backgroundColor: tokens.surfaceFlat,
              },
            ]}
          >
            <Ionicons name="search" size={16} color={tokens.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Judul, artis, atau format..."
              placeholderTextColor={tokens.textMuted}
              autoFocus
              style={[styles.input, { color: tokens.textPrimary }]}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={tokens.textMuted} />
              </Pressable>
            )}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
          >
            {results.length === 0 ? (
              <Text style={[styles.empty, { color: tokens.textMuted }]}>
                Tidak ada lagu yang cocok.
              </Text>
            ) : (
              results.map((t, i) => (
                <FlatTrackRow
                  key={t.id}
                  track={t}
                  tokens={tokens}
                  isCurrent={t.id === currentId}
                  isPlaying={isPlaying}
                  playable={isPlayable(t)}
                  onPress={() => {
                    selectAndPlay(t.id);
                    setSearchOpen(false);
                  }}
                  onToggleFavorite={() => toggleFavorite(t.id)}
                  onDownloadOffline={() => cacheTrackOffline(t.id)}
                  showDivider={i < results.length - 1}
                />
              ))
            )}
          </ScrollView>
        </GlassSurface>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 45,
  },
  backdropScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  sheetWrap: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
  },
  sheetFlex: {
    flex: 1,
  },
  sheetInner: {
    flex: 1,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: hairline.divider,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 13.5,
    padding: 0,
  },
  listContent: {
    paddingBottom: 24,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: 40,
    fontSize: 12.5,
  },
});
