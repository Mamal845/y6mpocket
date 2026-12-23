import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { GlassSurface } from '@/components/glass/GlassSurface';
import { MonoToggle } from '@/components/glass/MonoToggle';
import { formatTime } from '@/data/mockTracks';
import { useAppStore, type EqState } from '@/store/useAppStore';
import { hairline, radii, spacing, tabularNums } from '@/theme/tokens';

const SLEEP_OPTIONS = [0, 15, 30, 60] as const;
const MAX_CACHE_MB = 500;

export function PocketScreen() {
  const {
    tokens,
    themeMode,
    accentMode,
    perfMode,
    toggleTheme,
    toggleAccentMode,
    togglePerfMode,
    offlineOnly,
    toggleOfflineOnly,
    eq,
    setEqBand,
    resetEq,
    sleepMinutes,
    sleepSecondsLeft,
    setSleepTimer,
    cachedMb,
    clearCache,
    appVersion,
    otaBuild,
    updateLayer,
    updateStage,
    updateProgress,
    setUpdateLayer,
    runUpdateFlow,
    resetUpdateDemo,
  } = useAppStore();

  const cachePct = Math.max(2, Math.min(100, (cachedMb / MAX_CACHE_MB) * 100));

  const renderEqRow = (band: keyof EqState, label: string) => {
    const val = eq[band];
    const barPct = ((val + 12) / 24) * 100;
    return (
      <View key={band} style={styles.eqRow}>
        <Text style={[styles.eqLabel, { color: tokens.textSecondary }]}>{label}</Text>
        <Pressable
          onPress={() => setEqBand(band, val - 2)}
          style={[styles.eqStepBtn, { borderColor: tokens.divider }]}
          accessibilityLabel={`Kurangi ${label}`}
        >
          <Ionicons name="remove" size={14} color={tokens.textPrimary} />
        </Pressable>
        <View style={styles.eqTrack}>
          <View
            style={[
              styles.eqFill,
              {
                width: `${barPct}%`,
                backgroundColor: tokens.textPrimary,
              },
            ]}
          />
        </View>
        <Pressable
          onPress={() => setEqBand(band, val + 2)}
          style={[styles.eqStepBtn, { borderColor: tokens.divider }]}
          accessibilityLabel={`Tambah ${label}`}
        >
          <Ionicons name="add" size={14} color={tokens.textPrimary} />
        </Pressable>
        <Text style={[styles.eqValue, { color: tokens.textPrimary }]}>
          {val > 0 ? `+${val}` : val} dB
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.eyebrow, { color: tokens.textMuted }]}>
          PENGATURAN &amp; UPDATE
        </Text>
        <Text style={[styles.heading, { color: tokens.textPrimary }]}>Pocket</Text>
      </View>

      {/* Hero Glass Card: App Update Center */}
      <GlassSurface
        tokens={tokens}
        perfMode={perfMode}
        borderRadius={26}
        contentStyle={styles.updateCard}
      >
        <View style={styles.updateTop}>
          <View style={styles.updateTitleWrap}>
            <Text style={[styles.updateTitle, { color: tokens.textPrimary }]}>
              App Update Center
            </Text>
            <Text style={[styles.updateVersion, { color: tokens.textSecondary }]}>
              Versi saat ini: {appVersion} · OTA #{otaBuild}
            </Text>
          </View>
          <View style={styles.layerBadges}>
            <View style={[styles.layerChip, { borderColor: tokens.divider }]}>
              <Text style={[styles.layerChipText, { color: tokens.textSecondary }]}>
                L1: Expo Update
              </Text>
            </View>
            <View style={[styles.layerChip, { borderColor: tokens.divider }]}>
              <Text style={[styles.layerChipText, { color: tokens.textSecondary }]}>
                L2: GitHub APK
              </Text>
            </View>
          </View>
        </View>

        {/* Layer selector */}
        <View
          style={[
            styles.simBar,
            {
              borderColor: tokens.divider,
              backgroundColor: tokens.surfaceFlat,
            },
          ]}
        >
          <Pressable
            onPress={() => setUpdateLayer('L1')}
            style={[
              styles.simBtn,
              updateLayer === 'L1' && { backgroundColor: tokens.solidBg },
            ]}
          >
            <Text
              style={[
                styles.simBtnText,
                {
                  color:
                    updateLayer === 'L1' ? tokens.solidFg : tokens.textSecondary,
                },
              ]}
            >
              Simulasi L1 (OTA)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setUpdateLayer('L2')}
            style={[
              styles.simBtn,
              updateLayer === 'L2' && { backgroundColor: tokens.solidBg },
            ]}
          >
            <Text
              style={[
                styles.simBtnText,
                {
                  color:
                    updateLayer === 'L2' ? tokens.solidFg : tokens.textSecondary,
                },
              ]}
            >
              Simulasi L2 (APK v1.2.0)
            </Text>
          </Pressable>
        </View>

        {/* Changelog preview */}
        <View
          style={[
            styles.changelogBox,
            {
              borderColor: tokens.divider,
              backgroundColor: tokens.surfaceFlat,
            },
          ]}
        >
          <Text style={[styles.changelogTitle, { color: tokens.textPrimary }]}>
            {updateLayer === 'L1'
              ? 'Catatan Rilis v1.0.1 (OTA Cepat)'
              : 'Catatan Rilis v1.2.0 (Native APK)'}
          </Text>
          <Text style={[styles.changelogItem, { color: tokens.textSecondary }]}>
            {updateLayer === 'L1'
              ? '• Animasi specular lebih halus di 120Hz\n• Optimasi memori cache offline\n• Tanpa unduh ulang APK'
              : '• Update modul audio native Android\n• Pemindai folder /Music & /Download\n• Paket APK dari GitHub Releases'}
          </Text>
        </View>

        {/* Progress bar */}
        {(updateStage === 'downloading' || updateStage === 'done') && (
          <View style={styles.progressWrap}>
            <View style={styles.progressTop}>
              <Text style={[styles.progressStatus, { color: tokens.textSecondary }]}>
                {updateStage === 'done'
                  ? 'Selesai diterapkan'
                  : 'Mengunduh paket...'}
              </Text>
              <Text style={[styles.progressPct, { color: tokens.textPrimary }]}>
                {updateProgress}%
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${updateProgress}%`,
                    backgroundColor: tokens.textPrimary,
                  },
                ]}
              />
            </View>
          </View>
        )}

        <Pressable
          onPress={runUpdateFlow}
          style={[styles.updateBtn, { backgroundColor: tokens.solidBg }]}
        >
          <Ionicons name="refresh" size={15} color={tokens.solidFg} />
          <Text style={[styles.updateBtnText, { color: tokens.solidFg }]}>
            {updateStage === 'downloading'
              ? 'Memproses Update...'
              : 'Cek & Terapkan Update'}
          </Text>
        </Pressable>

        <Pressable onPress={resetUpdateDemo} style={styles.resetWrap}>
          <Text style={[styles.resetText, { color: tokens.textMuted }]}>
            Reset Demo Update
          </Text>
        </Pressable>
      </GlassSurface>

      {/* Visual & Mode Settings (flat surface card) */}
      <View
        style={[
          styles.groupCard,
          {
            borderColor: tokens.divider,
            backgroundColor: tokens.surfaceFlat,
          },
        ]}
      >
        <View style={[styles.settingRow, { borderBottomColor: tokens.divider }]}>
          <View style={styles.settingMeta}>
            <Text style={[styles.settingTitle, { color: tokens.textPrimary }]}>
              Offline-Only Mode
            </Text>
            <Text style={[styles.settingSub, { color: tokens.textSecondary }]}>
              Hanya putar file lokal &amp; cache
            </Text>
          </View>
          <MonoToggle
            value={offlineOnly}
            onToggle={toggleOfflineOnly}
            tokens={tokens}
            accessibilityLabel="Offline-Only Mode"
          />
        </View>

        <View style={[styles.settingRow, { borderBottomColor: tokens.divider }]}>
          <View style={styles.settingMeta}>
            <Text style={[styles.settingTitle, { color: tokens.textPrimary }]}>
              Tema Kaca
            </Text>
            <Text style={[styles.settingSub, { color: tokens.textSecondary }]}>
              {themeMode === 'obsidian' ? 'Obsidian (Dark)' : 'Frost (Light)'}
            </Text>
          </View>
          <Pressable
            onPress={toggleTheme}
            style={[styles.smallBtn, { borderColor: tokens.divider }]}
          >
            <Text style={[styles.smallBtnText, { color: tokens.textPrimary }]}>
              Ganti
            </Text>
          </Pressable>
        </View>

        <View style={[styles.settingRow, { borderBottomColor: tokens.divider }]}>
          <View style={styles.settingMeta}>
            <Text style={[styles.settingTitle, { color: tokens.textPrimary }]}>
              Mode Aksen
            </Text>
            <Text style={[styles.settingSub, { color: tokens.textSecondary }]}>
              {accentMode === 'mono' ? 'Pure Mono' : 'Soft Ambient Tint'}
            </Text>
          </View>
          <MonoToggle
            value={accentMode === 'ambient'}
            onToggle={toggleAccentMode}
            tokens={tokens}
            accessibilityLabel="Soft Ambient Tint"
          />
        </View>

        <View style={[styles.settingRow, styles.settingRowLast]}>
          <View style={styles.settingMeta}>
            <Text style={[styles.settingTitle, { color: tokens.textPrimary }]}>
              Performa Kaca
            </Text>
            <Text style={[styles.settingSub, { color: tokens.textSecondary }]}>
              {perfMode === 'smooth' ? 'Smooth Glass' : 'Lite Glass (60fps)'}
            </Text>
          </View>
          <MonoToggle
            value={perfMode === 'lite'}
            onToggle={togglePerfMode}
            tokens={tokens}
            accessibilityLabel="Lite Glass"
          />
        </View>
      </View>

      {/* Equalizer 3-Band */}
      <View
        style={[
          styles.sectionCard,
          {
            borderColor: tokens.divider,
            backgroundColor: tokens.surfaceFlat,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
            Equalizer 3-Band
          </Text>
          <Pressable onPress={resetEq}>
            <Text style={[styles.linkText, { color: tokens.textSecondary }]}>
              Reset Flat
            </Text>
          </Pressable>
        </View>
        <View style={styles.eqList}>
          {renderEqRow('low', 'Low')}
          {renderEqRow('mid', 'Mid')}
          {renderEqRow('high', 'Air')}
        </View>
      </View>

      {/* Sleep Timer */}
      <View
        style={[
          styles.sectionCard,
          {
            borderColor: tokens.divider,
            backgroundColor: tokens.surfaceFlat,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
            Sleep Timer
          </Text>
          <Text style={[styles.timerLabel, { color: tokens.textSecondary }]}>
            {sleepSecondsLeft > 0 ? formatTime(sleepSecondsLeft) : 'Off'}
          </Text>
        </View>
        <View style={styles.sleepGrid}>
          {SLEEP_OPTIONS.map((min) => {
            const active = sleepMinutes === min;
            return (
              <Pressable
                key={min}
                onPress={() => setSleepTimer(min)}
                style={[
                  styles.sleepPill,
                  {
                    backgroundColor: active ? tokens.solidBg : 'transparent',
                    borderColor: active ? 'transparent' : tokens.divider,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sleepPillText,
                    { color: active ? tokens.solidFg : tokens.textSecondary },
                  ]}
                >
                  {min === 0 ? 'Off' : `${min}m`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Cache Management */}
      <View
        style={[
          styles.sectionCard,
          {
            borderColor: tokens.divider,
            backgroundColor: tokens.surfaceFlat,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
            Manajemen Cache
          </Text>
          <Text style={[styles.timerLabel, { color: tokens.textSecondary }]}>
            {cachedMb} MB / {MAX_CACHE_MB} MB
          </Text>
        </View>
        <View style={styles.cacheTrack}>
          <View
            style={[
              styles.cacheFill,
              {
                width: `${cachePct}%`,
                backgroundColor: tokens.textPrimary,
              },
            ]}
          />
        </View>
        <Pressable onPress={clearCache} style={styles.clearCacheBtn}>
          <Text style={[styles.linkText, { color: tokens.textSecondary }]}>
            Bersihkan Cache Lagu Online
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  header: {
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
  updateCard: {
    padding: spacing.lg,
    gap: 12,
  },
  updateTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  updateTitleWrap: {
    flex: 1,
  },
  updateTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  updateVersion: {
    fontSize: 11,
    marginTop: 3,
    ...tabularNums,
  },
  layerBadges: {
    alignItems: 'flex-end',
    gap: 4,
  },
  layerChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: hairline.divider,
  },
  layerChipText: {
    fontSize: 9,
    fontWeight: '600',
  },
  simBar: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    borderRadius: radii.pill,
    borderWidth: hairline.divider,
  },
  simBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  simBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  changelogBox: {
    borderRadius: radii.lg,
    borderWidth: hairline.divider,
    padding: 12,
    gap: 5,
  },
  changelogTitle: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  changelogItem: {
    fontSize: 11,
    lineHeight: 17,
  },
  progressWrap: {
    gap: 6,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStatus: {
    fontSize: 11,
  },
  progressPct: {
    fontSize: 11,
    fontWeight: '600',
    ...tabularNums,
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(128, 128, 134, 0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  updateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: radii.pill,
  },
  updateBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  resetWrap: {
    alignSelf: 'flex-end',
  },
  resetText: {
    fontSize: 10.5,
  },
  groupCard: {
    borderRadius: radii.card,
    borderWidth: hairline.divider,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderBottomWidth: hairline.divider,
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingMeta: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  settingSub: {
    fontSize: 11,
    marginTop: 2,
  },
  smallBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: hairline.divider,
  },
  smallBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: radii.card,
    borderWidth: hairline.divider,
    padding: spacing.lg,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  linkText: {
    fontSize: 11,
    fontWeight: '500',
  },
  timerLabel: {
    fontSize: 11.5,
    ...tabularNums,
  },
  eqList: {
    gap: 10,
  },
  eqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eqLabel: {
    width: 30,
    fontSize: 11.5,
    fontWeight: '500',
  },
  eqStepBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: hairline.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eqTrack: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(128, 128, 134, 0.28)',
    overflow: 'hidden',
  },
  eqFill: {
    height: '100%',
    borderRadius: 999,
  },
  eqValue: {
    width: 44,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '600',
    ...tabularNums,
  },
  sleepGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  sleepPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: hairline.divider,
    alignItems: 'center',
  },
  sleepPillText: {
    fontSize: 11.5,
    fontWeight: '600',
    ...tabularNums,
  },
  cacheTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(128, 128, 134, 0.22)',
    overflow: 'hidden',
  },
  cacheFill: {
    height: '100%',
    borderRadius: 999,
  },
  clearCacheBtn: {
    alignSelf: 'flex-start',
    paddingTop: 2,
  },
});
