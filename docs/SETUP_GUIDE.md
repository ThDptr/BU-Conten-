# Panduan Setup PC Anggota Baru (100% Gratis)

Ikuti panduan ini satu kali di komputer kamu sebelum mengerjakan atau merender episode.

## 1. Install Software Dasar
- **Git**: https://git-scm.com/downloads
- **Node.js LTS (v20–v24)**: https://nodejs.org
- **Python (3.10–3.14)**: https://www.python.org/downloads/ *(centang **"Add Python to PATH"** saat install)*
- **Google Chrome**: https://www.google.com/chrome *(dipakai Remotion untuk render 3D WebGL/ANGLE)*
- **FFmpeg**:
  - Windows:
    ```powershell
    winget install --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
    ```
  - macOS: `brew install ffmpeg`
  - Linux (Ubuntu/Debian): `sudo apt install ffmpeg`

Setelah selesai, **tutup dan buka ulang terminal/VS Code**, lalu verifikasi:
```powershell
node -v
python --version
ffmpeg -version
```

## 2. Clone Repo & Install Dependensi
```powershell
git clone https://github.com/ThDptr/BU-Conten-.git
cd BU-Conten-

# Library Python (audio DSP + timestamp per kata offline)
pip install numpy scipy pillow faster-whisper

# Library Node / Remotion / Three.js
cd studio
npm install
cd ..
```

## 3. Catatan Penting untuk Windows
- **Ruang Disk:** setiap kali Remotion melakukan *bundle*, folder `public/` disalin ke temp. Script `studio/scripts/stills.mjs` sudah memakai `studio/.remotion-tmp/`. Hapus folder `.remotion-tmp/` setelah selesai render bila disk mulai penuh.
- **Python 3.14 & `faster-whisper`:** jangan memanggil `model.transcribe("file.wav")` langsung karena bug kompatibilitas `pyav`. Selalu gunakan **`python scripts/make_words.py <nomor>`** yang sudah otomatis memakai `wave` + `scipy.signal.resample_poly`.
- **Unduhan Model Pertama:** saat pertama kali menjalankan `make_words.py`, `faster-whisper` akan mengunduh model `small` (~460 MB) satu kali ke cache lokal. Setelah itu berjalan 100% offline.

## 4. Uji Cepat Instalasi
Pastikan TypeScript project `studio/` bersih tanpa error:
```powershell
cd studio
npx tsc --noEmit
```
Jika tidak ada pesan error, komputer kamu siap digunakan!
