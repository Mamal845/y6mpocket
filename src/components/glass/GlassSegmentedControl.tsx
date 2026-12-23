import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { springs } from '@/theme/motion';
import { radii, type GlassPerfMode, type ThemeTokens } from '@/theme/tokens';
import { GlassSurface } from './GlassSurface';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export interface GlassSegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  tokens: ThemeTokens;
  perfMode: GlassPerfMode;
  style?: StyleProp<ViewStyle>;
}

const PADDING = 4;

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  tokens,
  perfMode,
  style,
}: GlassSegmentedControlProps<T>) {
  const [innerWidth, setInnerWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const segmentWidth = options.length > 0 ? innerWidth / options.length : 0;

  const translateX = useSharedValue(0);

  useEffect(() => {
    if (segmentWidth <= 0) return;
    translateX.value = withSpring(activeIndex * segmentWidth, springs.snappy);
  }, [activeIndex, segmentWidth, translateX]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width - PADDING * 2;
    setInnerWidth(Math.max(0, w));
    if (options.length > 0 && w > 0) {
      translateX.value = (w / options.length) * activeIndex;
    }
  };

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <GlassSurface
      tokens={tokens}
      perfMode={perfMode}
      borderRadius={radii.pill}
      style={style}
      contentStyle={styles.container}
    >
      <View style={styles.track} onLayout={handleLayout}>
        {segmentWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.thumb,
              {
                width: segmentWidth,
                backgroundColor: tokens.solidBg,
                shadowColor: tokens.glassShadowColor,
              },
              thumbStyle,
            ]}
          />
        )}

        {options.map((opt) => {
          const isActive = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => {
                if (opt.value === value) return;
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onChange(opt.value);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={styles.button}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color: isActive ? tokens.solidFg : tokens.textSecondary,
                  },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: PADDING,
  },
  track: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: radii.pill,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
