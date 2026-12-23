import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';

import type { LyricLine } from '@/data/mockTracks';
import { tabularNums, type ThemeTokens } from '@/theme/tokens';

export interface LyricsViewProps {
  lyrics: LyricLine[];
  currentTime: number;
  onSeek: (sec: number) => void;
  tokens: ThemeTokens;
}

/**
 * Lirik sinkron (.lrc) dengan ilusi depth blur pada baris tidak aktif.
 * Ketuk baris mana saja untuk melompat ke detik tersebut.
 */
export function LyricsView({ lyrics, currentTime, onSeek, tokens }: LyricsViewProps) {
  let activeIdx = 0;
  for (let i = 0; i < lyrics.length; i++) {
    if (currentTime >= lyrics[i].t) activeIdx = i;
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {lyrics.map((line, i) => {
        const diff = Math.abs(i - activeIdx);
        const isActive = i === activeIdx;
        const isNear = diff === 1;

        return (
          <Pressable
            key={`${line.t}-${i}`}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSeek(line.t);
            }}
            style={styles.lineWrap}
          >
            <Text
              style={[
                styles.lineText,
                {
                  color: isActive ? tokens.textPrimary : tokens.textSecondary,
                  opacity: isActive ? 1 : isNear ? 0.56 : 0.24,
                  fontWeight: isActive ? '700' : '500',
                  transform: [{ scale: isActive ? 1.02 : 0.97 }],
                  textShadowColor:
                    isActive || !tokens.isDark
                      ? 'transparent'
                      : 'rgba(250, 250, 250, 0.35)',
                  textShadowRadius: isActive ? 0 : isNear ? 3 : 8,
                },
              ]}
            >
              {line.text}
            </Text>
          </Pressable>
        );
      })}
      <Text style={[styles.hint, { color: tokens.textMuted }]}>
        Ketuk baris lirik untuk melompat waktu
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: 20,
    paddingBottom: 56,
    gap: 10,
  },
  lineWrap: {
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  lineText: {
    fontSize: 19,
    lineHeight: 28,
    letterSpacing: -0.2,
    transformOrigin: 'left center',
  },
  hint: {
    fontSize: 11,
    marginTop: 18,
    ...tabularNums,
  },
});
