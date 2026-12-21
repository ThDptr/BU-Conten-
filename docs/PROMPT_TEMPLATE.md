# Template Prompt Gemini — Naskah, Arahan Suara & Storyboard

Salin seluruh blok di bawah ke **[Gemini](https://gemini.google.com)** (atau Claude / ChatGPT), lalu ganti bagian dalam tanda kurung siku `[...]`.

---

## Prompt Siap Copy-Paste

```text
Kamu adalah penulis naskah, pengarah suara TTS, dan sutradara teknis untuk video pendek vertikal (9:16, 1080x1920, 30 fps, durasi 55–70 detik) divisi konten Build the City — Bandar Lampung Chapter.
Gaya visual: karakter kartun 2D datar (bean-head, outline tinta plum #241726) di dalam dunia 3D kartun berwarna cerah dengan outline tinta hitam, depth-of-field, dan kamera meluncur halus (Three.js + Remotion).

TOPIK / IDE KONTEN: [Ceritakan ide kontenmu di sini — misal: kenapa trotoar di depan kampus sering terputus / masalah parkir liar / ide halte pintar untuk mahasiswa]
BAHASA NARASI: Bahasa Indonesia
GAYA SUARA: Satu perempuan muda / laki-laki muda yang ramah, lincah, ekspresif, sedikit deadpan saat menyentil, tanpa intro/logo/outro/CTA.
CAPTION DI VIDEO: Tidak pakai (nanti opsional di editor saat upload Reels/TikTok)

Tugasmu buat 4 bagian:

### BAGIAN 1 — Fakta Sumber & Naskah (`SCRIPT.md`)
- Cantumkan 4–6 fakta inti beserta sumber yang bisa diverifikasi (BPS, PP/Perda, RTRW, Bappeda, jurnal, dll.).
- Tulis naskah bersih sepanjang 150–190 kata mengikuti tepat 8 beat ini:
  1. Hook (1 kalimat paradoks sebagai fakta, langsung masuk tanpa sapaan)
  2. Setting (tahun/tempat/angka konkret)
  3. Escalation (3–4 beat masalah makin besar + 1 candaan fakta/hiperbola lokal)
  4. Snap / klimaks (momen masalah mentok + 1 kalimat pendek "Tunggu… cuma begitu?")
  5. Deadpan double line ("Untungnya… / Sialnya…")
  6. Penjelasan + Analogi ("Begini." + 1 analogi sehari-hari yang mudah digambarkan 3D)
  7. Consequence (peran Build the City — Bandar Lampung Chapter / solusi nyata)
  8. Callback twist (kalimat ironis/tegas pendek, berhenti tepat di kata terakhir)
- Jangan mendeskripsikan apa yang sudah jelas terlihat di layar.
- Sertakan satu blok "Input Bersih untuk Google AI Studio" (paragraf utuh siap tempel).

### BAGIAN 2 — Arahan Gaya Suara untuk Google AI Studio
Tulis instruksi intonasi per paragraf untuk ditempel di prompt gaya suara Google AI Studio:
- Karakter suara (ramah, ekspresif, jernih, tegas — tidak berlebihan/kekanak-kanakan)
- Perubahan emosi & tempo per paragraf (kapan melambat, jeda singkat, agak kesal lucu, kaget menyentil, kekehan kecil, hingga penutup tegas)

### BAGIAN 3 — Storyboard Shot-by-Shot (12–16 Shot)
Buat tabel dengan kolom:
| Shot | Perkiraan Detik | Potongan Kalimat Narasi | Apa yang Tampil di Layar (Aksi & Prop) | Ekspresi Karakter | Cahaya (`day`/`golden`) | Kamera (`cut`/`glide`/push-in/roll 4-5°) | DOF (`cInf` 0=tajam, 5-16=blur) | Prop Depan (`FOREGROUND`) | Efek 2D & Transisi (`FLASH_AT`/`XFADE`/`KICKS`) | SFX & Mood Musik |

Pastikan:
- Setiap reaksi visual mendarat 0–3 frame sebelum kata kuncinya.
- Tidak ada kamera diam statis >= 4 frame (selalu beri creeping push-in).
- Gunakan DOF hanya di ~1/3 shot (CU/MS), sedangkan wide/aerial tetap tajam (`cInf: 0`).
- Semua papan teks menghadap depan/cahaya utama (*unlit*).
- Jarak prop depan minimal 2,2 m dari lensa kamera, tanpa menutupi wajah/dada karakter.

### BAGIAN 4 — Draf Struktur `story.ts` & Daftar Aset Baru
Rancang:
- `SHOTS` (id, perkiraan frame mulai-selesai di 30 fps, `light`, `crowd`)
- `XFADE` dan `FLASH_AT`
- `KICKS` (momen hentakan kamera)
- `DOF` dan `FOREGROUND`
- Daftar kostum/ekspresi/FX 2D baru (`ep<N>_cast_draw.ts`) dan prop 3D prosedural baru (`build.ts`).
```

---

## Setelah Dapat Hasil dari Gemini

1. Simpan seluruh outputnya ke **`episodes/<nomor>/SCRIPT.md`**.
2. Buka **[Google AI Studio](https://aistudio.google.com)** → generate audio dari **Input Bersih** + **Arahan Gaya Suara** → unduh file **`.wav`**.
3. Masukkan file `.wav` ke **`episodes/<nomor>/voice/`** (contoh: **`episodes/2/voice/`**).
4. Lanjut ke langkah 4 di [`README.md`](../README.md): jalankan `python scripts/make_words.py <nomor>`.
