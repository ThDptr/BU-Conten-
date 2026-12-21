# AGENTS.md — Panduan untuk AI Assistant Divisi Konten

File ini ditujukan bagi AI coding assistant apa pun (**Antigravity, Claude Code, Gemini CLI, Cursor, Cline, Windsurf, dll.**) yang membantu anggota komunitas **Build the City — Bandar Lampung Chapter** membuat episode baru di repo ini.

## 1. Baca Dulu Sebelum Bekerja
1. [`README.md`](README.md) — alur kerja manusia & struktur folder repo.
2. [`skills/claude-animated-shorts/SKILL.md`](skills/claude-animated-shorts/SKILL.md) — aturan visual, kamera, tinta, warna, DOF, audio, dan gotcha teknis.
3. [`studio/src/videos/episode1/`](studio/src/videos/episode1/) — **referensi implementasi aktif** gaya lokal Bandar Lampung (shader, karakter bean-head berhijab/SMA/almamater, aset prosedural kota tanpa GLB eksternal).
4. Untuk episode target `N`: baca `episodes/<N>/SCRIPT.md`, cek isi `episodes/<N>/voice/`, dan cek `episodes/<N>/voice/words.json`.

> **Aturan Sakral:** **Jangan ubah atau hapus** isi `skills/claude-animated-shorts/` (termasuk `README.md` aslinya, `LICENSE`, `SKILL.md`, `references/`, dan `templates/`). Semua modifikasi episode dilakukan di `episodes/<N>/` dan `studio/src/videos/episode<N>/`.

## 2. Konvensi Folder & Kontrak File
- **Input dari user:** file `.wav` hasil generate Google AI Studio diletakkan di `episodes/<N>/voice/` (nama file bebas, mis. `raw_google_studio.wav`).
- **Audio terstandar:** jalankan `python scripts/make_words.py <N>` untuk menghasilkan:
  - `episodes/<N>/voice/voice.wav` — **wajib 48.000 Hz mono** (`pcm_s16le`), karena `dsp.py` memakai `SR = 48000` dan `make_mix.py` akan `assert sr == SR`.
  - `episodes/<N>/voice/words.json` — array JSON `[{"w": "kata", "s": 0.0, "e": 0.32}, ...]`.
- **Durasi & frame:** `TOTAL = round(durasi_detik * 30)` pada `30 fps`. `DUR` di `episodes/<N>/audio/make_mix.py` **harus persis** `TOTAL / 30.0`.
- **Audio episode:** salin `dsp.py`, `instruments.py`, `sfx_gen.py` dari `skills/claude-animated-shorts/templates/audio/` ke `episodes/<N>/audio/`, lalu tulis `make_mix.py` dengan event musik/SFX mengikuti `words.json`. Output: `episodes/<N>/audio/mix.wav` (`48 kHz`, stereo 24-bit, `-15 LUFS`, true peak `<= -1.2 dBTP`).
- **Visual episode:**
  - Buat folder baru `studio/src/videos/episode<N>/`.
  - Salin file engine yang sama dari `studio/src/videos/episode1/`: `lights.ts`, `shade.ts`, `ink.ts`, `lensblur.ts`, `grade.ts`, `cardshade.ts`, `paint.ts`, `toon.ts`.
  - Sesuaikan/kembangkan: `story.ts`, `world.ts`, `build.ts`, `cast.ts`, `ep<N>_cast_draw.ts`, `Episode<N>.tsx`.
  - Daftarkan `<Composition id="Episode<N>" ... />` di `studio/src/Root.tsx` (jangan hapus episode sebelumnya!).

## 3. Aturan Visual & Teknis Wajib (Dari Verifikasi Episode 1)
1. **Material 3D:** semua mesh dunia wajib memakai `twoTone()` dari `shade.ts` dan berada di layer `0` agar `InkPass` menggambar outline tinta hitam.
2. **Papan teks & layar HP:** selalu pakai `MeshBasicMaterial` (*unlit*) dan hadapkan ke kamera/cahaya utama supaya teks tetap tajam dan tidak berubah abu-abu gelap karena *backlight*.
3. **Karakter 2D:** gunakan billboard `cardShade()` di layer `NOINK`. Outline tinta plum (`#241726`), tanpa blush berlebihan, ukuran kaki/sepatu menempel di tanah (`y = 975` di kanvas `600×1000`).
4. **Kartu FX 2D solid (balon komentar, tanda `?`, tanda `!`, hati, badge tahun):** set `transparent = false`, `depthWrite = true`, `alphaTest = 0.5` saat `opacity >= 0.95` agar `InkPass` dunia tidak bocor menggambar garis bangunan/mobil di atas kartu FX. Kartu transparan (hujan, garis kecepatan, debu, Wi-Fi) tetap `transparent = true`, `depthWrite = false`.
5. **Kamera:** tidak boleh diam statis `>= 4` frame (selalu beri creeping push-in halus). Gunakan `DOF` pada sekitar `1/3` shot (CU/MS), sedangkan wide/aerial tetap tajam (`cInf: 0`).
6. **Sinkronisasi kata:** reaksi visual (ekspresi, *pop-up*, *kick*, *snap*) mendarat **0–3 frame sebelum** kata kuncinya di `words.json`.
7. **Tanpa GLB eksternal wajib:** utamakan aset prosedural di `build.ts` (hemat ukuran repo, cocok langsung dengan shader `twoTone()` & tinta hitam).

## 4. Gotcha Penting di Windows & Python
- **Bug `pyav` di Python 3.14:** `faster-whisper` dapat gagal dengan `TypeError: open() got an unexpected keyword argument 'metadata_errors'`. Selalu pakai `scripts/make_words.py` yang membaca WAV lewat modul bawaan `wave` + resampling `scipy.signal.resample_poly` (`48k -> 16k`) sebelum masuk `model.transcribe(audio_16k, ...)`.
- **Disk Temp Remotion:** setiap bundle Remotion menyalin `public/` ke folder temp dan tidak selalu membersihkannya. `studio/scripts/stills.mjs` sudah mengarah ke `.remotion-tmp/`. Saat render penuh, set `$env:TEMP` & `$env:TMP` ke folder lega lalu hapus setelah selesai.
- **Render chunk panjang & sambungan:** Remotion menyisipkan track audio **senyap** pada tiap MP4. Saat menggabungkan chunk (`part1.mp4`, `part2.mp4`, ...), **buang audio chunk dulu** (`ffmpeg -i part1.mp4 -an -c:v copy p1_v.mp4`) sebelum `concat`, agar tidak terjadi geseran waktu `~0,05 s` per sambungan.
- **Mux audio final:** selalu pakai `-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart`.
- **Script `stills.mjs` hang setelah selesai:** tetap pertahankan `process.exit(0)` di akhir `studio/scripts/stills.mjs`.

## 5. Urutan Verifikasi Sebelum Menyatakan Selesai
1. `cd studio && npx tsc --noEmit` — harus exit code `0`.
2. Render *test stills* untuk **semua shot** (`node scripts/stills.mjs out/episode<N>/s_ <frames> 0.5 --comp Episode<N>`) lalu **inspeksi gambar satu per satu** (cek keterbacaan teks, jarak prop, posisi duduk/kaki, arah cahaya, hijab/rambut, bocoran outline).
3. Render video penuh + mux `mix.wav`.
4. Jalankan `python skills/claude-animated-shorts/templates/scripts/short_qa.py <final.mp4> studio/out/episode<N>/qa <shots.json>` — pastikan tidak ada frame hitam/putih tak terencana dan durasi audio = durasi video.
5. Jangan commit file besar (`*.mp4`, `mix.wav`, `raw_*.wav`, `studio/node_modules/`, `studio/out/`, `.remotion-tmp/`).
