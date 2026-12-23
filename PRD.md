# Product Requirements Document (PRD) — Y6MPocket

- **Nama Produk:** Y6MPocket
- **Platform:** Android (React Native + Expo, TypeScript)
- **Target Biaya:** Rp 0 (Zero-Budget / Open-Source & Free Tier)
- **Workflow Development:** Vibe coding via **FCC + 9Router** + **GitHub Codespaces** + **Expo Go**
- **Referensi Visual:** `docs/y6mpocket_prototype.html`

---

## 1. Tujuan Produk
Membangun pemutar musik saku untuk Android yang menggabungkan:
1. Estetika **Monochrome Liquid Glass** yang tenang, tajam, dan penuh animasi *spring physics*.
2. Kemampuan **Hybrid Online & Offline** yang lancar tanpa server berbayar.
3. Kemudahan pengembangan dari mana saja (browser Codespaces) dan **update 1x pencet** langsung dari dalam aplikasi.

---

## 2. Struktur Layar & Navigasi
Navigasi utama berupa **Floating Glass Dock** (mengambang di bawah dengan jarak dari tepi layar + *bottom fade mask*) berisi **3 Tab** + **1 Tombol Search Kaca Bulat** terpisah:

### A. Tab `Now` (Beranda)
- Header status koneksi pill kaca (`Online · Hybrid` / `Offline` / `Offline Only`).
- Banner OTA tipis (muncul hanya jika ada update baru tersedia).
- **Quick Resume Hero Card** (kaca): Cover, judul, artis, lencana format (`FLAC`/`MP3`/`STREAM`), progress bar tipis, tombol Play/Pause.
- **Offline Ready:** Carousel horizontal lagu lokal & cache yang siap diputar tanpa sinyal.
- **Statistik Saku Hari Ini:** Ringkasan monokrom (menit dengar, jumlah offline, jumlah favorit) + sparkline minimal.
- **Terakhir Diputar:** Daftar baris datar (*flat rows*).

### B. Tab `Library` (Pustaka)
- **Glass Segmented Control** dengan thumb geser halus: `Local` · `Online` · `Playlists` · `Favorites`.
- Daftar lagu bersih (*no glass on rows*) dengan indikator format, tombol Favorit, dan tombol **"Simpan Offline"** untuk lagu online.
- Banner informasi halus saat pengguna berada di tab `Online` dalam kondisi terputus dari internet.

### C. Tab `Pocket` (Pengaturan & Update)
- **App Update Center (Hero Glass Card):** Menampilkan versi saat ini, nomor OTA build, changelog, progress bar unduhan, dan tombol **"Cek & Terapkan Update"** (mendukung Lapisan 1 OTA & Lapisan 2 APK).
- Toggle **Offline-Only Mode**.
- Pilihan tema: **Obsidian (Dark)** / **Frost (Light)**.
- Pilihan aksen: **Pure Mono** / **Soft Ambient Tint**.
- Pilihan performa: **Smooth Glass** / **Lite Glass (60fps)**.
- **Equalizer 3-Band** minimalis (Low, Mid, Air) + tombol Reset Flat.
- **Sleep Timer:** Off / 15m / 30m / 60m dengan hitungan mundur aktif.
- **Manajemen Cache:** Indikator kapasitas (mis. maks. 500 MB) + tombol Bersihkan Cache.

### D. Overlay `Full Player` (Morphing dari Mini-Player)
- Top drag handle, tombol Minimize, lencana bitrate/format, dan tombol **Pocket Mode (Lock Touch)**.
- **3 Mode Tampilan** via segmented pill bawah:
  1. **Player:** Artwork besar + *Audio-Reactive Monochrome Orb*, zona ketuk 2x kiri/kanan (-10s / +10s), *Dynamic Scrubbing Bar* (tipis → kapsul tebal saat digeser + tooltip waktu), tombol Shuffle / Prev / Play-Pause / Next / Repeat.
  2. **Lyrics:** Lirik sinkron (`.lrc`) dengan efek *depth blur* pada baris yang tidak aktif; ketuk baris untuk melompat ke detik tersebut.
  3. **Up Next:** Antrean lagu dengan kemampuan ubah urutan dan hapus dari antrean.
- **Pocket Mode Overlay:** Mengunci seluruh sentuhan layar; buka dengan tekan & tahan ikon gembok selama 1,2 detik (dengan cincin progres animasi).

### E. Overlay `Search Sheet`
- Lembar kaca melayang untuk pencarian instan berdasarkan judul, artis, atau format file.

---

## 3. Arsitektur Hybrid Online & Offline

### Mode Offline (Prioritas Utama)
- Auto-scan folder lokal Android (`/Music`, `/Download`).
- Format didukung: `MP3`, `FLAC`, `M4A`, `WAV`, `OGG`.
- Pembacaan metadata, durasi, *album art*, dan file lirik `.lrc` lokal.
- Penyimpanan state, playlist, favorit, dan riwayat di **SQLite** lokal.

### Mode Online (Gratis & Legal)
- Katalog musik terbuka/legal (mis. Jamendo / Audius / Internet Archive) atau URL Radio Stream (`HTTP`/`HLS`/`M3U8`).
- Opsi sumber pribadi (kompatibel Subsonic/Navidrome, WebDAV, atau *direct audio URL*).
- Fitur **Simpan Offline** (unduh ke cache lokal dengan batas kapasitas yang bisa diatur).
- **Offline Auto-Fallback:** Saat koneksi terputus, status pill berubah ke `Offline` dan antrean otomatis melewati lagu online yang belum ter-cache.

---

## 4. Sistem Update 1x Pencet (Gratis, 2 Lapisan)
| Lapisan | Teknologi | Kegunaan | Batas Free Tier |
| :--- | :--- | :--- | :--- |
| **L1 — OTA Cepat** | Expo Update (`eas update`) | Perubahan UI, warna, animasi, bugfix JS | 1.000 MAU, 100 GiB/bln |
| **L2 — Native APK** | GitHub Actions + GitHub Releases API | Perubahan plugin native Android / SDK | Unlimited repo publik, menit CI gratis |

---

## 5. Kriteria Selesai (Acceptance Criteria) per Fase
- **Fase 0:** Repo GitHub + Codespaces + `CLAUDE.md` + `PRD.md` + proyek Expo berjalan di Expo Go.
- **Fase 1:** Seluruh UI dari `docs/y6mpocket_prototype.html` terpasang di React Native dengan animasi mulus (*Smooth & Lite Glass* berfungsi) memakai data mock.
- **Fase 2:** Pemutar audio native jalan di background (layar kunci/notifikasi), scan musik lokal bekerja, data tersimpan di SQLite.
- **Fase 3:** Streaming online/URL pribadi, simpan offline ke cache, dan auto-fallback saat koneksi hilang bekerja.
- **Fase 4:** Tombol Update L1 (Expo Update) dan L2 (GitHub Releases APK) berfungsi + workflow GitHub Actions auto-build APK aktif.