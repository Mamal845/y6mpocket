import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import type { AppTab } from '@/store/useAppStore';
import { pressScale, springs } from '@/theme/motion';
import { radii, spacing, type GlassPerfMode, type ThemeTokens } from '@/theme/tokens';
import { GlassSurface } from './GlassSurface';

export interface FloatingDockProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenSearch: () => void;
  tokens: ThemeTokens;
  perfMode: GlassPerfMode;
}

const TABS: {
  id: AppTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'now', label: 'Now', icon: 'play-circle-outline', iconActive: 'play-circle' },
  { id: 'library', label: 'Library', icon: 'library-outline', iconActive: 'library' },
  { id: 'pocket', label: 'Pocket', icon: 'settings-outline', iconActive: 'settings' },
];

const DOCK_PAD = 6;

export function FloatingDock({
  activeTab,
  onSelectTab,
  onOpenSearch,
  tokens,
  perfMode,
}: FloatingDockProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, spacing.dockOffset);
  const [innerWidth, setInnerWidth] = useState(0);

  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );
  const tabWidth = innerWidth / TABS.length;
  const thumbX = useSharedValue(0);
  const searchScale = useSharedValue(1);

  useEffect(() => {
    if (tabWidth <= 0) return;
    thumbX.value = withSpring(activeIdx * tabWidth, springs.gentle);
  }, [activeIdx, tabWidth, thumbX]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width - DOCK_PAD * 2;
    setInnerWidth(Math.max(0, w));
    if (w > 0) {
      thumbX.value = (w / TABS.length) * activeIdx;
    }
  };

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const searchBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: searchScale.value }],
  }));

  return (
    <>
      {/* Soft bottom fade mask behind floating mini-player & dock */}
      <LinearGradient
        pointerEvents="none"
        colors={[tokens.maskBottomEnd, tokens.maskBottomMid, tokens.maskBottomStart]}
        locations={[0, 0.55, 1]}
        style={[styles.fadeMask, { height: 152 + bottomPad }]}
      />

      <View
        pointerEvents="box-none"
        style={[styles.row, { bottom: bottomPad }]}
      >
        <GlassSurface
          tokens={tokens}
          perfMode={perfMode}
          borderRadius={radii.pill}
          style={styles.dockFlex}
          contentStyle={styles.dockPad}
        >
          <View style={styles.tabTrack} onLayout={handleLayout}>
            {tabWidth > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.activePill,
                  {
                    width: tabWidth,
                    backgroundColor: tokens.solidBg,
                  },
                  thumbStyle,
                ]}
              />
            )}

            {TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => onSelectTab(tab.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={styles.tabButton}
                >
                  <Ionicons
                    name={active ? tab.iconActive : tab.icon}
                    size={17}
                    color={active ? tokens.solidFg : tokens.textSecondary}
                  />
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: active ? tokens.solidFg : tokens.textSecondary },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassSurface>

        <Animated.View style={searchBtnStyle}>
          <Pressable
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onOpenSearch();
            }}
            onPressIn={() => {
              searchScale.value = withSpring(pressScale.button, springs.bounce);
            }}
            onPressOut={() => {
              searchScale.value = withSpring(pressScale.rest, springs.bounce);
            }}
            accessibilityRole="button"
            accessibilityLabel="Search"
          >
            <GlassSurface
              tokens={tokens}
              perfMode={perfMode}
              borderRadius={radii.pill}
              contentStyle={styles.searchCircle}
            >
              <Ionicons name="search" size={20} color={tokens.textPrimary} />
            </GlassSurface>
          </Pressable>
        </Animated.View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fadeMask: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
  row: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 30,
  },
  dockFlex: {
    flex: 1,
  },
  dockPad: {
    padding: DOCK_PAD,
  },
  tabTrack: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  activePill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: radii.pill,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: radii.pill,
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  searchCircle: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
