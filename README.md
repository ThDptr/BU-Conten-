# Build the City — Bandar Lampung Chapter | Divisi Konten

Repo kerja **Divisi Konten Build the City — Bandar Lampung Chapter** untuk memproduksi video pendek vertikal edukatif (9:16, `1080×1920`, `30 fps`) bergaya **karakter kartun 2D datar di dunia 3D kartun berwarna cerah** menggunakan **Three.js + Remotion + Python** — **100% gratis**, tanpa AI video generator berbayar.

> **Catatan Repo Skill Asli:** Repo ini dibangun di atas skill open-source [`mromidev/claude-animated-shorts`](https://github.com/mromidev/claude-animated-shorts) (lisensi MIT, commit `e3b817b`). Seluruh file asli—termasuk **[README asli skill](skills/claude-animated-shorts/README.md)**, `LICENSE`, `SKILL.md`, `references/`, dan `templates/`—disimpan **utuh tanpa diubah** di folder [`skills/claude-animated-shorts/`](skills/claude-animated-shorts/).

---

## Preview Episode 1

| Hook (`JAWA ↔ SUMATRA`) | Tugu Adipura & Siger (`1983`) | Hujan & Bebek Karet |
| :---: | :---: | :---: |
| <img src="docs/preview/ep1_hook.jpg" width="220" alt="Hook Episode 1" /> | <img src="docs/preview/ep1_tugu.jpg" width="220" alt="Tugu Adipura 1983" /> | <img src="docs/preview/ep1_rain.jpg" width="220" alt="Hujan dan bebek karet" /> |

| Komentar Media Sosial | Analogi Papan Gim (Golden Hour) | Plang Build the City |
| :---: | :---: | :---: |
| <img src="docs/preview/ep1_phone.jpg" width="220" alt="Layar komentar ponsel" /> | <img src="docs/preview/ep1_board.jpg" width="220" alt="Kursi belakang papan gim" /> | <img src="docs/preview/ep1_sign.jpg" width="220" alt="Plang Build the City" /> |

---

## Alur Kerja Produksi (Flow Tim — 100% Gratis)

```text
1. Ide Konten + Template Prompt  ──►  Gemini (buat SCRIPT.md, arahan suara, storyboard, draf story.ts)
2. Teks Naskah + Arahan Gaya     ──►  Google AI Studio (generate audio narasi .wav gratis)
3. Taruh file .wav               ──►  episodes/<nomor>/voice/   (contoh: episodes/2/voice/)
4. Prep Audio & Timestamp Kata   ──►  python scripts/make_words.py 2  (hasil: voice.wav 48kHz + words.json)
5. Bangun Scene 3D & Musik/SFX   ──►  Minta AI kamu baca AGENTS.md → buat kode studio/ & make_mix.py
6. Test Stills → Render → Mux    ──►  stills.mjs → remotion render → ffmpeg mux → short_qa.py
7. Upload Final & Push Kode      ──►  MP4 ke Google Drive tim | Kode/naskah/words.json ke GitHub
```

### Langkah Detail untuk Anggota Komunitas

#### 1. Susun Naskah di Gemini (Gratis)
1. Buka [Gemini](https://gemini.google.com) (atau AI chat pilihanmu).
2. Buka file **[`docs/PROMPT_TEMPLATE.md`](docs/PROMPT_TEMPLATE.md)**, salin seluruh template prompt.
3. Ganti bagian `[TOPIK]` dengan ide konten kamu, lalu kirim ke Gemini.
4. Simpan hasilnya sebagai `episodes/2/SCRIPT.md` (ganti `2` sesuai nomor episode). Hasilnya sudah berisi:
   - Fakta sumber yang bisa diverifikasi
   - Naskah bersih (150–190 kata untuk Bahasa Indonesia, ±55–70 detik) + teks polos siap TTS
   - Arahan gaya suara untuk Google AI Studio
   - Tabel storyboard shot-by-shot (12–16 shot) & draf `story.ts`

#### 2. Generate Audio Narasi di Google AI Studio (Gratis)
1. Buka [Google AI Studio](https://aistudio.google.com) (fitur *Speech / Audio Generation*).
2. Tempel **teks naskah bersih** + **arahan gaya suara** (*cute*, ramah, tegas, perubahan intonasi per paragraf) dari hasil Gemini.
3. Dengarkan hasilnya. Jika jeda dan intonasinya sudah pas, unduh file **`.wav`**.

#### 3. Masukkan File `.wav` ke Folder Episode
1. Simpan file `.wav` hasil unduhan ke folder episode yang sedang dikerjakan:
   - Episode 2 → **`episodes/2/voice/`** *(contoh: `episodes/2/voice/raw_google_studio.wav` atau nama apa pun berakhiran `.wav`)*
   - Episode 3 → **`episodes/3/voice/`**
   - Episode baru lainnya → salin folder `episodes/_template/` lalu beri nama nomor berikutnya (`4`, `5`, dst.).

#### 4. Konversi ke 48 kHz & Buat `words.json`
Dari folder root repo ini, jalankan satu perintah:
```powershell
python scripts/make_words.py 2
```
Skrip ini otomatis:
- Mencari file `.wav` di `episodes/2/voice/`
- Mengonversi ke **`voice.wav` (48.000 Hz, mono)** menggunakan `ffmpeg` (syarat wajib mixer audio)
- Menjalankan `faster-whisper` (lokal & offline, tanpa API key) untuk menghasilkan **`words.json`** berisi timestamp per kata

> Jika ada kata lokal/istilah khusus yang salah eja di `words.json` (mis. `Tanjungkarang`, `Telukbetung`, `Build the City`), perbaiki teksnya langsung tanpa mengubah angka `"s"` dan `"e"`-nya.

#### 5. Bangun Scene 3D, Karakter 2D, dan Musik/SFX dengan Bantuan AI
Di editor/AI masing-masing anggota (**Antigravity, Claude Code, Gemini CLI, Cursor, Cline, dll.**), cukup kirim prompt seperti ini:
> *"Baca `AGENTS.md`, `skills/claude-animated-shorts/SKILL.md`, `episodes/2/SCRIPT.md`, dan `episodes/2/voice/words.json`. Buatkan composition `Episode2` di `studio/src/videos/episode2/` (daftarkan di `studio/src/Root.tsx`) dan generator musik+SFX di `episodes/2/audio/make_mix.py` mengikuti gaya visual Episode 1."*

AI akan otomatis mengikuti seluruh standar visual (`twoTone()`, `cardShade()`, tinta hitam `InkPass`, `NOINK`, papan teks *unlit*, DOF di ~1/3 shot, dan *ducking* musik otomatis).

#### 6. Uji Visual (`stills`), Render Video, Gabung Audio, & QA
```powershell
# 1) Buat mix audio (musik + SFX + voice -> -15 LUFS)
python episodes/2/audio/make_mix.py

# 2) Cek still beberapa frame kunci dulu sebelum render penuh
cd studio
node scripts/stills.mjs out/episode2/s_ 60,300,700,1200,1800 0.5 --comp Episode2

# 3) Render video penuh (1080x1920, 30 fps)
npx remotion render src/index.ts Episode2 out/episode2/video.mp4 --codec h264 --crf 18 --gl=angle --concurrency=4

# 4) Gabung video + mix.wav (wajib -map 0:v:0 -map 1:a:0 agar tidak pakai track audio senyap bawaan Remotion!)
ffmpeg -y -i out/episode2/video.mp4 -i "../episodes/2/audio/mix.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart "../episodes/2/Episode2_Final.mp4"

# 5) Jalankan QA frame-by-frame
python "../skills/claude-animated-shorts/templates/scripts/short_qa.py" "../episodes/2/Episode2_Final.mp4" out/episode2/qa out/episode2/shots.json
```
*(Untuk render **2K vertical `1440×2560`**, tambahkan `--scale 1.3333` pada perintah `remotion render`.)*

#### 7. Push ke GitHub (Tanpa File Berat)
- File besar seperti `*.mp4`, `mix.wav`, `raw_*.wav`, `studio/node_modules/`, dan `studio/out/` sudah otomatis diabaikan oleh `.gitignore`.
- Upload video `.mp4` final ke **Google Drive / GitHub Release** tim.
- Push naskah, kode visual, skrip audio, dan `words.json`:
```powershell
git pull origin main
git add episodes/2 studio/src/videos/episode2 studio/src/Root.tsx
git commit -m "feat(ep2): tambah naskah, visual, dan audio Episode 2"
git push origin main
```

---

## Struktur Folder

```text
BU-Conten-/
├── README.md                          # Halaman depan ini (panduan tim)
├── AGENTS.md                          # Panduan khusus untuk AI assistant anggota tim
├── .gitignore                         # Mengabaikan file berat (MP4, mix.wav, node_modules, out)
│
├── docs/
│   ├── PROMPT_TEMPLATE.md             # Template prompt siap copy-paste ke Gemini
│   ├── SETUP_GUIDE.md                 # Instalasi awal PC baru (Node, Python, FFmpeg, dll.)
│   ├── QA_CHECKLIST.md                # Checklist review sebelum publish
│   └── preview/                       # Gambar preview Episode 1 untuk README
│
├── skills/
│   └── claude-animated-shorts/        # Skill & referensi asli (README.md asli UTUH!)
│       ├── README.md                  # Dokumentasi asli mromidev/claude-animated-shorts
│       ├── SKILL.md                   # Aturan pipeline, warna, tinta, kamera, dan gotcha
│       ├── references/                # Style bible, 7 laporan terukur, 38 frame, 20 contact sheet
│       └── templates/                 # Source template original (bridge + audio + QA scripts)
│
├── episodes/
│   ├── _template/                     # Kerangka kosong untuk membuat episode baru
│   ├── 1/                             # Episode 1 — Build the City: Bandar Lampung Chapter
│   │   ├── README.md
│   │   ├── SCRIPT.md
│   │   ├── voice/                     # voice.wav (48kHz), words.json, make_words.py
│   │   └── audio/                     # dsp.py, instruments.py, sfx_gen.py, make_mix.py
│   ├── 2/                             # Siap diisi tim! Taruh .wav Google AI Studio di episodes/2/voice/
│   └── 3/                             # Siap diisi tim!
│
├── scripts/
│   └── make_words.py                  # Skrip reusable: konversi 48kHz + generate words.json
│
└── studio/                            # Project Remotion + Three.js (bersama untuk semua episode)
    ├── package.json
    ├── scripts/stills.mjs             # Render test stills (support --comp Episode2)
    └── src/
        ├── index.ts
        ├── Root.tsx                   # Registrasi semua Composition episode
        └── videos/
            └── episode1/              # Kode 3D & karakter 2D Episode 1
```

---

## Status Episode

| Episode | Judul | Status | Durasi | File Utama |
| :---: | :--- | :---: | :---: | :--- |
| **1** | Build the City — Bandar Lampung Chapter | Selesai (QA lulus) | `73,67 dtk` (`2.210` f) | [`episodes/1/`](episodes/1/) · [`studio/src/videos/episode1/`](studio/src/videos/episode1/) |
| **2** | *(Belum ditentukan — siap diisi tim)* | Menunggu `.wav` | — | Taruh audio di [`episodes/2/voice/`](episodes/2/voice/) |
| **3** | *(Belum ditentukan — siap diisi tim)* | Menunggu `.wav` | — | Taruh audio di [`episodes/3/voice/`](episodes/3/voice/) |

---

## Setup Pertama Kali untuk Anggota Baru

Lihat panduan instalasi lengkap di **[`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md)** dan daftar cek kualitas sebelum tayang di **[`docs/QA_CHECKLIST.md`](docs/QA_CHECKLIST.md)**.

Ringkasan kebutuhan (semuanya **gratis**):
- **Node.js** >= 20 & npm
- **Python** >= 3.10 + `pip install numpy scipy pillow faster-whisper`
- **FFmpeg** (`winget install Gyan.FFmpeg` di Windows)
- **Google Chrome** (dipakai Remotion untuk render WebGL/ANGLE)

---

## Lisensi & Atribusi

- Pipeline skill, referensi gaya, dan modul shader/DSP berasal dari **[`mromidev/claude-animated-shorts`](https://github.com/mromidev/claude-animated-shorts)** (commit `e3b817b`, lisensi MIT). Lihat **[`skills/claude-animated-shorts/README.md`](skills/claude-animated-shorts/README.md)** dan **[`skills/claude-animated-shorts/LICENSE`](skills/claude-animated-shorts/LICENSE)**.
- Cerita, naskah, karakter 2D, adegan 3D kota Bandar Lampung, dan soundtrack Episode 1 adalah karya original **Divisi Konten Build the City — Bandar Lampung Chapter**.
- Gambar referensi di `skills/claude-animated-shorts/references/` hanya untuk studi gaya visual internal.
