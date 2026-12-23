import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

import { GlassSurface } from '@/components/glass/GlassSurface';
import { SpecularButton } from '@/components/glass/SpecularButton';
import { FlatTrackRow } from '@/components/list/FlatTrackRow';
import { MonoArtwork } from '@/components/list/MonoArtwork';
import { SPARKLINE_POINTS } from '@/data/mockTracks';
import { useAppStore } from '@/store/useAppStore';
import { hairline, radii, spacing, tabularNums } from '@/theme/tokens';

export function NowScreen() {
  const {
    tokens,
    perfMode,
    tracks,
    currentTrack,
    isPlaying,
    currentTime,
    appVersion,
    otaBannerVisible,
    runUpdateFlow,
    isPlayable,
    selectAndPlay,
    togglePlay,
    toggleFavorite,
    cacheTrackOffline,
    setActiveTab,
    setLibFilter,
    setFullPlayerOpen,
  } = useAppStore();

  const offlineTracks = tracks.filter((t) => t.source === 'local' || t.cached);
  const favCount = tracks.filter((t) => t.favorite).length;
  const recentTracks = tracks.slice(0, 4);
  const heroPct =
    currentTrack.duration > 0
      ? Math.min(100, (currentTime / currentTrack.duration) * 100)
      : 0;

  // Build crisp SVG sparkline path (300 x 44 viewBox)
  const sparkPath = SPARKLINE_POINTS.map((y, i) => {
    const x = (i / (SPARKLINE_POINTS.length - 1)) * 300;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y}`;
  }).join(' ');
  const sparkArea = `${sparkPath} L300,44 L0,44 Z`;
  const peakIdx = 5;
  const peakX = (peakIdx / (SPARKLINE_POINTS.length - 1)) * 300;
  const peakY = SPARKLINE_POINTS[peakIdx];

  return (
    <View style={styles.container}>
      {/* Optional L1 OTA Update Banner */}
      {otaBannerVisible && (
        <Pressable
          onPress={() => {
            setActiveTab('pocket');
            runUpdateFlow();
          }}
        >
          <GlassSurface
            tokens={tokens}
            perfMode={perfMode}
            borderRadius={radii.lg}
            contentStyle={styles.otaBanner}
          >
            <View style={styles.otaLeft}>
              <View style={[styles.otaIcon, { backgroundColor: tokens.solidBg }]}>
                <Ionicons name="download-outline" size={14} color={tokens.solidFg} />
              </View>
              <View style={styles.otaTextWrap}>
                <Text style={[styles.otaTitle, { color: tokens.textPrimary }]}>
                  Update v1.0.1 tersedia
                </Text>
                <Text style={[styles.otaSub, { color: tokens.textSecondary }]}>
                  L1 Expo Update · Siap diterapkan
                </Text>
              </View>
            </View>
            <View style={[styles.otaChip, { backgroundColor: tokens.solidBg }]}>
              <Text style={[styles.otaChipText, { color: tokens.solidFg }]}>
                Terapkan
              </Text>
            </View>
          </GlassSurface>
        </Pressable>
      )}

      {/* Header */}
      <View style={styles.headingRow}>
        <View>
          <Text style={[styles.eyebrow, { color: tokens.textMuted }]}>
            QUIET MOTION, PURE GLASS
          </Text>
          <Text style={[styles.heading, { color: tokens.textPrimary }]}>Now</Text>
        </View>
        <View style={[styles.versionPill, { borderColor: tokens.divider }]}>
          <Text style={[styles.versionText, { color: tokens.textSecondary }]}>
            {appVersion}
          </Text>
        </View>
      </View>

      {/* Quick Resume Hero Glass Card */}
      <GlassSurface
        tokens={tokens}
        perfMode={perfMode}
        borderRadius={26}
        contentStyle={styles.heroCard}
      >
        <View style={styles.heroTop}>
          <Text style={[styles.heroLabel, { color: tokens.textSecondary }]}>
            LANJUTKAN MEMUTAR
          </Text>
          <View style={[styles.formatChip, { borderColor: tokens.divider }]}>
            <Text style={[styles.formatChipText, { color: tokens.textPrimary }]}>
              {currentTrack.cached ? 'CACHED' : currentTrack.format}
            </Text>
          </View>
        </View>

        <View style={styles.heroMain}>
          <Pressable onPress={() => setFullPlayerOpen(true)}>
            <MonoArtwork seed={currentTrack.artSeed} size={64} borderRadius={16} />
          </Pressable>

          <Pressable
            onPress={() => setFullPlayerOpen(true)}
            style={styles.heroMeta}
          >
            <Text
              numberOfLines={1}
              style={[styles.heroTitle, { color: tokens.textPrimary }]}
            >
              {currentTrack.title}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.heroArtist, { color: tokens.textSecondary }]}
            >
              {currentTrack.artist}
            </Text>
            <View style={styles.heroProgressTrack}>
              <View
                style={[
                  styles.heroProgressFill,
                  {
                    width: `${heroPct}%`,
                    backgroundColor: tokens.textPrimary,
                  },
                ]}
              />
            </View>
          </Pressable>

          <SpecularButton
            tokens={tokens}
            perfMode={perfMode}
            size={48}
            solid
            onPress={togglePlay}
            accessibilityLabel={isPlaying ? 'Jeda' : 'Putar'}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={20}
              color={tokens.solidFg}
              style={isPlaying ? undefined : styles.playOffset}
            />
          </SpecularButton>
        </View>
      </GlassSurface>

      {/* Offline Ready Horizontal Carousel */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>
            Offline Ready
          </Text>
          <Pressable
            onPress={() => {
              setLibFilter('local');
              setActiveTab('library');
            }}
          >
            <Text style={[styles.seeAll, { color: tokens.textSecondary }]}>
              Lihat semua
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          style={styles.bleedFix}
        >
          {offlineTracks.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => selectAndPlay(t.id)}
              style={styles.offlineCard}
            >
              <MonoArtwork seed={t.artSeed} size={126} borderRadius={16} />
              <Text
                numberOfLines={1}
                style={[styles.offlineTitle, { color: tokens.textPrimary }]}
              >
                {t.title}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.offlineArtist, { color: tokens.textSecondary }]}
              >
                {t.artist}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Minimal Monochrome Listening Stats (flat surface) */}
      <View
        style={[
          styles.statsCard,
          {
            borderColor: tokens.divider,
            backgroundColor: tokens.surfaceFlat,
          },
        ]}
      >
        <View style={styles.statsHeader}>
          <Text style={[styles.statsTitle, { color: tokens.textPrimary }]}>
            Statistik Saku · Hari Ini
          </Text>
          <Text style={[styles.statsSub, { color: tokens.textMuted }]}>
            Monochrome Mix
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: tokens.textPrimary }]}>42</Text>
            <Text style={[styles.statLbl, { color: tokens.textSecondary }]}>
              Menit dengar
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: tokens.textPrimary }]}>
              {offlineTracks.length}
            </Text>
            <Text style={[styles.statLbl, { color: tokens.textSecondary }]}>
              Siap offline
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: tokens.textPrimary }]}>
              {favCount}
            </Text>
            <Text style={[styles.statLbl, { color: tokens.textSecondary }]}>
              Favorit
            </Text>
          </View>
        </View>

        <Svg width="100%" height={44} viewBox="0 0 300 44">
          <Path d={sparkArea} fill={tokens.textPrimary} fillOpacity={0.06} />
          <Path
            d={sparkPath}
            fill="none"
            stroke={tokens.textPrimary}
            strokeOpacity={0.85}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={peakX} cy={peakY} r={3} fill={tokens.textPrimary} />
        </Svg>
      </View>

      {/* Recently Played (flat list rows — NO glass) */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>
          Terakhir Diputar
        </Text>
        <View style={styles.recentList}>
          {recentTracks.map((t, i) => (
            <FlatTrackRow
              key={t.id}
              track={t}
              tokens={tokens}
              isCurrent={t.id === currentTrack.id}
              isPlaying={isPlaying}
              playable={isPlayable(t)}
              onPress={() => selectAndPlay(t.id)}
              onToggleFavorite={() => toggleFavorite(t.id)}
              onDownloadOffline={() => cacheTrackOffline(t.id)}
              showDivider={i < recentTracks.length - 1}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  otaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  otaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  otaIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otaTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  otaTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  otaSub: {
    fontSize: 11,
    marginTop: 1,
  },
  otaChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  otaChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  headingRow: {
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
  versionPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.pill,
    borderWidth: hairline.divider,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '500',
    ...tabularNums,
  },
  heroCard: {
    padding: spacing.lg,
    gap: 14,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.9,
  },
  formatChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: hairline.divider,
  },
  formatChipText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    ...tabularNums,
  },
  heroMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroMeta: {
    flex: 1,
    minWidth: 0,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  heroArtist: {
    fontSize: 13,
    marginTop: 2,
  },
  heroProgressTrack: {
    marginTop: 9,
    height: 3,
    width: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(128, 128, 134, 0.24)',
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: 999,
  },
  playOffset: {
    marginLeft: 2,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  seeAll: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  carousel: {
    gap: 12,
    paddingHorizontal: spacing.lg,
  },
  bleedFix: {
    marginHorizontal: -spacing.lg,
  },
  offlineCard: {
    width: 126,
  },
  offlineTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 7,
  },
  offlineArtist: {
    fontSize: 11,
    marginTop: 1,
  },
  statsCard: {
    borderRadius: radii.card,
    borderWidth: hairline.divider,
    padding: spacing.lg,
    gap: 12,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsTitle: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  statsSub: {
    fontSize: 11,
    ...tabularNums,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
  },
  statVal: {
    fontSize: 21,
    fontWeight: '600',
    ...tabularNums,
  },
  statLbl: {
    fontSize: 10.5,
    marginTop: 2,
  },
  recentList: {
    marginTop: -2,
  },
});
