import * as MediaLibrary from 'expo-media-library';
import { type Track } from '@/data/mockTracks';
import { saveTracks } from '@/db/database';

const PAGE_SIZE = 200;
const MAX_TRACKS = 2000;
const MAX_SCAN_ASSETS = 5000;
const MIN_DURATION_SECONDS = 15;

const SUPPORTED_FORMATS = new Set(['FLAC', 'MP3', 'WAV', 'OGG', 'M4A']);

const EXCLUDED_DIR_REGEX =
  /\/(whatsapp|whatsapp audio|whatsapp voice notes|voice notes|voicenotes|voice|voices|voice recorder|voicerecorder|sound_recorder|sound recorder|recordings|recording|call|calls|callrec|call recordings|ringtones|ringtone|notifications|notification|alarms|alarm|telegram audio|telegram\/telegram audio|telegram voice|telegram\/telegram voice|ptt)(\/|$)/i;

const EXCLUDED_FILENAME_REGEX = /^ptt-\d{8}-wa\d+/i;

function getDirectoryPath(uri: string): string {
  try {
    const decoded = decodeURIComponent(uri).replace(/\\/g, '/').toLowerCase();
    const lastSlash = decoded.lastIndexOf('/');
    return lastSlash >= 0 ? decoded.slice(0, lastSlash + 1) : '';
  } catch {
    const normalized = uri.replace(/\\/g, '/').toLowerCase();
    const lastSlash = normalized.lastIndexOf('/');
    return lastSlash >= 0 ? normalized.slice(0, lastSlash + 1) : '';
  }
}

function getPathPriority(uri: string): number {
  const dirPath = getDirectoryPath(uri);
  if (dirPath.includes('/music/')) return 0;
  if (dirPath.includes('/download/') || dirPath.includes('/downloads/')) return 1;
  return 2;
}

function isLikelyMusicAsset(asset: {
  duration: number;
  filename: string;
  uri: string;
}): boolean {
  if (!Number.isFinite(asset.duration) || asset.duration < MIN_DURATION_SECONDS) {
    return false;
  }

  if (EXCLUDED_FILENAME_REGEX.test(asset.filename)) {
    return false;
  }

  const dirPath = getDirectoryPath(asset.uri);
  if (dirPath && EXCLUDED_DIR_REGEX.test(dirPath)) {
    return false;
  }

  return true;
}

function parseFormat(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === filename.length - 1) return 'MP3';
  const ext = filename.slice(lastDot + 1).toUpperCase();
  return SUPPORTED_FORMATS.has(ext) ? ext : 'MP3';
}

function getTitleFromFilename(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot > 0 ? filename.slice(0, lastDot) : filename;
}

function getArtSeed(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return (hash % 8) + 1;
}

export async function requestMediaLibraryPermission(): Promise<boolean> {
  const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync();
  if (status === 'granted') return true;

  if (canAskAgain) {
    const { status: newStatus } = await MediaLibrary.requestPermissionsAsync();
    return newStatus === 'granted';
  }
  return false;
}

export async function scanLocalMusic(): Promise<Track[]> {
  const hasPermission = await requestMediaLibraryPermission();
  if (!hasPermission) {
    throw new Error('Permission to access media library was denied');
  }

  const trackMap = new Map<string, Track>();
  let after: string | undefined;
  let hasNextPage = true;
  let scannedCount = 0;

  while (hasNextPage && scannedCount < MAX_SCAN_ASSETS && trackMap.size < MAX_TRACKS) {
    const assetsResult = await MediaLibrary.getAssetsAsync({
      mediaType: 'audio',
      first: PAGE_SIZE,
      ...(after ? { after } : {}),
    });

    const assets = assetsResult.assets;
    if (assets.length === 0) break;
    scannedCount += assets.length;

    for (const asset of assets) {
      if (trackMap.size >= MAX_TRACKS) break;
      if (!isLikelyMusicAsset(asset)) continue;

      const id = `local_${asset.id}`;
      if (trackMap.has(id)) continue;

      const format = parseFormat(asset.filename);
      const duration = Math.round(asset.duration);
      const sizeMb = Math.round(asset.duration * 0.04 * 10) / 10 || 4.2;

      trackMap.set(id, {
        id,
        title: getTitleFromFilename(asset.filename),
        artist: 'Artis Lokal',
        duration,
        format,
        bitrate: `${format} · Auto`,
        source: 'local',
        uri: asset.uri,
        sizeMb,
        ambient: 'rgba(255, 255, 255, 0.05)',
        favorite: false,
        artSeed: getArtSeed(asset.id),
        lyrics: [],
      } as any);
    }

    hasNextPage = assetsResult.hasNextPage;
    if (!assetsResult.endCursor || assetsResult.endCursor === after) break;
    after = assetsResult.endCursor;
  }

  const localTracks = Array.from(trackMap.values()).sort((a, b) => {
    const priorityDiff = getPathPriority(a.uri ?? '') - getPathPriority(b.uri ?? '');
    if (priorityDiff !== 0) return priorityDiff;
    return a.title.localeCompare(b.title);
  });

  if (localTracks.length > 0) {
    await saveTracks(localTracks);
  }

  return localTracks;
}