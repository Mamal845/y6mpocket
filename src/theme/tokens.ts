export type ThemeMode = 'obsidian' | 'frost';
export type AccentMode = 'mono' | 'ambient';
export type GlassPerfMode = 'smooth' | 'lite';

export interface ThemeTokens {
  mode: ThemeMode;
  isDark: boolean;

  // Base surfaces (flat, no glass)
  bg: string;
  bgStage: string;
  surfaceFlat: string;
  surfaceFlatHover: string;
  divider: string;

  // Liquid Glass (floating controls only — never list rows)
  glassFill: string;
  glassFillStrong: string;
  glassFillPill: string;
  glassFillLite: string;
  glassFillStrongLite: string;
  glassBorderHi: string;
  glassBorderLo: string;
  glassSheenStart: string;
  glassSheenEnd: string;
  glassShadowColor: string;
  glassShadowOpacity: number;
  glassBlurIntensity: number;
  glassBlurIntensityLite: number;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // High-contrast solid controls (Play/Pause, primary pill)
  solidBg: string;
  solidFg: string;

  // Soft Ambient Tint (optional, max 0.14 opacity)
  ambientColor: string;
  ambientMaxOpacity: number;

  // Orb / specular / bottom dock fade mask
  orbColor: string;
  orbRing: string;
  specColor: string;
  maskBottomStart: string;
  maskBottomMid: string;
  maskBottomEnd: string;
}

export const obsidianTokens: ThemeTokens = {
  mode: 'obsidian',
  isDark: true,

  bg: '#09090B',
  bgStage: '#050506',
  surfaceFlat: 'rgba(255, 255, 255, 0.03)',
  surfaceFlatHover: 'rgba(255, 255, 255, 0.06)',
  divider: 'rgba(255, 255, 255, 0.075)',

  glassFill: 'rgba(255, 255, 255, 0.09)',
  glassFillStrong: 'rgba(24, 24, 27, 0.78)',
  glassFillPill: 'rgba(255, 255, 255, 0.13)',
  glassFillLite: 'rgba(28, 28, 31, 0.84)',
  glassFillStrongLite: 'rgba(20, 20, 22, 0.94)',
  glassBorderHi: 'rgba(255, 255, 255, 0.28)',
  glassBorderLo: 'rgba(255, 255, 255, 0.05)',
  glassSheenStart: 'rgba(255, 255, 255, 0.16)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.0)',
  glassShadowColor: '#000000',
  glassShadowOpacity: 0.55,
  glassBlurIntensity: 48,
  glassBlurIntensityLite: 0,

  textPrimary: '#FAFAFA',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',

  solidBg: '#FAFAFA',
  solidFg: '#09090B',

  ambientColor: 'rgba(161, 161, 170, 0.14)',
  ambientMaxOpacity: 0.14,

  orbColor: 'rgba(250, 250, 250, 0.16)',
  orbRing: 'rgba(255, 255, 255, 0.14)',
  specColor: 'rgba(255, 255, 255, 0.22)',
  maskBottomStart: 'rgba(9, 9, 11, 0.96)',
  maskBottomMid: 'rgba(9, 9, 11, 0.6)',
  maskBottomEnd: 'rgba(9, 9, 11, 0.0)',
};

export const frostTokens: ThemeTokens = {
  mode: 'frost',
  isDark: false,

  bg: '#F4F4F5',
  bgStage: '#E4E4E7',
  surfaceFlat: 'rgba(24, 24, 27, 0.025)',
  surfaceFlatHover: 'rgba(24, 24, 27, 0.055)',
  divider: 'rgba(24, 24, 27, 0.08)',

  glassFill: 'rgba(255, 255, 255, 0.62)',
  glassFillStrong: 'rgba(244, 244, 245, 0.85)',
  glassFillPill: 'rgba(255, 255, 255, 0.84)',
  glassFillLite: 'rgba(250, 250, 252, 0.88)',
  glassFillStrongLite: 'rgba(244, 244, 245, 0.96)',
  glassBorderHi: 'rgba(255, 255, 255, 0.92)',
  glassBorderLo: 'rgba(24, 24, 27, 0.11)',
  glassSheenStart: 'rgba(255, 255, 255, 0.72)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.0)',
  glassShadowColor: '#18181B',
  glassShadowOpacity: 0.12,
  glassBlurIntensity: 42,
  glassBlurIntensityLite: 0,

  textPrimary: '#18181B',
  textSecondary: '#52525B',
  textMuted: '#71717A',

  solidBg: '#18181B',
  solidFg: '#FAFAFA',

  ambientColor: 'rgba(82, 82, 91, 0.14)',
  ambientMaxOpacity: 0.14,

  orbColor: 'rgba(24, 24, 27, 0.10)',
  orbRing: 'rgba(24, 24, 27, 0.10)',
  specColor: 'rgba(255, 255, 255, 0.72)',
  maskBottomStart: 'rgba(244, 244, 245, 0.96)',
  maskBottomMid: 'rgba(244, 244, 245, 0.62)',
  maskBottomEnd: 'rgba(244, 244, 245, 0.0)',
};

export const themes: Record<ThemeMode, ThemeTokens> = {
  obsidian: obsidianTokens,
  frost: frostTokens,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  dockOffset: 16,
  dockHeight: 62,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  card: 24,
  sheet: 32,
  pill: 9999,
} as const;

export const hairline = {
  specular: 1,
  divider: 1,
} as const;

export const tabularNums = {
  fontVariant: ['tabular-nums'] as ('tabular-nums')[],
};

export function resolveGlassSurface(tokens: ThemeTokens, perfMode: GlassPerfMode) {
  const isLite = perfMode === 'lite';
  return {
    fill: isLite ? tokens.glassFillLite : tokens.glassFill,
    fillStrong: isLite ? tokens.glassFillStrongLite : tokens.glassFillStrong,
    blurIntensity: isLite ? tokens.glassBlurIntensityLite : tokens.glassBlurIntensity,
    useBlur: !isLite,
  };
}
