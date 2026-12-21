# -*- coding: utf-8 -*-
"""লম্বা চোর mix: voice clips on the 46.6 s timeline + synthesized SFX (no ElevenLabs credits, no music).
Writes out/ep2/mix.wav at -14 LUFS. Times are story seconds (no cold open in this episode).
Run with /usr/bin/python3 (needs numpy + scipy)."""
import pathlib, subprocess, wave, re
import numpy as np
from scipy.signal import lfilter, butter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
DUR = 81.0
OUT = ROOT / 'out' / 'lomba'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(11)

LINES = [('LC_L01_FAZLU', 0.3, 0), ('LC_L02_NURU', 3.0, 0), ('LC_L03_FAZLU', 5.0, 0), ('LC_L04_FAZLU', 8.9, 0), ('LC_L05_AMMA', 13.2, -1),
         ('LC_L06_FAZLU', 17.4, 0), ('LC_L07_HABIB', 20.8, 0), ('LC_L08_HABIB', 24.6, 0), ('LC_L09_NURU', 27.0, 0), ('LC_L10_FAZLU', 28.2, 0),
         ('LC_L11_NUSRAT', 30.2, 0), ('LC_L12_FAZLU', 37.0, 0), ('LC_L13_NUSRAT', 40.2, 0), ('LC_L14_NUSRAT', 45.6, 0), ('LC_L15_FAZLU', 49.8, 0),
         ('LC_L16_NURU', 51.2, 0), ('LC_L17_FAZLU', 53.3, 0), ('LC_L18_FAZLU', 57.2, 0), ('LC_L19_UNCLE', 64.4, 0), ('LC_L20_NURU', 72.2, 0)]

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
    v = load(ROOT / 'public' / 'audio' / 'lomba' / f'{name}.wav')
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


def chalk(d=0.5):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.08:
        b = bp(noise(0.07), 2500, 7000) * np.sin(np.linspace(0, np.pi, int(0.07 * SR))) * 1.2
        i = int(t * SR); out[i:i + len(b)] += b[:len(out) - i]; t += 0.11
    return out
def snore(d):
    t = np.arange(int(d * SR)) / SR
    am = np.clip(np.sin(2 * np.pi * 0.45 * t), 0, 1) ** 2
    return lp(noise(d), 500) * am * 1.5 + np.sin(2 * np.pi * 70 * t) * am * 0.3
def bell():
    return add(tone(2650, 2650, 0.5, 0.12), 0.7 * tone(3420, 3420, 0.45, 0.1), 0.4 * tone(5300, 5300, 0.3, 0.06)) * 0.6
def rattle(d):
    return ticks(d, 0.045, 0.7) + lp(noise(d), 300) * 0.3
def rooster():
    out = np.zeros(int(1.3 * SR))
    for k, (f0, f1, at, dd) in enumerate([(600, 900, 0.0, 0.18), (900, 1100, 0.2, 0.2), (1100, 750, 0.42, 0.6)]):
        n = int(dd * SR); tt = np.arange(n) / SR
        fr = np.linspace(f0, f1, n)
        saw = 2 * ((np.cumsum(fr) / SR) % 1) - 1
        sig = bp(saw, 500, 3500) * np.minimum(1, tt / 0.02) * np.exp(-tt / (dd * 0.8))
        i = int(at * SR); out[i:i + n] += sig[:len(out) - i]
    return out * 0.8
def puff():
    return add(tone(300, 700, 0.25, 0.1) * 0.5, bp(noise(0.25), 400, 1800) * env(int(0.25 * SR), 0.01, 0.08))
def creak():
    return tone(260, 140, 0.35, 0.15) * 0.6 + bp(noise(0.35), 200, 900) * env(int(0.35 * SR), 0.01, 0.12) * 0.5

# ---- hook ----
put(impact(), 0.02, -10); put(whoosh(0.3), 0.0, -18)
put(chalk(0.5), 3.1, -14)
for s0 in (5.35, 6.55): put(tom(300), s0, -14)                      # tapping the marks
put(ding(1760), 8.85, -16)                                         # phone
put(boop(1200, 1800), 13.15, -16)                                  # voice message starts
put(boop(900, 500), 16.95, -12)                                    # cut off
put(whoosh(0.3), 17.2, -16); put(splash(0.3, 0.35), 17.75, -22)    # biscuit falls in the tea
put(snore(2.6), 20.8, -18)
put(chalk(0.5), 23.7, -14); put(boop(700, 1300), 24.6, -20)
put(chalk(0.5), 26.0, -14); put(doom(), 27.0, -12)
put(drone(1.9), 28.15, -18)
put(rustle(0.5), 30.1, -20)
for s0 in (32.4, 33.3, 34.2): put(creak(), s0, -14)                # cushions squashed
for s0 in (41.4, 41.9, 42.4): put(puff(), s0, -14)                 # cushions puff back up
put(whoosh(0.6), 45.5, -16)
for k in range(10): put(tone(900 + k * 120, 900 + k * 120, 0.15, 0.05) * 0.6, 46.4 + k * 0.12, -22)   # astronaut stretches
put(ding(2349), 49.8, -16)
put(rustle(1.6), 51.3, -24)                                        # cup wiping
put(boop(800, 1600), 53.4, -18)
# ---- dawn ----
put(rooster(), 56.45, -14)
put(rattle(3.6), 56.4, -18)
put(thud(), 57.95, -8); put(creak(), 58.0, -14)                    # pothole bump
put(chalk(0.5), 61.6, -14)
put(ding(2093), 62.4, -10)                                         # টিং!
put(bell(), 63.7, -12); put(bell(), 63.95, -12)                    # bicycle bell
put(rattle(2.2), 63.5, -18)
put(whoosh(0.5, up=False), 69.0, -14)
put(ding(1047), 70.2, -20); put(ding(1319), 70.45, -22)            # soft chime as they look at each other
put(sting(), 76.3, -12)

# evening bed for day 1, birds for the dawn part
bed = lp(noise(DUR), 120) * 0.25
mix = voice + sfx + bed[:len(voice)] * db(-30)
for s0 in (56.8, 58.4, 60.5, 63.0, 66.2, 70.8, 73.5, 77.0):
    for j in range(3):
        i = int((s0 + j * 0.09) * SR); c = tone(4200, 3600, 0.06, 0.02) * 0.5 * db(-30)
        mix[i:i + len(c)] += c[:len(mix) - i]


pre = OUT / 'mix_pre.wav'
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 0.9)
with wave.open(str(pre), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
meas = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(pre), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', meas)[-1])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', f'volume={-14 - I + 0.6:.2f}dB,alimiter=limit=0.85:level=false', '-ar', str(SR), '-ac', '2', str(OUT / 'mix.wav')])
print('wrote', OUT / 'mix.wav', 'pre-gain LUFS', I)
