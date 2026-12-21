# -*- coding: utf-8 -*-
"""Place the voice clips on the 30 s timeline, add synthesized SFX (no ElevenLabs credits),
and write out/mix.wav (normalised to -14 LUFS by ffmpeg)."""
import json, pathlib, subprocess, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
INTRO = 4.0   # v3 cold open before the story timeline
DUR = 35.0 + INTRO
OUT = ROOT / 'out'
OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(7)

LINES = [('L01_NURU', 0.35), ('L02_KUDDUS', 2.3), ('L03_FAZLU', 6.1), ('L04_HABIB', 11.0), ('L05_KUDDUS', 15.8),
         ('L06a_NURU', 19.9), ('L06b_NURU', 21.0), ('L06c_NURU', 24.25), ('L07_KUDDUS', 29.75)]

def load(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def db(x): return 10 ** (x / 20)

voice = np.zeros(int(SR * DUR), np.float32)
for name, at in LINES:
    v = load(ROOT / 'public' / 'audio' / f'{name}.wav')
    i = int((at + INTRO) * SR)
    voice[i:i + len(v)] += v[:len(voice) - i]

sfx = np.zeros_like(voice)
def put(sig, at, gain_db, absolute=False):
    i = int((at if absolute else at + INTRO) * SR)
    n = min(len(sig), len(sfx) - i)
    if n > 0: sfx[i:i + n] += sig[:n] * db(gain_db)

def env(n, a=0.002, d=0.05):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def lp(x, k=0.2):
    y = np.zeros_like(x); acc = 0.0
    for i, s in enumerate(x):
        acc += k * (s - acc); y[i] = acc
    return y

def tone(f0, f1, dur, decay):
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, decay)

def chatter(dur):
    out = np.zeros(int(dur * SR), np.float32); t = 0.0
    while t < dur - 0.02:
        n = int(0.006 * SR)
        click = rng.standard_normal(n) * env(n, 0.0005, 0.0015)
        click = np.diff(np.concatenate([[0], click]))  # brighter
        i = int(t * SR); out[i:i + n] += click[:len(out) - i]
        t += 0.05 + rng.uniform(-0.012, 0.012)
    return out

def whoosh(dur, up=True):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    k = np.linspace(0.05, 0.35, n) if up else np.linspace(0.35, 0.05, n)
    y = np.zeros(n); acc = 0.0
    for i in range(n):
        acc += k[i] * (x[i] - acc); y[i] = acc
    w = np.sin(np.linspace(0, np.pi, n)) ** 2
    return y * w * 2.2

def pour(dur):
    n = int(dur * SR)
    x = lp(rng.standard_normal(n), 0.35)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(n) / SR + rng.uniform(0, 6)) * rng.uniform(0.6, 1, n)
    edge = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.08 * SR))
    gl = sum(tone(rng.uniform(500, 900), rng.uniform(900, 1400), 0.05, 0.02) for _ in range(1))
    y = x * mod * edge * 1.6
    for _ in range(14):
        i = rng.integers(0, n - len(gl)); y[i:i + len(gl)] += gl * 0.25
    return y

def gulp():
    a = tone(190, 70, 0.16, 0.05) * 0.9
    b = lp(rng.standard_normal(len(a)), 0.08) * env(len(a), 0.003, 0.04) * 1.5
    return a + b

def slap():
    n = int(0.12 * SR)
    return lp(rng.standard_normal(n), 0.25) * env(n, 0.001, 0.025) * 2.5 + tone(140, 70, 0.12, 0.04) * 0.8

def clink():
    return (tone(2400, 2380, 0.4, 0.09) + 0.6 * tone(3150, 3140, 0.4, 0.07)) * 0.6

def impact():
    # comedy hit for frame 0: low boom + slap + bright 'pop', then a quick rising zip
    boom = tone(110, 42, 0.5, 0.16) * 1.4
    pop_ = tone(1800, 600, 0.06, 0.02) * 0.5
    return boom[:len(boom)] + np.pad(slap() * 1.2, (0, len(boom) - len(slap()))) + np.pad(pop_, (0, len(boom) - len(pop_)))

def sting():
    # 'dun dun DUUN' for the পর্ব ২ card: three brassy low notes (saw-ish harmonics)
    out = np.zeros(int(1.9 * SR))
    for k, (f0, at, d) in enumerate([(98, 0.0, 0.22), (98, 0.28, 0.22), (73.4, 0.6, 1.2)]):
        n = int(d * SR); tt = np.arange(n) / SR
        sig = sum(np.sin(2 * np.pi * f0 * h * tt) / h for h in range(1, 7))
        e = np.minimum(1, tt / 0.01) * np.exp(-tt / (0.12 if k < 2 else 0.6))
        i = int(at * SR); out[i:i + n] += sig * e * 0.5
    return out

def squeak(dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 2600 + 500 * np.sin(2 * np.pi * 7 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 5.5 * tt)))
    return s * 0.25 + lp(rng.standard_normal(n), 0.5) * 0.3

def hiss(dur):
    n = int(dur * SR)
    x = rng.standard_normal(n); x = x - lp(x, 0.3)   # high-passed noise
    edge = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.06 * SR))
    return x * edge * 0.8

# --- hook: hard hit on frame 0, loud teeth chatter + drip + pluck
put(impact() * 0.5, 0.0, -10)                        # cut into the close-up
put(chatter(1.6), 0.05, -13)
put(tone(1400, 520, 0.08, 0.025), 0.15, -20)
put(tone(1300, 480, 0.08, 0.025), 1.45, -22)
put(slap() * 0.4, 0.74, -20)                       # leaf peeled off
put(whoosh(0.4, up=False), 5.62, -22)               # pull back to the wide shot
put(tone(700, 690, 0.25, 0.12) * 0.5, 11.95, -24)   # hollow bucket ring on the cut
put(whoosh(0.35), 15.35, -17)                       # everyone turns
put(pour(1.75), 21.25, -22)
put(tone(320, 150, 0.09, 0.03), 23.68, -18)         # leaf plops into the glass
put(clink(), 24.55, -24)                            # glass handed over
for k in range(3): put(gulp(), 26.62 + k * 0.28, -14)
put(slap(), 27.72, -13)                             # leaf slaps the forehead
put(chatter(0.6), 27.8, -18)
put(whoosh(0.3), 28.3, -20)                         # cut to the board
put(squeak(0.8), 28.6, -20)                         # chalk: "(প্রমাণ সহ)"
put(hiss(0.6), 30.92, -18)                          # kettle steam
put(sting(), 32.5, -9)                              # পর্ব ২ card

def splash():
    n = int(0.9 * SR); tt = np.arange(n) / SR
    body = lp(rng.standard_normal(n), 0.45) * np.minimum(1, tt / 0.004) * np.exp(-tt / 0.22) * 2.2
    thump = tone(95, 45, 0.35, 0.1) * 1.2
    out = body.copy(); out[:len(thump)] += thump
    for _ in range(28):                               # droplets landing after the main hit
        d = tone(rng.uniform(900, 1800), rng.uniform(400, 700), 0.04, 0.012) * rng.uniform(0.2, 0.5)
        i = int(rng.uniform(0.12, 0.8) * SR); out[i:i + len(d)] += d[:n - i]
    return out

def ding():
    return (tone(1568, 1568, 0.9, 0.35) + 0.5 * tone(2093, 2093, 0.9, 0.25)) * 0.6

# --- cold open (absolute times): rule card ding, bucket lift, ঝপাস!, chatter
put(ding(), 0.1, -12, absolute=True)
put(whoosh(0.3), 1.85, -20, absolute=True)
put(whoosh(0.45, up=False), 2.7, -18, absolute=True)          # bucket tips
put(splash(), 4.0 - 56 / 60, -3, absolute=True)              # ঝপাস!
put(chatter(0.9), 4.0 - 56 / 60 + 0.35, -15, absolute=True)

# soft winter-morning bed: low street rumble + a few sparrows, far under the voices
bed = lp(rng.standard_normal(len(voice)), 0.02) * db(-38) * 4
for at in [3.1, 8.7, 13.2, 18.4, 22.9]:
    for j in range(3):
        bed += 0  # placeholder for alignment
        put(tone(4200, 3600, 0.06, 0.02) * 0.5, at + j * 0.09, -36)

mix = voice + sfx + bed
peak = np.max(np.abs(mix))
mix = mix / max(1.0, peak / 0.9)
pre = OUT / 'mix_pre.wav'
with wave.open(str(pre), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
# linear gain to -14 LUFS (loudnorm's dynamic mode ducked the frame-0 hit), then a peak limiter
import re
meas = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(pre), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', meas)[-1])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', f'volume={-14 - I + 0.6:.2f}dB,alimiter=limit=0.85:level=false', '-ar', str(SR), '-ac', '2', str(OUT / 'mix.wav')])
print('wrote', OUT / 'mix.wav')
