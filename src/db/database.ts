import * as SQLite from 'expo-sqlite';
import { type Track, type Playlist, type TrackFormat, type TrackSource } from '@/data/mockTracks';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDB(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('y6mpocket.db');
  }
  return dbInstance;
}

export async function initDatabase(): Promise<void> {
  const db = await getDB();

  // Create tables
  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS tracks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      duration INTEGER NOT NULL,
      format TEXT NOT NULL,
      bitrate TEXT NOT NULL,
      source TEXT NOT NULL,
      uri TEXT,
      cached INTEGER DEFAULT 0,
      sizeMb REAL DEFAULT 0,
      ambient TEXT NOT NULL,
      favorite INTEGER DEFAULT 0,
      artSeed INTEGER DEFAULT 1,
      lyrics TEXT
    );

    CREATE TABLE IF NOT EXISTS playlists (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      desc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS playlist_tracks (
      playlist_id TEXT,
      track_id TEXT,
      PRIMARY KEY (playlist_id, track_id),
      FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
      FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS playback_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      track_id TEXT NOT NULL,
      played_at INTEGER NOT NULL,
      FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS resume_state (
      key TEXT PRIMARY KEY,
      track_id TEXT NOT NULL,
      position INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
}

function parseLyrics(raw: string | null): Track['lyrics'] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveTracks(tracks: Track[]): Promise<void> {
  if (tracks.length === 0) return;

  const db = await getDB();
  await db.withTransactionAsync(async () => {
    for (const track of tracks) {
      await db.runAsync(
        `INSERT INTO tracks
        (id, title, artist, duration, format, bitrate, source, uri, cached, sizeMb, ambient, favorite, artSeed, lyrics)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          artist = excluded.artist,
          duration = excluded.duration,
          format = excluded.format,
          bitrate = excluded.bitrate,
          source = excluded.source,
          uri = excluded.uri,
          cached = MAX(tracks.cached, excluded.cached),
          sizeMb = excluded.sizeMb,
          ambient = excluded.ambient,
          favorite = tracks.favorite,
          artSeed = excluded.artSeed,
          lyrics = CASE
            WHEN tracks.lyrics IS NOT NULL AND tracks.lyrics != '' AND tracks.lyrics != '[]'
            THEN tracks.lyrics
            ELSE excluded.lyrics
          END`,
        [
          track.id,
          track.title,
          track.artist,
          track.duration,
          track.format,
          track.bitrate,
          track.source,
          (track as any).uri || null,
          track.cached ? 1 : 0,
          track.sizeMb ?? 0,
          track.ambient,
          track.favorite ? 1 : 0,
          track.artSeed,
          JSON.stringify(track.lyrics || []),
        ]
      );
    }
  });
}

export async function getTracks(): Promise<Track[]> {
  const db = await getDB();
  const rows = await db.getAllAsync<{
    id: string;
    title: string;
    artist: string;
    duration: number;
    format: string;
    bitrate: string;
    source: string;
    uri: string | null;
    cached: number;
    sizeMb: number;
    ambient: string;
    favorite: number;
    artSeed: number;
    lyrics: string;
  }>('SELECT * FROM tracks');

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    artist: row.artist,
    duration: row.duration,
    format: row.format as TrackFormat,
    bitrate: row.bitrate,
    source: row.source as TrackSource,
    uri: row.uri || undefined,
    cached: row.cached === 1,
    sizeMb: row.sizeMb,
    ambient: row.ambient,
    favorite: row.favorite === 1,
    artSeed: row.artSeed,
    lyrics: parseLyrics(row.lyrics),
  })) as any[];
}

export async function toggleFavoriteDB(id: string, isFavorite: boolean): Promise<void> {
  const db = await getDB();
  await db.runAsync('UPDATE tracks SET favorite = ? WHERE id = ?', [isFavorite ? 1 : 0, id]);
}

export async function updateCachedDB(id: string, cached: boolean): Promise<void> {
  const db = await getDB();
  await db.runAsync('UPDATE tracks SET cached = ? WHERE id = ?', [cached ? 1 : 0, id]);
}

export async function savePlaylist(playlist: Playlist): Promise<void> {
  const db = await getDB();
  await db.runAsync('INSERT OR REPLACE INTO playlists (id, name, desc) VALUES (?, ?, ?)', [
    playlist.id,
    playlist.name,
    playlist.desc,
  ]);

  // Remove existing links
  await db.runAsync('DELETE FROM playlist_tracks WHERE playlist_id = ?', [playlist.id]);

  // Add new links
  for (const trackId of playlist.tracks) {
    await db.runAsync('INSERT OR REPLACE INTO playlist_tracks (playlist_id, track_id) VALUES (?, ?)', [
      playlist.id,
      trackId,
    ]);
  }
}

export async function getPlaylistsDB(): Promise<Playlist[]> {
  const db = await getDB();
  const playlists = await db.getAllAsync<{ id: string; name: string; desc: string }>(
    'SELECT * FROM playlists'
  );

  const result: Playlist[] = [];
  for (const p of playlists) {
    const tracks = await db.getAllAsync<{ track_id: string }>(
      'SELECT track_id FROM playlist_tracks WHERE playlist_id = ?',
      [p.id]
    );
    result.push({
      id: p.id,
      name: p.name,
      desc: p.desc,
      tracks: tracks.map((t) => t.track_id),
    });
  }
  return result;
}

export async function addPlaybackHistory(trackId: string): Promise<void> {
  const db = await getDB();
  await db.runAsync('INSERT INTO playback_history (track_id, played_at) VALUES (?, ?)', [
    trackId,
    Date.now(),
  ]);
}

export async function saveResumeState(trackId: string, position: number): Promise<void> {
  const db = await getDB();
  const safePosition = Number.isFinite(position) && position > 0 ? Math.floor(position) : 0;
  await db.runAsync(
    'INSERT OR REPLACE INTO resume_state (key, track_id, position, updated_at) VALUES (?, ?, ?, ?)',
    ['current', trackId, safePosition, Date.now()]
  );
}

export async function getResumeState(): Promise<{ trackId: string; position: number } | null> {
  const db = await getDB();
  const row = await db.getFirstAsync<{ track_id: string; position: number }>(
    "SELECT track_id, position FROM resume_state WHERE key = 'current'"
  );
  if (!row) return null;
  return { trackId: row.track_id, position: row.position };
}