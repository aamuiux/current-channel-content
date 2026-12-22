# -*- coding: utf-8 -*-
"""Ep 3 ("মানুষ, না ইট?"): the two pouring sounds the story rests on. Synthesized, no ElevenLabs.
Hot water = bigger bubbles, fewer highs (মোটা); cold water = small bright bubbles, more splash (চিকন).
Same length, same loudness, same cup-filling rise, so only the character of the sound gives it away.
Writes public/audio/ep3/pour_hot.wav, pour_cold.wav and out/ep3/pour-test.mp3 (1 = hot, 2 = cold)."""
import pathlib, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
OUT = ROOT / 'public' / 'audio' / 'ep3'; OUT.mkdir(parents=True, exist_ok=True)
TMP = ROOT / 'out' / 'ep3'; TMP.mkdir(parents=True, exist_ok=True)

def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)

def pour(kind, dur=2.0, seed=5):
    rng = np.random.default_rng(seed)
    n = int(dur * SR); out = np.zeros(n + SR)
    hot = kind == 'hot'
    f_mid, spread = (620, 0.38) if hot else (2300, 0.42)
    for _ in range(int((170 if hot else 330) * dur)):           # bubbles: short decaying sines, pitch creeping up
        t0 = rng.uniform(0, dur - 0.05)
        f = f_mid * np.exp(rng.normal(0, spread)) * (0.88 + 0.3 * t0 / dur)
        d = (9.0 if hot else 5.5) / f * 2
        m = int(min(0.12, d * 6) * SR); t = np.arange(m) / SR
        s = np.sin(2 * np.pi * f * t * (1 + 1.2 * t) + rng.uniform(0, 6.28)) * np.exp(-t / d) * np.minimum(1, t / 0.0008)
        i = int(t0 * SR); out[i:i + m] += s * rng.exponential(0.5)
    out = out[:n]
    noise = rng.standard_normal(n)
    hiss = band(noise, 250, 1500) if hot else band(noise, 1800, 9000)
    wob = 0.75 + 0.25 * np.sin(2 * np.pi * 7 * np.arange(n) / SR + 1)
    x = out / np.std(out) + (0.55 if hot else 0.6) * hiss / np.std(hiss) * wob
    if hot: x = sosfilt(butter(2, 3200, 'low', fs=SR, output='sos'), x)
    x = sosfilt(butter(2, 220, 'high', fs=SR, output='sos'), x)  # phone speakers drop everything below ~250 Hz anyway
    a, b = int(0.06 * SR), int(0.25 * SR)
    e = np.ones(n); e[:a] = np.linspace(0, 1, a); e[-b:] = np.linspace(1, 0, b) ** 1.5
    return x * e

def write(p, x):
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

clips = {}
for k in ('hot', 'cold'):
    x = pour(k); raw = TMP / f'{k}.wav'; write(raw, x / np.max(np.abs(x)) * 0.8)
    dst = OUT / f'pour_{k}.wav'
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', 'loudnorm=I=-19:TP=-2:LRA=11', '-ar', str(SR), '-ac', '1', str(dst)])
    y = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(dst), '-f', 's16le', '-']), np.int16) / 32768
    clips[k] = y
    P = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR)
    ph = (f > 350) & (f < 12000)                                   # what a phone speaker can play
    print(k, 'centroid on a phone %.0f Hz' % ((P * f)[ph].sum() / P[ph].sum()), 'share kept %.2f' % (P[ph].sum() / P.sum()), 'rms %.3f' % np.std(y), 'sec %.2f' % (len(y) / SR))
gap = np.zeros(int(0.8 * SR))
write(TMP / 'test.wav', np.concatenate([clips['hot'], gap, clips['cold']]))
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(TMP / 'test.wav'), '-b:a', '192k', str(TMP / 'pour-test.mp3')])
