import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as Haptics from 'expo-haptics';

import { INITIAL_TRACKS, PLAYLISTS, type Track } from '@/data/mockTracks';
import {
  themes,
  type AccentMode,
  type GlassPerfMode,
  type ThemeMode,
  type ThemeTokens,
} from '@/theme/tokens';
import {
  initDatabase,
  saveTracks,
  getTracks,
  toggleFavoriteDB,
  updateCachedDB,
  getPlaylistsDB,
  savePlaylist,
  addPlaybackHistory,
  saveResumeState,
  getResumeState,
} from '@/db/database';
import { scanLocalMusic } from '@/services/scannerService';
import {
  initAudioService,
  getAudioPlayer,
  playAudio,
  pauseAudio,
  seekAudio,
  setPlaybackStatusListener,
} from '@/services/audioService';

export type AppTab = 'now' | 'library' | 'pocket';
export type LibraryFilter = 'local' | 'online' | 'playlists' | 'favorites';
export type FullPlayerView = 'player' | 'lyrics' | 'queue';
export type UpdateLayer = 'L1' | 'L2';
export type UpdateStage = 'idle' | 'available' | 'downloading' | 'ready' | 'done';

export interface EqState {
  low: number;
  mid: number;
  high: number;
}

interface AppContextValue {
  // Theme & visuals
  themeMode: ThemeMode;
  tokens: ThemeTokens;
  accentMode: AccentMode;
  perfMode: GlassPerfMode;
  toggleTheme: () => void;
  toggleAccentMode: () => void;
  togglePerfMode: () => void;

  // Navigation & overlays
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  libFilter: LibraryFilter;
  setLibFilter: (filter: LibraryFilter) => void;
  selectedPlaylistId: string | null;
  setSelectedPlaylistId: (id: string | null) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  fullPlayerOpen: boolean;
  setFullPlayerOpen: (open: boolean) => void;
  fpView: FullPlayerView;
  setFpView: (view: FullPlayerView) => void;
  pocketLocked: boolean;
  setPocketLocked: (locked: boolean) => void;

  // Tracks & playback
  tracks: Track[];
  queue: string[];
  currentId: string;
  currentTrack: Track;
  isPlaying: boolean;
  currentTime: number;
  shuffle: boolean;
  repeat: boolean;
  isPlayable: (track: Track) => boolean;
  selectAndPlay: (id: string) => void;
  togglePlay: () => void;
  nextTrack: (autoFallback?: boolean) => void;
  prevTrack: () => void;
  seekTo: (sec: number) => void;
  seekBy: (deltaSec: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleFavorite: (id: string) => void;
  cacheTrackOffline: (id: string) => void;
  clearCache: () => void;
  moveQueueItem: (index: number, delta: -1 | 1) => void;
  removeQueueItem: (index: number) => void;
  cachedMb: number;

  // Connectivity
  networkOnline: boolean;
  offlineOnly: boolean;
  toggleNetworkOnline: () => void;
  toggleOfflineOnly: () => void;

  // EQ & sleep timer
  eq: EqState;
  setEqBand: (band: keyof EqState, db: number) => void;
  resetEq: () => void;
  sleepMinutes: number;
  sleepSecondsLeft: number;
  setSleepTimer: (minutes: number) => void;

  // Mock 2-layer Update Center
  appVersion: string;
  otaBuild: number;
  updateLayer: UpdateLayer;
  updateStage: UpdateStage;
  updateProgress: number;
  otaBannerVisible: boolean;
  setUpdateLayer: (layer: UpdateLayer) => void;
  runUpdateFlow: () => void;
  resetUpdateDemo: () => void;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeMode] = useState<ThemeMode>('obsidian');
  const [accentMode, setAccentMode] = useState<AccentMode>('mono');
  const [perfMode, setPerfMode] = useState<GlassPerfMode>('smooth');

  const [activeTab, setActiveTabState] = useState<AppTab>('now');
  const [libFilter, setLibFilterState] = useState<LibraryFilter>('local');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const [fpView, setFpView] = useState<FullPlayerView>('player');
  const [pocketLocked, setPocketLocked] = useState(false);

  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [queue, setQueue] = useState<string[]>(INITIAL_TRACKS.map((t) => t.id));
  const [currentId, setCurrentId] = useState<string>('t1');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(24);
  const [shuffle, setShuffle] = useState<boolean>(false);
  const [repeat, setRepeat] = useState<boolean>(false);

  const [networkOnline, setNetworkOnline] = useState<boolean>(true);
  const [offlineOnly, setOfflineOnly] = useState<boolean>(false);

  const [eq, setEq] = useState<EqState>({ low: 0, mid: 0, high: 0 });
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number>(0);

  const [appVersion, setAppVersion] = useState('v1.0.0');
  const [otaBuild, setOtaBuild] = useState(1);
  const [updateLayer, setUpdateLayerState] = useState<UpdateLayer>('L1');
  const [updateStage, setUpdateStage] = useState<UpdateStage>('idle');
  const [updateProgress, setUpdateProgress] = useState(0);
  const [otaBannerVisible, setOtaBannerVisible] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const updateTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function loadData() {
      await initDatabase();
      await initAudioService();

      // Load initial mock tracks if DB empty
      const stored = await getTracks();
      if (stored.length === 0) {
        await saveTracks(INITIAL_TRACKS);
        setTracks(INITIAL_TRACKS);
      } else {
        setTracks(stored);
      }

      // Initial scan
      try {
        const local = await scanLocalMusic();
        setTracks((prev) => [...prev, ...local]);
      } catch (e) {
        console.warn('Scanner failed:', e);
      }

      // Setup playback listener
      setPlaybackStatusListener(({ isPlaying: p, currentTime: t }) => {
        setIsPlaying(p);
        setCurrentTime(t);
      });
    }
    loadData();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2200);
  }, []);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentId) ?? tracks[0],
    [tracks, currentId]
  );

  const isPlayable = useCallback(
    (track: Track) => {
      if (track.source === 'local' || track.cached) return true;
      return networkOnline && !offlineOnly;
    },
    [networkOnline, offlineOnly]
  );

  const cachedMb = useMemo(
    () => tracks.filter((t) => t.source === 'online' && t.cached).reduce((s, t) => s + t.sizeMb, 0),
    [tracks]
  );

  const nextTrack = useCallback(
    (autoFallback = false) => {
      const len = queue.length;
      if (len === 0) return;
      let idx = queue.indexOf(currentId);
      for (let tries = 0; tries < len; tries++) {
        idx = shuffle ? Math.floor(Math.random() * len) : (idx + 1) % len;
        const candidate = tracks.find((t) => t.id === queue[idx]);
        if (candidate && isPlayable(candidate)) {
          setCurrentId(candidate.id);
          setCurrentTime(0);
          if (autoFallback) showToast(`Auto-Fallback → ${candidate.title}`);
          return;
        }
      }
      setIsPlaying(false);
      showToast('Tidak ada lagu offline tersisa');
    },
    [queue, currentId, shuffle, tracks, isPlayable, showToast]
  );

  const prevTrack = useCallback(() => {
    if (currentTime > 4) {
      setCurrentTime(0);
      return;
    }
    const len = queue.length;
    if (len === 0) return;
    const idx = (queue.indexOf(currentId) - 1 + len) % len;
    const prev = tracks.find((t) => t.id === queue[idx]);
    if (prev && isPlayable(prev)) {
      setCurrentId(prev.id);
      setCurrentTime(0);
    } else {
      setCurrentTime(0);
      showToast('Lagu sebelumnya tidak tersedia offline');
    }
  }, [currentTime, queue, currentId, tracks, isPlayable, showToast]);

  // Simulated playback timer (visual shell only — no real audio engine in Fase 1)
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentTrack.duration) {
          if (repeat) return 0;
          nextTrack(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack.duration, repeat, nextTrack]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepSecondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSleepSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsPlaying(false);
          setSleepMinutes(0);
          showToast('Sleep timer selesai — pemutaran dijeda');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sleepSecondsLeft, showToast]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (updateTimerRef.current) clearInterval(updateTimerRef.current);
    };
  }, []);

  const setActiveTab = useCallback((tab: AppTab) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTabState(tab);
  }, []);

  const setLibFilter = useCallback((filter: LibraryFilter) => {
    setLibFilterState(filter);
    setSelectedPlaylistId(null);
  }, []);

  const selectAndPlay = useCallback(
    (id: string) => {
      const t = tracks.find((item) => item.id === id);
      if (!t) return;
      if (!isPlayable(t)) {
        showToast('Offline — lagu online dilewati');
        return;
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentId(id);
      setCurrentTime(0);

      // Connect to native audio service if URI exists
      const uri = (t as any).uri;
      if (uri) {
        getAudioPlayer(uri);
        playAudio();
      }

      setIsPlaying(true);
      void addPlaybackHistory(id);
    },
    [tracks, isPlayable, showToast]
  );

  const togglePlay = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isPlaying && !isPlayable(currentTrack)) {
      nextTrack(true);
      setIsPlaying(true);
      return;
    }

    const uri = (currentTrack as any).uri;
    if (uri) {
      if (isPlaying) {
        pauseAudio();
      } else {
        playAudio();
      }
    }

    setIsPlaying((p) => !p);
  }, [isPlaying, isPlayable, currentTrack, nextTrack]);

  const seekTo = useCallback(
    (sec: number) => {
      const target = Math.max(0, Math.min(currentTrack.duration, sec));
      setCurrentTime(target);
      const uri = (currentTrack as any).uri;
      if (uri) {
        seekAudio(target);
      }
      void saveResumeState(currentId, target);
    },
    [currentTrack, currentId]
  );

  const seekBy = useCallback(
    (deltaSec: number) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentTime((prev) => {
        const target = Math.max(0, Math.min(currentTrack.duration, prev + deltaSec));
        const uri = (currentTrack as any).uri;
        if (uri) {
          seekAudio(target);
        }
        void saveResumeState(currentId, target);
        return target;
      });
    },
    [currentTrack, currentId]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const nextFav = !t.favorite;
          showToast(nextFav ? 'Ditambahkan ke Favorit' : 'Dihapus dari Favorit');
          void toggleFavoriteDB(id, nextFav);
          return { ...t, favorite: nextFav };
        })
      );
    },
    [showToast]
  );

  const cacheTrackOffline = useCallback(
    (id: string) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          showToast(`${t.title} disimpan offline (${t.sizeMb} MB)`);
          return { ...t, cached: true };
        })
      );
    },
    [showToast]
  );

  const clearCache = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTracks((prev) => prev.map((t) => (t.source === 'online' ? { ...t, cached: false } : t)));
    showToast('Cache lagu online dibersihkan');
  }, [showToast]);

  const moveQueueItem = useCallback((index: number, delta: -1 | 1) => {
    setQueue((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }, []);

  const removeQueueItem = useCallback(
    (index: number) => {
      setQueue((prev) => {
        if (prev.length <= 1) {
          showToast('Antrean minimal 1 lagu');
          return prev;
        }
        const copy = [...prev];
        copy.splice(index, 1);
        return copy;
      });
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setThemeMode((m) => (m === 'obsidian' ? 'frost' : 'obsidian'));
  }, []);

  const toggleAccentMode = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAccentMode((m) => (m === 'mono' ? 'ambient' : 'mono'));
  }, []);

  const togglePerfMode = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPerfMode((m) => (m === 'smooth' ? 'lite' : 'smooth'));
  }, []);

  const toggleNetworkOnline = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNetworkOnline((prev) => {
      const next = !prev;
      showToast(next ? 'Terhubung · Online Hybrid' : 'Koneksi terputus · Offline');
      return next;
    });
  }, [showToast]);

  const toggleOfflineOnly = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOfflineOnly((prev) => {
      const next = !prev;
      showToast(next ? 'Offline-Only Mode aktif' : 'Mode Hybrid aktif');
      return next;
    });
  }, [showToast]);

  const setEqBand = useCallback((band: keyof EqState, db: number) => {
    const clamped = Math.max(-12, Math.min(12, Math.round(db)));
    setEq((prev) => ({ ...prev, [band]: clamped }));
  }, []);

  const resetEq = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEq({ low: 0, mid: 0, high: 0 });
    showToast('Equalizer direset ke Flat');
  }, [showToast]);

  const setSleepTimer = useCallback(
    (minutes: number) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSleepMinutes(minutes);
      setSleepSecondsLeft(minutes * 60);
      showToast(minutes === 0 ? 'Sleep timer dimatikan' : `Sleep timer diset ${minutes} menit`);
    },
    [showToast]
  );

  const setUpdateLayer = useCallback((layer: UpdateLayer) => {
    setUpdateLayerState(layer);
    setUpdateStage('idle');
    setUpdateProgress(0);
    setOtaBannerVisible(layer === 'L1');
  }, []);

  const runUpdateFlow = useCallback(() => {
    if (updateStage === 'downloading') return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUpdateStage('downloading');
    setUpdateProgress(8);

    if (updateTimerRef.current) clearInterval(updateTimerRef.current);
    updateTimerRef.current = setInterval(() => {
      setUpdateProgress((prev) => {
        const next = Math.min(100, prev + (updateLayer === 'L1' ? 18 : 11));
        if (next >= 100) {
          if (updateTimerRef.current) {
            clearInterval(updateTimerRef.current);
            updateTimerRef.current = null;
          }
          setUpdateStage('done');
          setOtaBannerVisible(false);
          if (updateLayer === 'L1') {
            setAppVersion('v1.0.1');
            setOtaBuild((b) => b + 1);
            showToast('OTA v1.0.1 diterapkan (simulasi)');
          } else {
            setAppVersion('v1.2.0');
            showToast('APK v1.2.0 siap dipasang (simulasi)');
          }
        }
        return next;
      });
    }, 180);
  }, [updateStage, updateLayer, showToast]);

  const resetUpdateDemo = useCallback(() => {
    if (updateTimerRef.current) {
      clearInterval(updateTimerRef.current);
      updateTimerRef.current = null;
    }
    setAppVersion('v1.0.0');
    setOtaBuild(1);
    setUpdateStage('idle');
    setUpdateProgress(0);
    setOtaBannerVisible(false);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      themeMode,
      tokens: themes[themeMode],
      accentMode,
      perfMode,
      toggleTheme,
      toggleAccentMode,
      togglePerfMode,
      activeTab,
      setActiveTab,
      libFilter,
      setLibFilter,
      selectedPlaylistId,
      setSelectedPlaylistId,
      searchOpen,
      setSearchOpen,
      fullPlayerOpen,
      setFullPlayerOpen,
      fpView,
      setFpView,
      pocketLocked,
      setPocketLocked,
      tracks,
      queue,
      currentId,
      currentTrack,
      isPlaying,
      currentTime,
      shuffle,
      repeat,
      isPlayable,
      selectAndPlay,
      togglePlay,
      nextTrack,
      prevTrack,
      seekTo,
      seekBy,
      toggleShuffle: () => setShuffle((s) => !s),
      toggleRepeat: () => setRepeat((r) => !r),
      toggleFavorite,
      cacheTrackOffline,
      clearCache,
      moveQueueItem,
      removeQueueItem,
      cachedMb,
      networkOnline,
      offlineOnly,
      toggleNetworkOnline,
      toggleOfflineOnly,
      eq,
      setEqBand,
      resetEq,
      sleepMinutes,
      sleepSecondsLeft,
      setSleepTimer,
      appVersion,
      otaBuild,
      updateLayer,
      updateStage,
      updateProgress,
      otaBannerVisible,
      setUpdateLayer,
      runUpdateFlow,
      resetUpdateDemo,
      toastMessage,
      showToast,
    }),
    [
      themeMode,
      accentMode,
      perfMode,
      toggleTheme,
      toggleAccentMode,
      togglePerfMode,
      activeTab,
      setActiveTab,
      libFilter,
      setLibFilter,
      selectedPlaylistId,
      searchOpen,
      fullPlayerOpen,
      fpView,
      pocketLocked,
      tracks,
      queue,
      currentId,
      currentTrack,
      isPlaying,
      currentTime,
      shuffle,
      repeat,
      isPlayable,
      selectAndPlay,
      togglePlay,
      nextTrack,
      prevTrack,
      seekTo,
      seekBy,
      toggleFavorite,
      cacheTrackOffline,
      clearCache,
      moveQueueItem,
      removeQueueItem,
      cachedMb,
      networkOnline,
      offlineOnly,
      toggleNetworkOnline,
      toggleOfflineOnly,
      eq,
      setEqBand,
      resetEq,
      sleepMinutes,
      sleepSecondsLeft,
      setSleepTimer,
      appVersion,
      otaBuild,
      updateLayer,
      updateStage,
      updateProgress,
      otaBannerVisible,
      setUpdateLayer,
      runUpdateFlow,
      resetUpdateDemo,
      toastMessage,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppProvider');
  }
  return ctx;
}
