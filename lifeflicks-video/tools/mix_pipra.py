# -*- coding: utf-8 -*-
"""পিঁপড়া সাক্ষী mix: voice clips on the 46.6 s timeline + synthesized SFX (no ElevenLabs credits, no music).
Writes out/ep2/mix.wav at -14 LUFS. Times are story seconds (no cold open in this episode).
Run with /usr/bin/python3 (needs numpy + scipy)."""
import pathlib, subprocess, wave, re
import numpy as np
from scipy.signal import lfilter, butter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
DUR = 96.5
OUT = ROOT / 'out' / 'pipra'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(11)

LINES = [('P_L18_KUDDUS_uff', 1.25, -2), ('P_L01_NURU', 3.0, 0), ('P_L02_FAZLU', 6.0, 0), ('P_L03_HABIB', 10.9, 0), ('P_L04_KUDDUS', 16.3, 0),
         ('P_L05_NURU', 19.6, 0), ('P_L06_NURU', 24.1, 0), ('P_L07_FAZLU', 29.2, 0), ('P_L08_NURU', 30.8, 0), ('P_L09_NURU', 37.0, 0),
         ('P_L10_FAZLU', 42.3, 0), ('P_L11_NURU', 47.6, 0), ('P_L12_FAZLU', 53.4, 0), ('P_L13_KUDDUS', 58.2, 0), ('P_L14_NURU', 71.0, 0),
         ('P_L15_KUDDUS', 75.9, 0), ('P_L16_NURU', 80.7, 0), ('P_L18_KUDDUS_uff', 86.95, -4), ('P_L17_NURU', 88.0, 0)]

def load(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def db(x): return 10 ** (x / 20)
def lp(x, fc):
    b, a = butter(2, fc / (SR / 2)); return lfilter(b, a, x)
def hp(x, fc):
    b, a = butter(2, fc / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def noise(d): return rng.standard_normal(int(d * SR))
def add(*xs):
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[:len(x)] += x
    return out
def env(n, a=0.002, d=0.05):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)
def fade(x, a=0.05, b=0.05):
    n = len(x); e = np.ones(n)
    na, nb = int(a * SR), int(b * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nb: e[-nb:] = np.linspace(1, 0, nb)
    return x * e
def tone(f0, f1, dur, decay):
    n = int(dur * SR)
    f = np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, decay)
def harm(f0, dur, decay, nh=6, a=0.004):
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f0 * h * t) / h for h in range(1, nh + 1)) * env(n, a, decay)

voice = np.zeros(int(SR * DUR), np.float32)
for name, at, g in LINES:
    v = load(ROOT / 'public' / 'audio' / 'pipra' / f'{name}.wav')
    if at > 80 and name == 'P_L18_KUDDUS_uff':   # flashback echo of the dark: muffled
        v = lp(v, 2200) * 1.2
    i = int(at * SR)
    voice[i:i + len(v)] += (v * db(g))[:len(voice) - i]

sfx = np.zeros_like(voice)
def put(sig, at, gain_db):
    i = int(at * SR)
    n = min(len(sig), len(sfx) - i)
    if n > 0: sfx[i:i + n] += sig[:n] * db(gain_db)

# ---- building blocks ----
def slap():
    n = int(0.14 * SR)
    return lp(noise(0.14), 3500) * env(n, 0.0008, 0.03) * 2.4 + tone(150, 70, 0.14, 0.05) * 0.9
def impact():
    boom = tone(110, 40, 0.55, 0.17) * 1.4
    s = slap() * 1.3
    out = boom.copy(); out[:len(s)] += s
    return out
def brass():
    # heroic "ট্যাঁ!": bright saw chord with a quick swell, then decay
    n = int(0.7 * SR); t = np.arange(n) / SR
    sig = sum(sum(np.sin(2 * np.pi * f0 * h * t) / h for h in range(1, 9)) for f0 in (233.1, 293.7, 349.2))
    e = np.minimum(1, t / 0.02) * np.exp(-t / 0.32)
    return lp(sig * e * 0.3, 4200)
def pfft():
    n = int(0.45 * SR)
    x = bp(noise(0.45), 600, 5000) * env(n, 0.004, 0.12) * 2.2
    return add(x, tone(240, 120, 0.2, 0.05) * 0.4)
def doom():
    return add(harm(55, 1.6, 0.6, 5, 0.01) * 0.9, tone(82, 60, 1.2, 0.5) * 0.4)
def boop(f0=900, f1=1500):
    return tone(f0, f1, 0.09, 0.03) * 0.8
def ding(f=1568):
    return (tone(f, f, 0.9, 0.3) + 0.5 * tone(f * 1.335, f * 1.335, 0.9, 0.22)) * 0.6
def murmur(d):
    x = bp(noise(d), 250, 1400)
    am = lp(np.abs(noise(d)), 6) * 6
    return fade(x * (0.4 + am), 0.3, 0.3) * 0.5
def quack():
    n = int(0.22 * SR); t = np.arange(n) / SR
    f = 520 + 120 * np.sin(2 * np.pi * 9 * t)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    return bp(s, 500, 2600) * env(n, 0.01, 0.08) * 1.4
def whoosh(d, up=True):
    x = noise(d)
    fc = np.linspace(400, 3000, len(x)) if up else np.linspace(3000, 400, len(x))
    y = np.concatenate([lp(x[i:i + 2400], fc[i]) for i in range(0, len(x), 2400)])[:len(x)]
    return y * np.sin(np.linspace(0, np.pi, len(x))) ** 2 * 2.0
def thud():
    return add(tone(120, 55, 0.25, 0.06) * 1.2, lp(noise(0.08), 900) * env(int(0.08 * SR), 0.001, 0.02) * 1.5)
def rustle(d):
    x = hp(noise(d), 2500)
    am = (np.abs(lp(noise(d), 30)) * 8).clip(0, 1)
    return fade(x * am, 0.02, 0.15) * 0.8
def splash(d=0.9, deep=1.0):
    n = int(d * SR); tt = np.arange(n) / SR
    body = lp(noise(d), 2600 / deep) * np.minimum(1, tt / 0.004) * np.exp(-tt / (0.22 * deep)) * 2.4
    thump = tone(90 / deep, 38 / deep, 0.45 * deep, 0.12 * deep) * 1.4
    out = body.copy(); out[:len(thump)] += thump[:n]
    for _ in range(int(30 * deep)):
        dd = tone(rng.uniform(700, 1700), rng.uniform(350, 650), 0.04, 0.012) * rng.uniform(0.2, 0.5)
        i = int(rng.uniform(0.12, d - 0.05) * SR); out[i:i + len(dd)] += dd[:n - i]
    return out
def lap():
    n = int(0.5 * SR); tt = np.arange(n) / SR
    return add(lp(noise(0.5), 900) * np.sin(np.pi * tt / 0.5) ** 2 * 1.6, tone(300, 180, 0.1, 0.03) * 0.2)
def flaps(d):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.05:
        b = bp(noise(0.05), 200, 1800) * env(int(0.05 * SR), 0.002, 0.012) * 2
        i = int(t * SR); out[i:i + len(b)] += b[:len(out) - i]
        t += 0.085 + rng.uniform(-0.01, 0.01)
    return out
def chatter(d):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.02:
        n = int(0.006 * SR)
        c = np.diff(np.concatenate([[0], rng.standard_normal(n) * env(n, 0.0005, 0.0015)]))
        i = int(t * SR); out[i:i + n] += c[:len(out) - i]
        t += 0.05 + rng.uniform(-0.012, 0.012)
    return out
def drip():
    return tone(1500, 600, 0.07, 0.02) * 0.6
def chant_word(t0, out):
    # one crowd shout "কুদ-দুস!": two noisy vowel bursts (u / u) with formants, many voices
    for syl, (dt, dur, f1, f2) in enumerate([(0.0, 0.16, 350, 900), (0.2, 0.26, 330, 850)]):
        n = int(dur * SR)
        src = np.zeros(n)
        for v in range(10):
            f0 = rng.uniform(110, 220); tt = np.arange(n) / SR
            src += np.sign(np.sin(2 * np.pi * f0 * tt + rng.uniform(0, 6))) * rng.uniform(0.5, 1)
        s = bp(src, f1 * 0.7, f1 * 1.3) + 0.6 * bp(src, f2 * 0.8, f2 * 1.2) + 0.3 * hp(noise(dur), 3000)
        e = np.minimum(1, np.arange(n) / (0.012 * SR)) * np.exp(-np.arange(n) / ((0.08 if syl == 0 else 0.14) * SR))
        i = int((t0 + dt) * SR); out[i:i + n] += (s * e * 0.12)[:len(out) - i]
def sneeze():
    inh = fade(bp(noise(0.3), 800, 3500) * np.linspace(0.2, 1, int(0.3 * SR)) * 0.6, 0.02, 0.02)
    burst = add(bp(noise(0.35), 500, 6000) * env(int(0.35 * SR), 0.004, 0.09) * 2.6, tone(420, 300, 0.25, 0.08) * 0.8)
    out = np.zeros(int(0.7 * SR)); out[:len(inh)] += inh; i = int(0.3 * SR); out[i:i + len(burst)] += burst
    return out
def drone(d):
    t = np.arange(int(d * SR)) / SR
    x = (np.sin(2 * np.pi * 49 * t) + 0.5 * np.sin(2 * np.pi * 73.4 * t) + 0.25 * np.sin(2 * np.pi * 98 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t))
    return fade(x * 0.35, 0.4, 0.5)
def sting():
    out = np.zeros(int(1.9 * SR))
    for k, (f0, at, d) in enumerate([(98, 0.0, 0.22), (98, 0.28, 0.22), (73.4, 0.6, 1.2)]):
        n = int(d * SR); tt = np.arange(n) / SR
        sig = sum(np.sin(2 * np.pi * f0 * h * tt) / h for h in range(1, 7))
        e = np.minimum(1, tt / 0.01) * np.exp(-tt / (0.12 if k < 2 else 0.6))
        i = int(at * SR); out[i:i + n] += sig * e * 0.5
    return out
def tom(f=110):
    return add(tone(f, f * 0.6, 0.4, 0.12) * 1.2, lp(noise(0.03), 1500) * env(int(0.03 * SR), 0.001, 0.008))


def click():
    return add(hp(noise(0.02), 2000) * env(int(0.02 * SR), 0.0005, 0.004) * 2.5, tone(900, 300, 0.05, 0.01) * 0.6)
def clink(f=2600):
    return add(tone(f, f, 0.5, 0.12), 0.6 * tone(f * 1.48, f * 1.48, 0.4, 0.08)) * 0.5
def pour(d):
    return fade(hp(noise(d), 3000) * (0.6 + 0.4 * np.abs(lp(noise(d), 20)) * 4).clip(0, 1.5), 0.03, 0.08) * 0.7
def swipe(d=0.35):
    return fade(bp(noise(d), 900, 4000) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 1.5 * 1.6, 0.01, 0.05)
def ticks(d, rate=0.07, lvl=0.5):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.02:
        b = hp(noise(0.006), 4000) * env(int(0.006 * SR), 0.0003, 0.0015) * lvl * rng.uniform(0.5, 1)
        i = int(t * SR); out[i:i + len(b)] += b[:len(out) - i]
        t += rate * rng.uniform(0.6, 1.4)
    return out
def sniff():
    n = int(0.22 * SR)
    return bp(noise(0.22), 1500, 6000) * np.sin(np.linspace(0, np.pi, n)) ** 2 * 1.3
def slurp():
    n = int(0.4 * SR); t = np.arange(n) / SR
    f = 300 + 500 * t / 0.4
    return add(bp(noise(0.4), 600, 2500) * np.sin(np.pi * t / 0.4) * 1.0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.4) * 0.25)
def heart():
    return add(tone(60, 45, 0.15, 0.05) * 1.4, tone(55, 40, 0.15, 0.05) * 1.0)
def pop_():
    return add(tone(500, 1400, 0.08, 0.03), bp(noise(0.05), 1000, 5000) * env(int(0.05 * SR), 0.001, 0.01))
def crow():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 620 - 180 * t / 0.45
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return bp(saw, 600, 3000) * np.minimum(1, t / 0.02) * np.exp(-t / 0.2) * 1.1
def scratch():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 1800 * (1 - t / 0.35) + 200
    return bp(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * noise(0.35), 300, 4000) * np.exp(-t / 0.15) * 0.9
def clap():
    return bp(noise(0.06), 900, 5000) * env(int(0.06 * SR), 0.001, 0.015) * 2.0
def cricket(d):
    t = np.arange(int(d * SR)) / SR
    gate = (np.sin(2 * np.pi * 28 * t) > 0.3) * (np.sin(2 * np.pi * 0.9 * t) > 0)
    return np.sin(2 * np.pi * 4600 * t) * gate * 0.25

# ---- hook: note under the jar, load-shedding ----
put(rustle(0.3), 0.25, -20)
put(click(), 0.75, -6); put(tone(120, 40, 0.5, 0.15), 0.76, -12)          # "কট!" power off
put(rustle(0.45), 0.85, -12)                                               # খসখস (polythene)
put(clink(2400), 1.08, -10); put(clink(3100), 1.2, -14); put(tom(300), 1.1, -14)   # ঠকঠক jar knocked
put(pour(0.45), 1.12, -14)                                                 # sugar spills
put(swipe(0.3), 1.8, -12); put(swipe(0.3), 2.05, -14)                      # ঘষঘষ (gamcha wipes)
put(click(), 2.4, -6); put(impact(), 2.42, -8); put(whoosh(0.3), 2.3, -18)  # lights on + crash zoom
put(sting(), 3.0, -14)
# ---- suspects ----
for s0 in (5.85, 10.8, 14.85, 16.25): put(pop_(), s0 + 0.08, -16)
put(chatter(1.2), 14.9, -16)                                              # Rahim's teeth chatter
# ---- witness ----
for s0 in (19.45, 19.62, 19.79): put(tom(320), s0, -14)                     # Mama taps the crack
put(ticks(2.4, 0.05, 0.4), 21.6, -14)
put(sniff(), 32.3, -12); put(sniff(), 32.75, -12); put(boop(900, 1500), 32.35, -20)
put(slurp(), 34.15, -12)
for s0 in (35.12, 35.47, 35.82, 36.22): put(thud(), s0, -10)
# ---- scent trail ----
put(ticks(2.0, 0.06, 0.4), 37.0, -16)
for k in range(8): put(tone(1200 + k * 160, 1200 + k * 160, 0.18, 0.06) * 0.6, 39.5 + k * 0.22, -22)   # trail lights up
put(ticks(2.9, 0.06, 0.45), 41.3, -15)
put(ding(1760), 42.3, -16)                                                 # map pin
put(drone(1.5), 44.2, -18)
for s0 in (44.35, 44.85, 45.35): put(heart(), s0, -8)
put(swipe(0.3), 46.1, -8); put(ticks(1.2, 0.03, 0.6), 46.25, -12)          # the wipe, ants scatter
put(whoosh(0.35, up=False), 47.4, -16); put(doom(), 47.5, -12)
# ---- hop ----
for k in range(13): put(thud() * 0.6, 53.3 + 0.35 * k + 0.17, -16)
put(ticks(4.6, 0.05, 0.4), 53.4, -18)
# ---- retrace ----
put(ticks(4.0, 0.05, 0.45), 62.0, -15)
for k in range(8): put(tone(1200 + k * 160, 1200 + k * 160, 0.16, 0.05) * 0.6, 62.35 + k * 0.15, -22)
for s0 in (63.77, 64.05, 64.35, 64.64): put(tom(520), s0, -12)            # টুক, past each hand
put(drone(2.6), 66.0, -16); put(ticks(2.6, 0.06, 0.35), 66.0, -18)
put(flaps(0.75), 68.95, -14)                                              # gamcha shaken
put(pour(0.4), 69.0, -16); put(whoosh(0.3, up=False), 69.1, -20); put(rustle(0.15), 69.5, -16)
put(crow(), 70.2, -16)
# ---- claim, dance, pocket ----
put(brass(), 75.75, -12)
t = 82.1
while t < 87.5:
    put(tom(130), t, -14); put(clap(), t + 0.29, -16); t += 0.58
put(ticks(1.4, 0.05, 0.4), 84.2, -16)
put(pop_(), 85.6, -10); put(whoosh(0.4), 85.6, -18); put(thud(), 86.1, -10); put(pour(0.35), 86.12, -16)
put(whoosh(0.5, up=False), 86.45, -14)
put(clink(2400), 86.98, -14); put(pour(0.35), 86.9, -18)
put(scratch(), 87.6, -8)
put(sting(), 90.5, -10)
put(ticks(5.5, 0.06, 0.4), 90.9, -18)

# night bed: low rumble + crickets (paused while the lights are out)
bed = lp(noise(DUR), 120) * 0.25
cr = cricket(DUR); cr[int(0.75 * SR):int(2.4 * SR)] = 0
mix = voice + sfx + bed[:len(voice)] * db(-30) + cr[:len(voice)] * db(-36)

pre = OUT / 'mix_pre.wav'
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 0.9)
with wave.open(str(pre), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
meas = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(pre), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', meas)[-1])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', f'volume={-14 - I + 0.6:.2f}dB,alimiter=limit=0.85:level=false', '-ar', str(SR), '-ac', '2', str(OUT / 'mix.wav')])
print('wrote', OUT / 'mix.wav', 'pre-gain LUFS', I)
