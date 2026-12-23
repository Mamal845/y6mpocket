import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { formatTime } from '@/data/mockTracks';
import { springs } from '@/theme/motion';
import { tabularNums, type ThemeTokens } from '@/theme/tokens';

export interface ScrubBarProps {
  currentTime: number;
  duration: number;
  onSeek: (sec: number) => void;
  tokens: ThemeTokens;
}

/**
 * Dynamic Scrubbing Bar: tipis (4px) saat diam → kapsul tebal (14px) saat digeser
 * lengkap dengan tooltip waktu melayang & angka tabular-nums.
 */
export function ScrubBar({ currentTime, duration, onSeek, tokens }: ScrubBarProps) {
  const [barWidth, setBarWidth] = useState(0);
  const [scrubPreviewSec, setScrubPreviewSec] = useState(currentTime);

  const isDragging = useSharedValue(0);
  const dragRatio = useSharedValue(0);

  const ratio = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;

  const emitHaptic = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const commitSeek = (nextRatio: number) => {
    onSeek(nextRatio * duration);
  };

  const updatePreview = (nextRatio: number) => {
    setScrubPreviewSec(nextRatio * duration);
  };

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin((e) => {
          isDragging.value = withSpring(1, springs.scrub);
          if (barWidth > 0) {
            const r = Math.max(0, Math.min(1, e.x / barWidth));
            dragRatio.value = r;
            runOnJS(updatePreview)(r);
          }
          runOnJS(emitHaptic)();
        })
        .onUpdate((e) => {
          if (barWidth <= 0) return;
          const r = Math.max(0, Math.min(1, e.x / barWidth));
          dragRatio.value = r;
          runOnJS(updatePreview)(r);
        })
        .onEnd(() => {
          runOnJS(commitSeek)(dragRatio.value);
          runOnJS(emitHaptic)();
        })
        .onFinalize(() => {
          isDragging.value = withSpring(0, springs.scrub);
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [barWidth, duration, onSeek]
  );

  const trackStyle = useAnimatedStyle(() => ({
    height: 4 + isDragging.value * 10,
  }));

  const fillStyle = useAnimatedStyle(() => {
    const activeRatio = isDragging.value > 0.1 ? dragRatio.value : ratio;
    return {
      width: `${Math.max(0, Math.min(100, activeRatio * 100))}%`,
    };
  });

  const tooltipStyle = useAnimatedStyle(() => {
    const xPos = barWidth > 0 ? Math.max(24, Math.min(barWidth - 24, dragRatio.value * barWidth)) : 0;
    return {
      opacity: withTiming(isDragging.value > 0.1 ? 1 : 0, { duration: 120 }),
      transform: [
        { translateX: xPos - 24 },
        { scale: 0.85 + isDragging.value * 0.15 },
      ],
    };
  });

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={styles.wrap}>
      <GestureDetector gesture={panGesture}>
        <View style={styles.zone} onLayout={handleLayout}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.tooltip,
              { backgroundColor: tokens.solidBg },
              tooltipStyle,
            ]}
          >
            <Text style={[styles.tooltipText, { color: tokens.solidFg }]}>
              {formatTime(scrubPreviewSec)}
            </Text>
          </Animated.View>

          <Animated.View style={[styles.track, trackStyle]}>
            <Animated.View
              style={[
                styles.fill,
                { backgroundColor: tokens.textPrimary },
                fillStyle,
              ]}
            />
          </Animated.View>
        </View>
      </GestureDetector>

      <View style={styles.timeRow}>
        <Text style={[styles.timeText, { color: tokens.textSecondary }]}>
          {formatTime(currentTime)}
        </Text>
        <Text style={[styles.timeText, { color: tokens.textSecondary }]}>
          {formatTime(duration)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  zone: {
    height: 32,
    justifyContent: 'center',
    position: 'relative',
  },
  tooltip: {
    position: 'absolute',
    top: -26,
    width: 48,
    paddingVertical: 3,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltipText: {
    fontSize: 11,
    fontWeight: '600',
    ...tabularNums,
  },
  track: {
    width: '100%',
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(128, 128, 134, 0.25)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  timeText: {
    fontSize: 11,
    ...tabularNums,
  },
});
