import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

let activePlayer: AudioPlayer | null = null;
let activeUri: string | null = null;
let onPlaybackStatusUpdateCallback: ((status: { isPlaying: boolean; currentTime: number; duration: number; didJustFinish: boolean }) => void) | null = null;

export async function initAudioService(): Promise<void> {
  await setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
  });
}

export function getAudioPlayer(uri: string): AudioPlayer {
  if (activePlayer && activeUri === uri) return activePlayer;
  activePlayer?.remove();
  activeUri = uri;
  activePlayer = createAudioPlayer(uri, { updateInterval: 500 });
  activePlayer.setActiveForLockScreen(true);
  activePlayer.addListener('playbackStatusUpdate', (status) => {
    onPlaybackStatusUpdateCallback?.({
      isPlaying: status.playing,
      currentTime: status.currentTime,
      duration: status.duration,
      didJustFinish: status.didJustFinish,
    });
  });
  return activePlayer;
}

export function updateAudioMetadata(metadata: { title: string; artist: string }): void {
  activePlayer?.updateLockScreenMetadata(metadata);
}

export function playAudio(): void {
  activePlayer?.play();
}

export function pauseAudio(): void {
  activePlayer?.pause();
}

export function seekAudio(sec: number): void {
  void activePlayer?.seekTo(sec);
}

export function setPlaybackStatusListener(
  callback: (status: { isPlaying: boolean; currentTime: number; duration: number; didJustFinish: boolean }) => void
): void {
  onPlaybackStatusUpdateCallback = callback;
}
