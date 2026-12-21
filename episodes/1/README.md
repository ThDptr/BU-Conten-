# Episode 1 — Build the City: Bandar Lampung Chapter

Status: **Selesai & Lolos QA** (`1080×1920`, `30/1 fps`, `2.210` frame, `73,667 s`).

## File di Folder Ini
- [`SCRIPT.md`](SCRIPT.md) — fakta sumber, naskah bersih, teks TTS, & ringkasan 14 shot.
- [`voice/voice.wav`](voice/voice.wav) — narasi `48 kHz` mono hasil konversi dari Google AI Studio.
- [`voice/words.json`](voice/words.json) — 173 timestamp per kata (dari `faster-whisper`).
- [`audio/make_mix.py`](audio/make_mix.py) — generator musik F-major, SFX hujan/klakson/komentar/plang, dan mixer `-15,5 LUFS`.
- Source code 3D & karakter 2D: [`../../studio/src/videos/episode1/`](../../studio/src/videos/episode1/).

> **Catatan:** File hasil render berat (`Episode1_BuildTheCity_BandarLampung.mp4` ~79 MB, `audio/mix.wav` ~20 MB, dan `voice/raw_google_studio_24k.wav`) otomatis diabaikan oleh `.gitignore`. Untuk membuat ulang `mix.wav`, jalankan `python episodes/1/audio/make_mix.py`.

## Ringkasan QA Final
- Video: `h264`, `1080×1920`, `30/1 fps`, `2.210` frame, `73,667 s`
- Audio: `aac`, `48.000 Hz`, stereo, `192 kbps`, `73,667 s`
- Loudness: `-15,5 LUFS`, LRA `3,7 LU`, True Peak `-2,2 dBFS`
- Error: `black: []`, `unplanned white: []`
- Jeda dramatis disengaja: `47,71–48,20 s` (transisi *deadpan* ke *golden-hour*) & `f1124–f1137` (layar HP mati sebelum tanda `?`).
