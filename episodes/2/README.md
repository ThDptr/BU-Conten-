# Episode 2 — Siap Diisi Tim!

## Cara Mulai Episode 2
1. Buka [`../../docs/PROMPT_TEMPLATE.md`](../../docs/PROMPT_TEMPLATE.md), tempel ke Gemini, ceritakan ide konten Episode 2.
2. Simpan hasil naskah + storyboard ke **`episodes/2/SCRIPT.md`**.
3. Generate suara narasi dari teks naskah + arahan gaya di **[Google AI Studio](https://aistudio.google.com)** lalu download file **`.wav`**.
4. **Taruh file `.wav` tersebut di folder [`voice/`](voice/)** (`episodes/2/voice/`).
5. Jalankan dari root repo:
   ```powershell
   python scripts/make_words.py 2
   ```
   Perintah ini otomatis mengonversi ke `voice/voice.wav` (`48 kHz` mono) dan membuat `voice/words.json`.
6. Minta AI assistant kamu membaca [`../../AGENTS.md`](../../AGENTS.md) dan membangun visual `studio/src/videos/episode2/` serta audio `episodes/2/audio/make_mix.py`.
