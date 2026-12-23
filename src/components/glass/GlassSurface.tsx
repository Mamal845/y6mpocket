import React from 'react';
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

import {
  hairline,
  radii,
  resolveGlassSurface,
  type GlassPerfMode,
  type ThemeTokens,
} from '@/theme/tokens';

export type GlassVariant = 'default' | 'strong' | 'pill';

export interface GlassSurfaceProps {
  tokens: ThemeTokens;
  perfMode: GlassPerfMode;
  variant?: GlassVariant;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/**
 * Komponen inti Liquid Glass — hanya untuk kontrol melayang.
 * DILARANG dipakai pada baris daftar lagu (FlatTrackRow).
 */
export function GlassSurface({
  tokens,
  perfMode,
  variant = 'default',
  borderRadius = radii.card,
  style,
  contentStyle,
  children,
}: GlassSurfaceProps) {
  const surface = resolveGlassSurface(tokens, perfMode);
  const fillColor =
    variant === 'strong'
      ? surface.fillStrong
      : variant === 'pill'
        ? perfMode === 'lite'
          ? surface.fill
          : tokens.glassFillPill
        : surface.fill;

  const isLite = perfMode === 'lite';
  const blurTint = tokens.isDark ? 'dark' : 'light';
  const blurIntensity = variant === 'strong' ? Math.min(80, surface.blurIntensity + 14) : surface.blurIntensity;

  return (
    <View
      style={[
        styles.shadowShell,
        {
          borderRadius,
          shadowColor: tokens.glassShadowColor,
          shadowOpacity: isLite ? tokens.glassShadowOpacity * 0.5 : tokens.glassShadowOpacity,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.clip,
          {
            borderRadius,
            backgroundColor: fillColor,
            borderColor: tokens.glassBorderHi,
            borderBottomColor: tokens.glassBorderLo,
            borderRightColor: tokens.glassBorderLo,
          },
        ]}
      >
        {surface.useBlur && (
          <BlurView
            intensity={blurIntensity}
            tint={blurTint}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
            style={StyleSheet.absoluteFill}
          />
        )}

        {/* Specular top inner sheen */}
        <LinearGradient
          colors={[tokens.glassSheenStart, tokens.glassSheenEnd]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.5, y: 0.65 }}
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { opacity: isLite ? 0.3 : 0.72 }]}
        />

        <View style={contentStyle}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowShell: {
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 24,
    elevation: Platform.OS === 'android' ? 8 : 0,
  },
  clip: {
    overflow: 'hidden',
    borderWidth: hairline.specular,
  },
});
