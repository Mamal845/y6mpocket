import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Track } from '@/data/mockTracks';
import { hairline, radii, type ThemeTokens } from '@/theme/tokens';
import { MonoArtwork } from './MonoArtwork';

export interface FlatTrackRowProps {
  track: Track;
  tokens: ThemeTokens;
  isCurrent: boolean;
  isPlaying: boolean;
  playable: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
  onDownloadOffline?: () => void;
  showDivider?: boolean;
  queueControls?: {
    onMoveUp: () => void;
    onMoveDown: () => void;
    onRemove: () => void;
  };
}

/**
 * STRICT: Baris daftar lagu datar — TANPA efek kaca atau blur.
 * Menjaga teks tajam, hemat baterai, dan 60fps di Android.
 */
export function FlatTrackRow({
  track,
  tokens,
  isCurrent,
  isPlaying,
  playable,
  onPress,
  onToggleFavorite,
  onDownloadOffline,
  showDivider = true,
  queueControls,
}: FlatTrackRowProps) {
  const badge = !playable
    ? 'OFFLINE'
    : track.source === 'online'
      ? track.cached
        ? 'CACHED'
        : 'STREAM'
      : track.format;

  const showDownload =
    !queueControls && track.source === 'online' && !track.cached && onDownloadOffline;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor:
            pressed || isCurrent ? tokens.surfaceFlatHover : 'transparent',
          borderBottomColor: showDivider ? tokens.divider : 'transparent',
          opacity: playable ? 1 : 0.44,
        },
      ]}
    >
      <View style={styles.artWrap}>
        <MonoArtwork seed={track.artSeed} size={44} borderRadius={12} />
        {isCurrent && isPlaying && (
          <View style={styles.playingDotOverlay}>
            <View style={styles.playingDot} />
          </View>
        )}
      </View>

      <View style={styles.meta}>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: tokens.textPrimary }]}
        >
          {track.title}
        </Text>
        <View style={styles.subRow}>
          <Text
            numberOfLines={1}
            style={[styles.artist, { color: tokens.textSecondary }]}
          >
            {track.artist}
          </Text>
          <Text style={[styles.dot, { color: tokens.textMuted }]}>·</Text>
          <Text style={[styles.badge, { color: tokens.textSecondary }]}>
            {badge}
          </Text>
        </View>
      </View>

      {queueControls ? (
        <View style={styles.queueActions}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              queueControls.onMoveUp();
            }}
            hitSlop={6}
            style={styles.iconBtn}
          >
            <Ionicons name="arrow-up" size={16} color={tokens.textSecondary} />
          </Pressable>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              queueControls.onMoveDown();
            }}
            hitSlop={6}
            style={styles.iconBtn}
          >
            <Ionicons name="arrow-down" size={16} color={tokens.textSecondary} />
          </Pressable>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              queueControls.onRemove();
            }}
            hitSlop={6}
            style={styles.iconBtn}
          >
            <Ionicons name="close" size={17} color={tokens.textSecondary} />
          </Pressable>
        </View>
      ) : (
        <View style={styles.actions}>
          {showDownload && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onDownloadOffline();
              }}
              hitSlop={6}
              accessibilityLabel="Simpan Offline"
              style={styles.iconBtn}
            >
              <Ionicons name="download-outline" size={17} color={tokens.textSecondary} />
            </Pressable>
          )}
          {onToggleFavorite && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              hitSlop={6}
              accessibilityLabel={track.favorite ? 'Hapus Favorit' : 'Tambah Favorit'}
              style={styles.iconBtn}
            >
              <Ionicons
                name={track.favorite ? 'heart' : 'heart-outline'}
                size={17}
                color={track.favorite ? tokens.textPrimary : tokens.textMuted}
              />
            </Pressable>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: radii.lg,
    borderBottomWidth: hairline.divider,
  },
  artWrap: {
    position: 'relative',
  },
  playingDotOverlay: {
    ...StyleSheet.absoluteFill,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FAFAFA',
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  artist: {
    fontSize: 11.5,
    flexShrink: 1,
  },
  dot: {
    fontSize: 11,
  },
  badge: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  queueActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    padding: 6,
    borderRadius: radii.pill,
  },
});
