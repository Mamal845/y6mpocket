import type { WithSpringConfig } from 'react-native-reanimated';

/**
 * Y6MPocket spring physics presets — "Quiet Motion, Pure Glass".
 * Semua transisi interaktif wajib memakai spring (tanpa animasi linear kaku).
 */
export const springs = {
  /** Perpindahan tab & transisi elemen besar yang tenang. */
  gentle: {
    damping: 26,
    stiffness: 240,
    mass: 0.9,
    overshootClamping: false,
  },

  /** Geseran thumb segmented pill & toggle switch. */
  snappy: {
    damping: 22,
    stiffness: 340,
    mass: 0.8,
    overshootClamping: false,
  },

  /** Morphing Mini-Player <-> Full Player & modal/sheet overlay. */
  morph: {
    damping: 28,
    stiffness: 260,
    mass: 0.95,
    overshootClamping: false,
  },

  /** Press bounce tombol kaca bulat (Play/Pause, Search, Lock). */
  bounce: {
    damping: 15,
    stiffness: 380,
    mass: 0.7,
    overshootClamping: false,
  },

  /** Ekspansi & rilis Dynamic Scrubbing Bar. */
  scrub: {
    damping: 20,
    stiffness: 400,
    mass: 0.65,
    overshootClamping: false,
  },

  /** Napas / denyut halus Audio-Reactive Monochrome Orb. */
  orb: {
    damping: 18,
    stiffness: 120,
    mass: 1.1,
    overshootClamping: false,
  },
} as const satisfies Record<string, WithSpringConfig>;

export type SpringPreset = keyof typeof springs;

export const pressScale = {
  rest: 1,
  button: 0.92,
  pill: 0.96,
  card: 0.985,
} as const;

export const motionDurations = {
  pocketUnlockHoldMs: 1200,
  doubleTapSeekSeconds: 10,
  seekFeedbackFadeMs: 220,
} as const;
