"""Reusable episode voice prep script for Build the City — Bandar Lampung Chapter.

Usage:
    python scripts/make_words.py 2
    python scripts/make_words.py episodes/2 --model small
    python scripts/make_words.py episodes/2 --prompt "Kata khusus, nama tempat, istilah."

What it does:
1. Finds the latest input .wav inside episodes/<N>/voice/ (ignoring voice.wav if another raw .wav exists).
2. Converts it to 48 kHz mono pcm_s16le -> episodes/<N>/voice/voice.wav using ffmpeg.
3. Resamples 48 kHz -> 16 kHz via scipy (bypasses pyav metadata_errors bug on Python 3.14).
4. Runs faster-whisper offline/locally to write word-level timestamps -> episodes/<N>/voice/words.json.
"""
import argparse
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel

REPO_ROOT = Path(__file__).resolve().parent.parent


def resolve_episode_dir(target: str) -> Path:
    p = Path(target)
    if p.exists():
        return p.resolve()
    ep = REPO_ROOT / "episodes" / target
    if ep.exists():
        return ep.resolve()
    raise FileNotFoundError(f"Folder episode tidak ditemukan: {target} (dicari di {ep})")


def find_source_wav(voice_dir: Path) -> Path:
    wavs = sorted(
        [w for w in voice_dir.glob("*.wav") if w.name.lower() != "voice.wav"],
        key=lambda f: f.stat().st_mtime,
        reverse=True,
    )
    if wavs:
        return wavs[0]
    fallback = voice_dir / "voice.wav"
    if fallback.exists():
        return fallback
    raise FileNotFoundError(
        f"Belum ada file .wav di {voice_dir}\n"
        "Taruh file .wav hasil Google AI Studio ke folder tersebut lalu jalankan ulang perintah ini."
    )


def ensure_voice_48k(src: Path, dst: Path) -> None:
    if src.resolve() == dst.resolve():
        with wave.open(str(dst), "rb") as wf:
            if wf.getframerate() == 48000 and wf.getnchannels() == 1:
                print(f"[OK] {dst.name} sudah 48 kHz mono.")
                return
        tmp = dst.with_suffix(".tmp48k.wav")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(tmp)],
            check=True,
        )
        tmp.replace(dst)
    else:
        print(f"[ffmpeg] Konversi {src.name} -> {dst.name} (48 kHz mono)...")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(dst)],
            check=True,
        )


def read_prompt(ep_dir: Path, custom_prompt: str) -> str:
    if custom_prompt:
        return custom_prompt
    script_md = ep_dir / "SCRIPT.md"
    if script_md.exists():
        text = script_md.read_text(encoding="utf-8")
        # Ambil baris judul/paragraf singkat agar Whisper mengenali nama lokal
        snippet = " ".join(line.strip() for line in text.splitlines() if line.strip() and not line.startswith("#"))
        return ("Bandar Lampung, Build the City, " + snippet)[:450]
    return "Bandar Lampung, Tanjungkarang, Telukbetung, Build the City, Bandar Lampung Chapter."


def main() -> int:
    parser = argparse.ArgumentParser(description="Konversi .wav ke 48kHz & generate words.json")
    parser.add_argument("episode", help="Nomor episode (mis. 2) atau path folder episode (mis. episodes/2)")
    parser.add_argument("--model", default="small", help="Ukuran model faster-whisper (tiny/base/small/medium)")
    parser.add_argument("--lang", default="id", help="Kode bahasa (default: id)")
    parser.add_argument("--prompt", default="", help="Petunjuk kosakata/istilah khusus untuk Whisper")
    args = parser.parse_args()

    ep_dir = resolve_episode_dir(args.episode)
    voice_dir = ep_dir / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)

    src_wav = find_source_wav(voice_dir)
    dst_wav = voice_dir / "voice.wav"
    out_json = voice_dir / "words.json"

    ensure_voice_48k(src_wav, dst_wav)

    print("[audio] Membaca voice.wav & resampling 48 kHz -> 16 kHz...")
    with wave.open(str(dst_wav), "rb") as wf:
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
        audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    dur = len(audio) / sr
    audio_16k = resample_poly(audio, 1, sr // 16000).astype(np.float32)

    print(f"[whisper] Memuat model '{args.model}' (cpu, int8)...")
    try:
        model = WhisperModel(args.model, device="cpu", compute_type="int8", local_files_only=True)
    except Exception:
        print("[whisper] Model belum ada di cache lokal, mengunduh dari Hugging Face (sekali saja)...")
        model = WhisperModel(args.model, device="cpu", compute_type="int8")

    prompt = read_prompt(ep_dir, args.prompt)
    print(f"[whisper] Transkripsi {dst_wav} ({dur:.2f} s, lang={args.lang})...")
    segments, _ = model.transcribe(
        audio_16k,
        language=args.lang,
        word_timestamps=True,
        vad_filter=False,
        initial_prompt=prompt,
    )

    words = []
    for seg in segments:
        print(f"  [{seg.start:6.2f} -> {seg.end:6.2f}] {seg.text.strip()}")
        if seg.words:
            for w in seg.words:
                words.append({
                    "w": w.word.strip(),
                    "s": round(float(w.start), 3),
                    "e": round(float(w.end), 3),
                })

    out_json.write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n[SELESAI] {len(words)} kata ditulis ke {out_json}")
    print(f"Durasi exact: {dur:.3f} s -> perkiraan TOTAL frames @ 30 fps = {round(dur * 30)}")
    print("Jangan lupa cek cepat ejaan nama tempat/istilah di words.json!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
