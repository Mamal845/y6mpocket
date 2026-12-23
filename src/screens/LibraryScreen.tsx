import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  GlassSegmentedControl,
  type SegmentOption,
} from '@/components/glass/GlassSegmentedControl';
import { FlatTrackRow } from '@/components/list/FlatTrackRow';
import { MonoArtwork } from '@/components/list/MonoArtwork';
import { PLAYLISTS } from '@/data/mockTracks';
import { useAppStore, type LibraryFilter } from '@/store/useAppStore';
import { hairline, radii, tabularNums } from '@/theme/tokens';

const LIB_SEGMENTS: readonly SegmentOption<LibraryFilter>[] = [
  { value: 'local', label: 'Local' },
  { value: 'online', label: 'Online' },
  { value: 'playlists', label: 'Playlists' },
  { value: 'favorites', label: 'Favorites' },
];

export function LibraryScreen() {
  const {
    tokens,
    perfMode,
    tracks,
    currentId,
    isPlaying,
    libFilter,
    setLibFilter,
    selectedPlaylistId,
    setSelectedPlaylistId,
    networkOnline,
    offlineOnly,
    isPlayable,
    selectAndPlay,
    toggleFavorite,
    cacheTrackOffline,
  } = useAppStore();

  const isOnline = networkOnline && !offlineOnly;

  const selectedPlaylist = selectedPlaylistId
    ? PLAYLISTS.find((p) => p.id === selectedPlaylistId) ?? null
    : null;

  const filteredTracks =
    libFilter === 'local'
      ? tracks.filter((t) => t.source === 'local' || t.cached)
      : libFilter === 'online'
        ? tracks.filter((t) => t.source === 'online')
        : libFilter === 'favorites'
          ? tracks.filter((t) => t.favorite)
          : [];

  const countLabel =
    libFilter === 'playlists'
      ? selectedPlaylist
        ? `${selectedPlaylist.tracks.length} lagu`
        : `${PLAYLISTS.length} playlist`
      : `${filteredTracks.length} lagu`;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: tokens.textMuted }]}>
            KOLEKSI AUDIO
          </Text>
          <Text style={[styles.heading, { color: tokens.textPrimary }]}>
            Library
          </Text>
        </View>
        <Text style={[styles.countText, { color: tokens.textSecondary }]}>
          {countLabel}
        </Text>
      </View>

      {/* Glass Segmented Control (sliding thumb) */}
      <GlassSegmentedControl
        options={LIB_SEGMENTS}
        value={libFilter}
        onChange={setLibFilter}
        tokens={tokens}
        perfMode={perfMode}
      />

      {/* Offline note banner on Online tab */}
      {!isOnline && libFilter === 'online' && (
        <View
          style={[
            styles.offlineNote,
            {
              borderColor: tokens.divider,
              backgroundColor: tokens.surfaceFlat,
            },
          ]}
        >
          <Text style={[styles.offlineNoteText, { color: tokens.textSecondary }]}>
            Koneksi terputus — lagu online belum tersimpan dilewati otomatis.
          </Text>
          <Text style={[styles.offlineNoteBadge, { color: tokens.textPrimary }]}>
            Offline
          </Text>
        </View>
      )}

      {/* Playlists view (flat list rows — NO glass) */}
      {libFilter === 'playlists' && !selectedPlaylist && (
        <View style={styles.list}>
          {PLAYLISTS.map((pl, i) => {
            const firstTrack = tracks.find((t) => t.id === pl.tracks[0]) ?? tracks[0];
            return (
              <Pressable
                key={pl.id}
                onPress={() => setSelectedPlaylistId(pl.id)}
                style={({ pressed }) => [
                  styles.playlistRow,
                  {
                    backgroundColor: pressed ? tokens.surfaceFlatHover : 'transparent',
                    borderBottomColor:
                      i < PLAYLISTS.length - 1 ? tokens.divider : 'transparent',
                  },
                ]}
              >
                <MonoArtwork seed={firstTrack.artSeed} size={48} borderRadius={12} />
                <View style={styles.playlistMeta}>
                  <Text
                    numberOfLines={1}
                    style={[styles.playlistName, { color: tokens.textPrimary }]}
                  >
                    {pl.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.playlistDesc, { color: tokens.textSecondary }]}
                  >
                    {pl.desc} · {pl.tracks.length} lagu
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={tokens.textMuted} />
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Selected playlist detail */}
      {libFilter === 'playlists' && selectedPlaylist && (
        <View style={styles.playlistDetail}>
          <Pressable
            onPress={() => setSelectedPlaylistId(null)}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={15} color={tokens.textSecondary} />
            <Text style={[styles.backText, { color: tokens.textSecondary }]}>
              Kembali ke Playlists
            </Text>
          </Pressable>
          <View style={styles.plHeader}>
            <Text style={[styles.plTitle, { color: tokens.textPrimary }]}>
              {selectedPlaylist.name}
            </Text>
            <Text style={[styles.plDesc, { color: tokens.textSecondary }]}>
              {selectedPlaylist.desc}
            </Text>
          </View>
          {selectedPlaylist.tracks.map((id, i) => {
            const t = tracks.find((item) => item.id === id);
            if (!t) return null;
            return (
              <FlatTrackRow
                key={t.id}
                track={t}
                tokens={tokens}
                isCurrent={t.id === currentId}
                isPlaying={isPlaying}
                playable={isPlayable(t)}
                onPress={() => selectAndPlay(t.id)}
                onToggleFavorite={() => toggleFavorite(t.id)}
                onDownloadOffline={() => cacheTrackOffline(t.id)}
                showDivider={i < selectedPlaylist.tracks.length - 1}
              />
            );
          })}
        </View>
      )}

      {/* Track lists (NO glass on rows) */}
      {libFilter !== 'playlists' && (
        <View style={styles.list}>
          {filteredTracks.length === 0 ? (
            <Text style={[styles.empty, { color: tokens.textMuted }]}>
              Belum ada lagu di kategori ini.
            </Text>
          ) : (
            filteredTracks.map((t, i) => (
              <FlatTrackRow
                key={t.id}
                track={t}
                tokens={tokens}
                isCurrent={t.id === currentId}
                isPlaying={isPlaying}
                playable={isPlayable(t)}
                onPress={() => selectAndPlay(t.id)}
                onToggleFavorite={() => toggleFavorite(t.id)}
                onDownloadOffline={() => cacheTrackOffline(t.id)}
                showDivider={i < filteredTracks.length - 1}
              />
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.4,
  },
  heading: {
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginTop: 2,
  },
  countText: {
    fontSize: 11.5,
    ...tabularNums,
  },
  offlineNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: hairline.divider,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  offlineNoteText: {
    fontSize: 11.5,
    flex: 1,
    lineHeight: 16,
  },
  offlineNoteBadge: {
    fontSize: 11,
    fontWeight: '700',
  },
  list: {
    paddingBottom: 8,
  },
  playlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: radii.lg,
    borderBottomWidth: hairline.divider,
  },
  playlistMeta: {
    flex: 1,
    minWidth: 0,
  },
  playlistName: {
    fontSize: 14,
    fontWeight: '600',
  },
  playlistDesc: {
    fontSize: 11.5,
    marginTop: 2,
  },
  playlistDetail: {
    gap: 6,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
    marginBottom: 4,
  },
  backText: {
    fontSize: 12,
    fontWeight: '500',
  },
  plHeader: {
    paddingHorizontal: 4,
    marginBottom: 6,
  },
  plTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  plDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: 48,
    fontSize: 12.5,
  },
});
