import json
import wave
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel

HERE = Path(__file__).parent
WAV = HERE / "voice.wav"
OUT = HERE / "words.json"

prompt = (
    "Bandar Lampung punya laut, bukit, dan lebih dari sejuta penduduk, tapi sering cuma dianggap jalur lewat. "
    "Sejak Tanjungkarang dan Telukbetung menyatu tahun 1983, gerbang Sumatra ini tumbuh cepat. "
    "Build the City, Bandar Lampung Chapter."
)

print("Reading WAV and resampling 48k -> 16k...")
with wave.open(str(WAV), "rb") as wf:
    sr = wf.getframerate()
    raw = wf.readframes(wf.getnframes())
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
audio_16k = resample_poly(audio, 1, sr // 16000).astype(np.float32)

print("Loading faster-whisper model (small, cpu, int8)...")
model = WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True)

print("Transcribing", WAV)
segments, info = model.transcribe(
    audio_16k,
    language="id",
    word_timestamps=True,
    vad_filter=False,
    initial_prompt=prompt,
)

words = []
for seg in segments:
    print(f"[{seg.start:6.2f} -> {seg.end:6.2f}] {seg.text.strip()}")
    if seg.words:
        for w in seg.words:
            words.append({
                "w": w.word.strip(),
                "s": round(float(w.start), 3),
                "e": round(float(w.end), 3),
            })

OUT.write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Wrote {len(words)} words to {OUT}")
