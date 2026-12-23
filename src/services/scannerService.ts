import * as MediaLibrary from 'expo-media-library';
import { type Track } from '@/data/mockTracks';
import { saveTracks } from '@/db/database';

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

  // Get all audio assets on the device
  const assetsResult = await MediaLibrary.getAssetsAsync({
    mediaType: 'audio',
    first: 100, // retrieve up to 100 local songs
  });

  const localTracks: Track[] = assetsResult.assets.map((asset, index) => {
    // Calculate a mock file size based on duration if not present
    const sizeMb = Math.round((asset.duration * 0.04) * 10) / 10 || 4.2;
    const format = asset.filename.split('.').pop()?.toUpperCase() as any || 'MP3';

    return {
      id: `local_${asset.id}`,
      title: asset.filename.replace(/\.[^/.]+$/, ''), // remove extension for title
      artist: 'Artis Lokal', // default since MediaLibrary might not read id3 artist in basic assets
      duration: Math.round(asset.duration),
      format: ['FLAC', 'MP3', 'WAV', 'OGG', 'M4A'].includes(format) ? format : 'MP3',
      bitrate: `${format} · Auto`,
      source: 'local',
      uri: asset.uri,
      sizeMb,
      ambient: 'rgba(255, 255, 255, 0.05)',
      favorite: false,
      artSeed: Math.floor(Math.random() * 8) + 1,
      lyrics: [],
    } as any;
  });

  if (localTracks.length > 0) {
    await saveTracks(localTracks);
  }

  return localTracks;
}
