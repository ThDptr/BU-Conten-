# Original procedural soundtrack + SFX + voice mix for Episode 1:
# "Build the City — Bandar Lampung Chapter" (73.6667 s = 2210 frames @ 30 fps, 48 kHz stereo 24-bit).
import json
import os
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, read_wav, write_wav, integrated, true_peak, make_ir, convolve_st
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 2210 / 30.0  # exact match to Remotion TOTAL = 2210 frames
N = ns(DUR)
F = I.m2f


def load_voice():
    x, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
    assert sr == SR, f"Expected {SR} Hz, got {sr}"
    v = x[0] if x.shape[0] == 1 else x.mean(0)
    out = np.zeros(N)
    out[: min(N, len(v))] = v[:N]
    return st(out)


def speech_spans(words, merge=0.28):
    sp = []
    for w in words:
        s, e = float(w["s"]), float(w["e"])
        if sp and s - sp[-1][1] < merge:
            sp[-1][1] = max(sp[-1][1], e)
        else:
            sp.append([s, e])
    return sp


def duck_env(spans, depth_db=-4.0, pre=0.06, post=0.14):
    ctrl = 200
    m = int(DUR * ctrl) + 2
    g = np.zeros(m)
    for s, e in spans:
        i0 = max(0, int((s - pre) * ctrl))
        i1 = min(m, int((e + post) * ctrl))
        g[i0:i1] = depth_db
    g = ndimage.gaussian_filter1d(g, sigma=0.09 * ctrl)
    return dbg(np.interp(np.linspace(0, m - 1, N), np.arange(m), g))


def horn(f0, dur, r):
    t = tt(dur)
    wave = (np.sin(2 * np.pi * f0 * t) + 0.55 * np.sin(2 * np.pi * f0 * 1.26 * t) + 0.35 * np.sin(2 * np.pi * f0 * 2.0 * t))
    wave = np.tanh(wave * 1.4) * 0.45
    return fades(bp(wave, 300, 3200, 2), 0.01, 0.03)


def pop_blip(f0, f1, dur=0.11):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / max(dur, 1e-4))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return fades(np.sin(ph) * np.exp(-t * 24.0), 0.004, 0.015)


def key_click(r, dur=0.032):
    t = tt(dur)
    n = bp(r.standard_normal(len(t)), 1400, 5200, 2) * np.exp(-t * 140.0)
    b = np.sin(2 * np.pi * (420 + r.uniform(-50, 80)) * t) * np.exp(-t * 90.0)
    return (n * 0.6 + b * 0.4) * 0.7


def rain_bed(dur, r):
    n = ns(dur)
    base = bp(r.standard_normal(n), 450, 6200, 2) * 0.25
    hiss = hp(r.standard_normal(n), 2800, 2) * 0.12
    x = st(base + hiss)
    # Stereo decorrelation
    x[1] = np.roll(x[1], 19)
    return fades(x, 0.35, 0.45)


def thunder_rumble(dur, r):
    n = ns(dur)
    t = tt(dur)
    raw = lp(r.standard_normal(n), 140, 2) * np.exp(-t * 1.1) * (1.0 - np.exp(-t * 14.0))
    return st(raw * 0.9)


def build_music():
    r = rng(2026)
    buf = np.zeros((2, N))

    # Cheerful F-major city-builder motif (120 bpm, 0.5 s beat)
    prog = [
        ("F",  [53, 57, 60], 41, 48),
        ("C",  [55, 60, 64], 36, 43),
        ("Dm", [53, 57, 62], 38, 45),
        ("Bb", [53, 58, 62], 46, 41),
    ]
    mel_notes = [77, 81, 84, 81, 79, 77, 74, 72, 77, 79, 81, 84, 82, 81, 79, 77]

    # S01-S06 (0.0 -> 32.8s): upbeat plucky bounce, stops hard at phone click (37.2s)
    beat = 0.0
    idx = 0
    while beat < 36.8:
        if beat < 27.6 or beat >= 28.0:
            ch = prog[(idx // 4) % len(prog)]
            b_in_bar = idx % 4
            energy = 0.85 if beat < 7.0 else (0.72 if beat < 14.8 else (0.92 if beat < 23.5 else 1.0))
            if beat >= 32.8:
                energy = 0.45  # pulling back during typing
            # Bass oom
            if b_in_bar in (0, 2):
                bass_m = ch[2] if b_in_bar == 0 else ch[3]
                place(buf, pan(I.brass(F(bass_m), 0.24, 0.42 * energy, r, "tuba"), -0.15), beat)
            # Off-beat pluck chord
            if b_in_bar in (1, 3):
                for k, m in enumerate(ch[1]):
                    place(buf, pan(I.pluck(F(m), 0.24 * energy, r, 0.35), (k - 1) * 0.25), beat)
            # Light snare brush during escalation
            if 14.8 <= beat < 32.8:
                place(buf, pan(I.brush(0.28 * energy, r, 0.22), 0.1), beat)
                if b_in_bar in (1, 3):
                    place(buf, pan(I.snare(0.18 * energy, r, 0.18), -0.08), beat)
            # Bright melody (hook, morning rush, tension)
            if beat < 7.0 or (14.8 <= beat < 32.0):
                mn = mel_notes[idx % len(mel_notes)]
                inst = I.glock(F(mn), 0.28 * energy, r, 0.7) if beat < 14.8 else I.pluck(F(mn), 0.32 * energy, r, 0.5)
                place(buf, pan(inst, 0.22 * np.sin(idx * 0.9)), beat)
            # Sparkle on 1983 badge
        beat += 0.5
        idx += 1

    # S02 "1983" chime + "tumbuh cepat" arpeggio
    for k, m in enumerate([77, 81, 84, 89]):
        place(buf, pan(I.glock(F(m), 0.36, r, 1.4), (k - 1.5) * 0.25), 9.55 + k * 0.08)
    for k, m in enumerate([65, 69, 72, 77, 81, 84]):
        place(buf, pan(I.pluck(F(m), 0.32, r, 0.55), -0.3 + k * 0.12), 12.0 + k * 0.11)

    # S07-S09 (37.2 -> 48.0): DEAD STOP after phone lock click! Zero music.

    # S10-S11 (48.0 -> 59.6): Golden-hour warm city-builder music box + pad
    place(buf, st(I.pad([F(53), F(60), F(65), F(69)], 11.4, 0.22, r, att=0.8, rel=1.0, warm=800)), 48.1)
    mb_t = 48.2
    mb_notes = [77, 81, 84, 81, 79, 84, 81, 77, 74, 77, 81, 79, 77, 76, 72, 77]
    k = 0
    while mb_t < 59.2:
        place(buf, pan(I.musicbox(F(mb_notes[k % len(mb_notes)]), 0.34, r, 1.3), 0.25 * np.sin(k)), mb_t)
        if k % 2 == 0:
            place(buf, pan(I.vibes(F(mb_notes[k % len(mb_notes)] - 12), 0.22, r, 1.1), -0.2), mb_t)
        mb_t += 0.65
        k += 1

    # S12 (59.6 -> 63.0): Bright uplifting chord when "Build the City" sign lands (60.87s)
    for k, m in enumerate([65, 69, 72, 77, 84]):
        place(buf, pan(I.glock(F(m), 0.42, r, 2.2), (k - 2) * 0.22), 60.86 + k * 0.03)
    place(buf, st(I.pad([F(53), F(57), F(60), F(65)], 12.6, 0.26, r, att=0.25, rel=0.8, warm=1200)), 60.85)

    # S13-S14 (63.0 -> 73.65): Upbeat playful finale resolving cleanly on "jempol" (73.55s)
    beat = 63.0
    idx = 0
    while beat < 73.0:
        ch = prog[(idx // 4) % len(prog)]
        b_in_bar = idx % 4
        if b_in_bar in (0, 2):
            place(buf, pan(I.brass(F(ch[2] if b_in_bar == 0 else ch[3]), 0.24, 0.36, r, "tuba"), -0.15), beat)
        if b_in_bar in (1, 3):
            for k, m in enumerate(ch[1]):
                place(buf, pan(I.pluck(F(m), 0.26, r, 0.35), (k - 1) * 0.22), beat)
            place(buf, pan(I.brush(0.24, r, 0.2), 0.1), beat)
        mn = mel_notes[idx % len(mel_notes)]
        place(buf, pan(I.glock(F(mn), 0.24, r, 0.75), 0.22 * np.cos(idx)), beat)
        beat += 0.5
        idx += 1

    # Final crisp resolving button chord right on "jempol"
    for k, m in enumerate([53, 60, 65, 69, 77]):
        place(buf, pan(I.glock(F(m), 0.38, r, 0.9), (k - 2) * 0.18), 73.32)
    place(buf, pan(I.pluck(F(41), 0.42, r, 0.7), 0.0), 73.32)

    # Gentle warm room reverb
    ir = make_ir(0.7, 99)
    wet = convolve_st(buf, ir)
    buf = buf * 0.86 + wet * 0.14
    return fades(buf, 0.05, 0.12)


def build_sfx():
    r = rng(1983)
    buf = np.zeros((2, N))

    # Ambient coastal city breeze (S01-S04, S12-S14)
    place(buf, G.breeze(14.8, rng(1), 0.35, 0.15, 900), 0.0, 0.22)
    place(buf, pan(G.bird_chirps(14.0, rng(2), 0.4, "sparrow") * 0.14, 0.45), 0.2)
    place(buf, G.breeze(13.8, rng(3), 0.3, 0.12, 950), 59.6, 0.22)
    place(buf, pan(G.bird_chirps(12.0, rng(4), 0.45, "sparrow") * 0.16, -0.4), 60.0)

    # S01 speeding car whooshes + flash hit
    for t_w in [0.9, 2.3, 3.8, 5.4, 6.2]:
        place(buf, pan(G.whoosh(0.55, r, peak=0.35, f_lo=260, f_hi=1700), r.uniform(-0.5, 0.5)), t_w, 0.42)
    place(buf, pan(G.whoosh(0.32, r, peak=0.25, f_lo=600, f_hi=3600), 0.0), 6.98, 0.45)

    # S03 morning rush horns + footsteps
    for t_h in [16.5, 17.8, 18.4, 20.1, 21.4]:
        place(buf, pan(horn(r.uniform(360, 480), 0.16, r), r.uniform(-0.4, 0.4)), t_h, 0.22)
    # S04 swerve whoosh close by scooter
    place(buf, pan(G.whoosh(0.45, r, peak=0.3, f_lo=320, f_hi=2200), 0.35), 21.35, 0.58)
    place(buf, pan(G.swing_squeak(r, 0.7, True), -0.2), 21.65, 0.22)

    # S05 rain, thunder, splash
    place(buf, rain_bed(5.2, rng(5)), 23.2, 0.68)
    place(buf, thunder_rumble(2.1, rng(6)), 23.6, 0.42)
    place(buf, st(G.splash_big(rng(7)) * 0.42), 23.95)
    place(buf, pan(pop_blip(580, 960, 0.14), 0.2), 25.88, 0.35)  # rubber duck cute squeak

    # S06 traffic jam horns + bakso hazard blinker clicks
    for t_h in [28.1, 28.9, 29.5, 30.8, 31.6]:
        place(buf, pan(horn(r.uniform(310, 510), 0.22, r), r.uniform(-0.6, 0.6)), t_h, 0.24)
    for t_b in np.arange(29.8, 32.5, 0.4):
        place(buf, pan(key_click(r, 0.025), 0.1), float(t_b), 0.26)

    # S07 fast phone typing + crisp lock click
    for k, t_k in enumerate(np.arange(33.4, 36.8, 0.13)):
        place(buf, pan(key_click(r), (k % 2 - 0.5) * 0.2), float(t_k), 0.28)
    place(buf, pan(G.wood_crack(r), 0.0), 37.2, 0.52)  # satisfying lock snap!

    # S08 awkward silence crickets
    place(buf, st(G.crickets(2.2, rng(8), 2) * 0.18), 37.9)

    # S09 heart notification pop-pops + watery plups
    for k, t_p in enumerate(np.arange(42.0, 44.6, 0.24)):
        place(buf, pan(pop_blip(520 + (k % 3) * 90, 880 + (k % 3) * 110, 0.09), r.uniform(-0.4, 0.4)), float(t_p), 0.26)
    for k, t_d in enumerate(np.arange(45.1, 47.4, 0.32)):
        place(buf, pan(pop_blip(420, 170, 0.14), r.uniform(-0.3, 0.3)), float(t_d), 0.32)

    # S10-S11 subtle grid chime + warning blip
    place(buf, pan(pop_blip(440, 880, 0.18), 0.0), 50.8, 0.28)
    for t_w in np.arange(56.7, 59.0, 0.5):
        place(buf, pan(pop_blip(680, 620, 0.07), 0.15), float(t_w), 0.18)

    # S12 sign slam thud + sparkle
    place(buf, st(G.hammer_hit(rng(9), 0.85) * 0.6), 60.86)

    # S13 snap-in module clicks + wifi ping
    for k, t_m in enumerate([64.98, 65.96, 66.78, 67.60]):
        place(buf, pan(pop_blip(320 + k * 70, 680 + k * 100, 0.11), (k - 1.5) * 0.25), t_m, 0.38)
    place(buf, pan(I.triangle(0.35, r, 0.9, 1760), 0.2), 66.85)

    return fades(buf, 0.02, 0.08)


def soft_limit(x, ceil_db=-1.2):
    ceil = dbg(ceil_db)
    peak = np.max(np.abs(x))
    if peak <= ceil:
        return x
    # Gentle smooth tanh limiter only near ceiling
    k = 1.0 / ceil
    return np.tanh(x * k) * ceil


def main():
    words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))
    spans = speech_spans(words)
    v = load_voice()
    v_lufs = integrated(v)
    print(f"Voice raw: {v_lufs:.2f} LUFS, TP {true_peak(v):.2f} dBTP")

    music = build_music()
    sfx = build_sfx()

    # Balance stems relative to voice before ducking
    m_lufs = integrated(music)
    s_lufs = integrated(sfx)
    music *= dbg((v_lufs - 9.5) - m_lufs)
    sfx *= dbg((v_lufs - 11.5) - s_lufs)

    # Duck music & subtle SFX dip during spoken words (keyed from words.json)
    m_duck = duck_env(spans, depth_db=-3.8)
    s_duck = duck_env(spans, depth_db=-2.2)
    mix = v + music * m_duck + sfx * s_duck

    # Normalize master to -15.0 LUFS & limit <= -1.2 dBTP
    gain_db = -15.0 - integrated(mix)
    mix *= dbg(gain_db)
    mix = soft_limit(mix, -1.2)
    out_wav = os.path.join(HERE, "mix.wav")
    write_wav(out_wav, mix, bits=24)
    print(f"Wrote {out_wav}: {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, dur {mix.shape[1] / SR:.3f}s")


if __name__ == "__main__":
    main()
