# Daftar Prompt Vibe Coding Y6MPocket (FCC + 9Router)

Copy-paste satu per satu ke terminal **FCC** di dalam GitHub Codespaces kamu. Pastikan `CLAUDE.md`, `PRD.md`, dan `docs/y6mpocket_prototype.html` sudah ada di dalam repo.

---

## Fase 0 — Fondasi Proyek
> Baca `CLAUDE.md` dan `PRD.md`. Setup struktur folder Y6MPocket (`src/components/glass`, `src/components/player`, `src/components/list`, `src/theme`, `src/store`, `src/data`, `src/services`, `src/db`). Buat file `src/theme/tokens.ts` berisi token warna **Obsidian (Dark)** dan **Frost (Light)** sesuai `CLAUDE.md`, serta `src/theme/motion.ts` berisi konfigurasi spring animation Reanimated. Jangan buat fitur audio dulu.

---

## Fase 1 — Cangkang Visual & Animasi Liquid Glass (Dummy Data)

### Prompt 1A: Komponen Inti Liquid Glass
> Baca `docs/y6mpocket_prototype.html` dan `CLAUDE.md`. Buat komponen reusable di `src/components/glass/`: `GlassSurface.tsx` (mendukung mode `smooth` dan `lite` sesuai aturan performa Android), `FloatingDock.tsx` (3 tab: Now, Library, Pocket + 1 tombol Search bulat terpisah dengan bottom fade mask), dan `GlassSegmentedControl.tsx` dengan animasi thumb geser menggunakan `react-native-reanimated`.

### Prompt 1B: Layar Now, Library, Pocket & Search Sheet
> Buat data dummy 8 lagu monokrom di `src/data/mockTracks.ts` (campuran `local` FLAC/MP3 dan `online` STREAM lengkap dengan lirik dummy). Implementasikan 3 tab utama (**Now**, **Library**, **Pocket**) dan **SearchSheet** sesuai `PRD.md` dan `docs/y6mpocket_prototype.html`. Ingat: daftar lagu (`FlatTrackRow.tsx`) tidak boleh menggunakan efek kaca.

### Prompt 1C: Morphing Mini-Player, Full Player & Pocket Mode
> Buat `MiniPlayer.tsx` yang mengambang di atas dock dan bisa di-swipe kiri/kanan untuk ganti lagu. Saat diketuk, tampilkan `FullPlayer.tsx` dengan animasi spring halus berisi: 3 tampilan via segmented pill (`Player`, `Lyrics` depth blur, `Up Next`), artwork dengan *Audio-Reactive Orb* sederhana, *Dynamic Scrubbing Bar*, ketuk 2x kiri/kanan artwork untuk -10s/+10s, dan overlay **Pocket Mode** (tahan gembok 1,2 detik untuk membuka).

---

## Fase 2 — Mesin Audio Offline & SQLite
> Sekarang kita masuk Fase 2 (persiapkan untuk Expo Development Build). Buat database lokal di `src/db/database.ts` menggunakan `expo-sqlite` untuk menyimpan daftar lagu lokal, playlist, favorit, riwayat putar, dan detik terakhir (*resume*). Buat `src/services/scannerService.ts` untuk scan folder musik lokal (`/Music`, `/Download`), serta `src/services/audioService.ts` untuk background playback + kontrol notifikasi/lockscreen. Hubungkan ke state player yang sudah ada tanpa merusak UI Fase 1.

---

## Fase 3 — Hybrid Online, Cache Offline & Auto-Fallback
> Masuk Fase 3. Buat `src/services/onlineService.ts` yang mendukung pemutaran URL audio langsung / radio stream HTTP/HLS/M3U8 (dan siap dihubungkan ke API musik legal gratis seperti Jamendo/Audius atau server pribadi Subsonic/Navidrome). Tambahkan fitur **Simpan Offline** dengan batas ukuran cache yang bisa diatur di tab Pocket, serta **Offline Auto-Fallback** otomatis saat koneksi terputus atau toggle *Offline-Only Mode* aktif.

---

## Fase 4 — Sistem Update 1x Pencet (L1 OTA + L2 APK) & CI/CD
> Masuk Fase 4. Buat `src/services/updateService.ts` yang menghubungkan tombol **"Cek & Terapkan Update"** di tab Pocket ke dua lapisan:
> 1. **Lapisan 1 (`expo-updates`):** cek update OTA, unduh, tampilkan progress, lalu restart aplikasi otomatis.
> 2. **Lapisan 2 (GitHub Releases API):** cek tag rilis terbaru di repo GitHub, tampilkan changelog, unduh file `.apk` terbaru, lalu buka installer Android.
>
> Selain itu, buatkan file `.github/workflows/build-apk.yml` untuk membangun APK Android otomatis dan mengunggahnya ke GitHub Releases setiap kali ada push git tag berawalan `v*`.