# Checklist QA Sebelum Publish (Reels / TikTok / YT Shorts)

## 1. Naskah & Fakta
- [ ] Semua angka, tanggal, dan dasar hukum sudah tercantum sumbernya di `episodes/<N>/SCRIPT.md`.
- [ ] Tidak ada intro/logo lambat di awal (hook masuk di detik 0).
- [ ] Gaya bahasa rapi, tidak menyinggung individu/pihak tertentu.

## 2. Audio & Sinkronisasi
- [ ] `voice.wav` berformat `48.000 Hz`, mono, tanpa *clipping*.
- [ ] `words.json` sudah dicek ejaan istilah lokal/nama tempat.
- [ ] `mix.wav` berdurasi **persis** sama dengan `TOTAL / 30.0` di `story.ts`.
- [ ] Loudness akhir sekitar **`-14` s.d. `-16 LUFS`**, true peak `<= -1.0 dBTP`.
- [ ] Musik mengecil halus (*ducking*) saat narator bicara dan tidak menutup artikulasi.

## 3. Visual (Cek *Test Stills* & Contact Sheets QA)
- [ ] Semua papan teks terbaca jelas (tidak gelap karena *backlight*, tidak terpotong tepi layar).
- [ ] Tidak ada garis tinta hitam bocor di atas balon komentar, badge `?`, tanda `!`, atau karakter.
- [ ] Tidak ada objek terlalu dekat lensa (`< 2 m`) atau pagar menutupi dada karakter.
- [ ] Tidak ada kaki karakter melayang di udara atau tenggelam ke aspal/lantai.
- [ ] Hasil `short_qa.py`: `black: []`, `unplanned white: []`, dan tidak ada *pop* tak terencana di sambungan chunk.

## 4. Git & Arsip Tim
- [ ] Video `.mp4` final di-upload ke **Google Drive / GitHub Release** Divisi Konten.
- [ ] File `*.mp4`, `mix.wav`, `raw_*.wav`, `node_modules/`, dan `out/` tidak ikut ter-commit.
- [ ] Perubahan sudah di-push ke `main` dengan pesan commit rapi (mis. `feat(ep2): ...`).
