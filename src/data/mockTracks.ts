export type TrackSource = 'local' | 'online';
export type TrackFormat = 'FLAC' | 'MP3' | 'STREAM';

export interface LyricLine {
  t: number;
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: number;
  format: TrackFormat;
  bitrate: string;
  source: TrackSource;
  uri?: string;
  cached?: boolean;
  sizeMb: number;
  ambient: string;
  favorite: boolean;
  artSeed: number;
  lyrics: LyricLine[];
}

export interface Playlist {
  id: string;
  name: string;
  desc: string;
  tracks: string[];
}

export const INITIAL_TRACKS: Track[] = [
  {
    id: 't1',
    title: 'Senja di Cisarua',
    artist: 'Raka Pradipta',
    duration: 204,
    format: 'FLAC',
    bitrate: 'FLAC · 24-bit',
    source: 'local',
    sizeMb: 28,
    ambient: 'rgba(148, 163, 184, 0.14)',
    favorite: true,
    artSeed: 1,
    lyrics: [
      { t: 0, text: 'Kabut turun perlahan di kaca jendela' },
      { t: 18, text: 'Lampu jalan mulai menyala satu per satu' },
      { t: 38, text: 'Langkah kita melambat mengikuti senja' },
      { t: 62, text: 'Tak perlu tergesa, malam masih panjang' },
      { t: 88, text: 'Hanya denting pelan menemani di saku' },
      { t: 118, text: 'Bayang pepohonan bergerak tanpa suara' },
      { t: 148, text: 'Simpan hening ini sebelum fajar tiba' },
      { t: 178, text: 'Senja di Cisarua, tenang dan sederhana' },
    ],
  },
  {
    id: 't2',
    title: 'Kaca & Hujan',
    artist: 'Nadia Kirana',
    duration: 186,
    format: 'MP3',
    bitrate: 'MP3 · 320 kbps',
    source: 'local',
    sizeMb: 8,
    ambient: 'rgba(161, 161, 170, 0.14)',
    favorite: true,
    artSeed: 2,
    lyrics: [
      { t: 0, text: 'Rintik menulis garis di permukaan kaca' },
      { t: 22, text: 'Dingin menyelinap di sela suara kota' },
      { t: 46, text: 'Setiap tetes seperti nada yang jatuh lembut' },
      { t: 74, text: 'Kita diam bersama tanpa banyak kata' },
      { t: 102, text: 'Pantulan cahaya pecah jadi abu-abu' },
      { t: 132, text: 'Hujan tak selalu meminta untuk reda' },
      { t: 160, text: 'Cukup didengar hingga hati kembali tenang' },
    ],
  },
  {
    id: 't3',
    title: 'Obsidian Echo',
    artist: 'Y6 Sound Lab',
    duration: 218,
    format: 'FLAC',
    bitrate: 'FLAC · 24-bit',
    source: 'local',
    sizeMb: 31,
    ambient: 'rgba(113, 113, 122, 0.14)',
    favorite: false,
    artSeed: 3,
    lyrics: [
      { t: 0, text: '[ Instrumental — Obsidian Pulse ]' },
      { t: 28, text: 'Ruang hitam yang jernih memantulkan bunyi' },
      { t: 58, text: 'Gema tipis berputar di batas pendengaran' },
      { t: 94, text: 'Tanpa warna berlebih, hanya bentuk dan waktu' },
      { t: 134, text: '[ Ambient Synth Drift ]' },
      { t: 170, text: 'Kembali ke titik sunyi yang sama' },
    ],
  },
  {
    id: 't4',
    title: 'Midnight Transit',
    artist: 'Koma',
    duration: 194,
    format: 'STREAM',
    bitrate: 'AAC · 256 kbps',
    source: 'online',
    cached: false,
    sizeMb: 11,
    ambient: 'rgba(156, 163, 175, 0.14)',
    favorite: false,
    artSeed: 4,
    lyrics: [
      { t: 0, text: 'Stasiun terakhir hampir sepi malam ini' },
      { t: 26, text: 'Rel baja berdengung di bawah kaki kita' },
      { t: 56, text: 'Kota berlalu seperti film hitam putih' },
      { t: 88, text: 'Earphone terpasang, dunia jadi jauh' },
      { t: 124, text: 'Tiba di rumah saat jam tepat tengah malam' },
      { t: 158, text: 'Perjalanan selesai, lagu tetap terputar' },
    ],
  },
  {
    id: 't5',
    title: 'Kopi Dingin 02:14',
    artist: 'Hening',
    duration: 172,
    format: 'MP3',
    bitrate: 'MP3 · 320 kbps',
    source: 'local',
    sizeMb: 7,
    ambient: 'rgba(168, 162, 158, 0.14)',
    favorite: true,
    artSeed: 5,
    lyrics: [
      { t: 0, text: 'Cangkir kedua sudah tak lagi hangat' },
      { t: 24, text: 'Layar redup menyala di sudut meja' },
      { t: 52, text: 'Satu baris kode, satu tarik napas' },
      { t: 84, text: 'Malam terlalu tenang untuk dilewatkan' },
      { t: 118, text: 'Detik berjalan pelan di pukul dua empat belas' },
      { t: 146, text: 'Simpan sisa kopi untuk nanti pagi' },
    ],
  },
  {
    id: 't6',
    title: 'Glass Horizon',
    artist: 'Mono Field',
    duration: 230,
    format: 'STREAM',
    bitrate: 'FLAC · Stream',
    source: 'online',
    cached: false,
    sizeMb: 24,
    ambient: 'rgba(148, 163, 184, 0.14)',
    favorite: false,
    artSeed: 6,
    lyrics: [
      { t: 0, text: 'Garis cakrawala tipis seperti kaca' },
      { t: 32, text: 'Cahaya pagi membiaskan suara jauh' },
      { t: 68, text: 'Kita melangkah di permukaan bening' },
      { t: 108, text: 'Tenang di luar, bergelombang di dalam' },
      { t: 148, text: 'Biar angin merapikan semua sisa bising' },
      { t: 190, text: 'Horizon kembali bersih tanpa warna' },
    ],
  },
  {
    id: 't7',
    title: 'Subtle Static',
    artist: 'Looma',
    duration: 164,
    format: 'STREAM',
    bitrate: 'AAC · 256 kbps',
    source: 'online',
    cached: false,
    sizeMb: 9,
    ambient: 'rgba(161, 161, 170, 0.14)',
    favorite: false,
    artSeed: 7,
    lyrics: [
      { t: 0, text: 'Desis tipis vinyl di awal malam' },
      { t: 28, text: 'Tak sempurna, namun terasa nyata' },
      { t: 62, text: 'Sinyal lemah tetap bisa menemukan arah' },
      { t: 98, text: 'Putar ulang kenangan dalam mono' },
      { t: 132, text: 'Sunyi kembali mengambil alih' },
    ],
  },
  {
    id: 't8',
    title: 'Ruang Sunyi',
    artist: 'Tepi Kota',
    duration: 210,
    format: 'FLAC',
    bitrate: 'FLAC · 16-bit',
    source: 'local',
    sizeMb: 22,
    ambient: 'rgba(120, 113, 108, 0.14)',
    favorite: false,
    artSeed: 8,
    lyrics: [
      { t: 0, text: 'Di balik pintu ini semua suara mereda' },
      { t: 30, text: 'Hanya napas dan detak waktu yang tersisa' },
      { t: 64, text: 'Tak ada layar yang memanggil nama' },
      { t: 102, text: 'Ruang sunyi jadi tempat pulang paling jujur' },
      { t: 144, text: 'Biarkan lagu mengalir pelan sampai habis' },
      { t: 180, text: 'Besok kita mulai lagi dengan tenang' },
    ],
  },
];

export const PLAYLISTS: Playlist[] = [
  {
    id: 'p1',
    name: 'Fokus Hening',
    desc: 'Instrumen & lo-fi tenang untuk kerja',
    tracks: ['t1', 't3', 't5', 't8'],
  },
  {
    id: 'p2',
    name: 'Perjalanan Malam',
    desc: 'Teman transit & hujan di kaca',
    tracks: ['t2', 't4', 't6', 't7'],
  },
  {
    id: 'p3',
    name: 'Offline Saku',
    desc: 'Koleksi lokal siap putar tanpa sinyal',
    tracks: ['t1', 't2', 't3', 't5', 't8'],
  },
];

export const SPARKLINE_POINTS = [34, 26, 30, 14, 20, 8, 18, 12, 22];

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}
