# CLAUDE.md — Y6MPocket Engineering & Design Constitution

Kamu sedang membantu membangun **Y6MPocket**, aplikasi pemutar musik Android berkonsep **Monochrome Liquid Glass** (*"Quiet Motion, Pure Glass"*). Baca dan patuhi semua aturan di file ini sebelum menulis atau mengubah kode.

---

## 1. Identitas & Filosofi Desain
- **Nama Aplikasi:** Y6MPocket
- **Konsep Visual:** Liquid Glass minimalis ala iOS 26 — tenang, monokromatik, dan nyaris tanpa warna mencolok, namun terasa hidup lewat pantulan kaca, garis pinggir *specular* `1px`, dan animasi fisika (*spring physics*).
- **Aturan Kaca (STRICT):**
  - Efek *Liquid Glass* **HANYA** digunakan pada kontrol melayang: Floating Glass Dock, tombol aksi bulat (Search, Play/Pause, Lock), Mini-Player, segmented pill, dan modal/sheet overlay.
  - **JANGAN** gunakan efek kaca/blur pada baris daftar lagu (*flat list rows*). Daftar lagu harus bersih dengan pemisah tipis agar teks tajam, mudah dibaca, dan hemat baterai di Android.

## 2. Palet Warna Wajib (Achromatic First)
Gunakan token berikut secara konsisten. **DILARANG** menambah warna neon, biru/ungu default, atau gradasi warna-warni.

### Dark Mode (Default — Obsidian Glass)
- Background utama: `#09090B`
- Flat surface (hover/card non-kaca): `rgba(255, 255, 255, 0.03)`
- Glass fill: `rgba(255, 255, 255, 0.09)`
- Glass strong (overlay/sheet): `rgba(24, 24, 27, 0.78)`
- Specular border: `rgba(255, 255, 255, 0.28)` → `rgba(255, 255, 255, 0.05)`
- Divider: `rgba(255, 255, 255, 0.075)`
- Teks utama: `#FAFAFA`
- Teks sekunder: `#A1A1AA`
- Teks redup: `#71717A`
- Tombol solid kontras: bg `#FAFAFA`, fg `#09090B`

### Light Mode (Frost Paper)
- Background utama: `#F4F4F5`
- Glass fill: `rgba(255, 255, 255, 0.62)`
- Glass strong: `rgba(244, 244, 245, 0.85)`
- Teks utama: `#18181B`
- Teks sekunder: `#52525B`
- Tombol solid kontras: bg `#18181B`, fg `#FAFAFA`

### Mode Aksen (Opsional via Pengaturan)
- **Pure Mono (Default):** 100% hitam-putih-abu.
- **Soft Ambient Tint:** Pantulan warna super tipis (opasitas maks. `0.14`) dari *cover album* di balik kaca, tanpa mengubah warna tombol.

## 3. Standar Animasi & Performa Android
- **Library:** `react-native-reanimated` (worklet UI thread) + `react-native-gesture-handler` + `expo-haptics`.
- **Spring Physics:** Gunakan konfigurasi pegas halus (tanpa animasi linear kaku) untuk semua perpindahan tab, *morphing* mini-player ke full player, *press bounce*, dan geseran segmented pill.
- **Performa Kaca di Android:**
  - Gunakan kombinasi `expo-blur` (intensitas terukur), `expo-linear-gradient` transparan, dan border `1px` tipis.
  - Wajib dukung toggle **Smooth Glass vs. Lite Glass**: saat *Lite Glass* aktif, kurangi/matikan blur real-time dan ganti dengan latar semi-solid agar tetap 60fps di HP Android kelas menengah.
- **Micro-interactions Wajib:**
  - `Haptics.impactAsync` tipis saat menekan tombol Play/Pause, ganti tab, dan lompatan waktu *scrubbing*.
  - Gunakan `fontVariant: ['tabular-nums']` untuk semua angka durasi, jam, statistik, dan persentase update.

## 4. Tech Stack & Aturan Tanpa Modal (Rp 0)
- **Framework:** React Native + Expo (TypeScript strict mode).
- **Database Lokal:** `expo-sqlite` untuk riwayat putar, playlist, favorit, cache metadata, dan posisi detik terakhir (*resume*).
- **Audio Engine:**
  - Tahap UI/Visual (Expo Go): mock state player / audio preview ringan.
  - Tahap Native (Dev Build): audio engine background play + notifikasi/lockscreen controls + scanner file lokal (`/Music`, `/Download`).
- **DILARANG:** Menggunakan library berbayar, API streaming ilegal/berbayar, atau backend server berbayar. Semua fitur online harus memakai API terbuka/legal, radio stream HTTP/HLS/M3U8, atau server self-hosted pribadi (Subsonic/Navidrome/WebDAV/Direct URL).

## 5. Arsitektur Update 2 Lapisan (Wajib Didukung)
1. **Lapisan 1 (OTA Cepat):** `expo-updates` untuk perubahan UI, animasi, dan logika JS tanpa download APK.
2. **Lapisan 2 (Native APK):** Pengecekan tag terbaru via GitHub Releases API untuk mengunduh & memasang `.apk` baru yang dibangun otomatis oleh GitHub Actions.

## 6. Struktur Folder Proyek
```
y6mpocket/
├── app/                   # Screens & navigation (Expo Router / tab layout)
├── src/
│   ├── components/
│   │   ├── glass/         # GlassSurface, GlassPill, FloatingDock, SpecularButton
│   │   ├── player/        # MiniPlayer, FullPlayer, LiquidOrb, ScrubBar, LyricsView
│   │   └── list/          # FlatTrackRow (NO glass here)
│   ├── store/             # State management (player, library, settings, update)
│   ├── db/                # SQLite schema & queries
│   ├── services/          # audioService, scannerService, onlineService, updateService
│   ├── theme/             # tokens.ts (Obsidian & Frost), motion.ts (spring configs)
│   └── data/              # mockTracks.ts (dipakai di Fase 1)
├── docs/
│   └── y6mpocket_prototype.html  # Acuan visual & animasi utama
├── CLAUDE.md
└── PRD.md
```

## 7. Gaya Kerja Saat Merespons Prompt
- Kerjakan **satu fase atau satu fitur terfokus** dalam satu waktu agar hemat token (9Router + FCC).
- Selalu rujuk `docs/y6mpocket_prototype.html` sebagai acuan visual saat membangun komponen UI.
- Gunakan `npx expo install <paket>` saat menambah dependency agar versi selalu kompatibel.
- Jangan menghapus atau merusak fitur dari fase sebelumnya.
- Setelah selesai membuat kode, tuliskan ringkasan singkat file apa saja yang dibuat/diubah dan cara mengetesnya di Expo Go / Android.