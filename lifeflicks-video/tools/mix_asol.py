# -*- coding: utf-8 -*-
"""আসল মেয়ে না mix: voice + synthesized SFX (no ElevenLabs credits, no music) -> out/asol/mix.wav at -14 LUFS.
Line starts and the shared moments are read from src/timelineAsol.ts, so picture and sound cannot drift apart.
Run with /usr/bin/python3 (needs numpy + scipy)."""
import pathlib, subprocess, wave, re
import numpy as np
from scipy.signal import lfilter, butter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
TL = (ROOT / 'src' / 'timelineAsol.ts').read_text(encoding='utf-8')
LINES = [(a, float(b)) for a, b in re.findall(r"L\('(AM_L\d+_\w+)', ([\d.]+),", TL)]
SH = {k: (float(a), float(b)) for k, a, b in re.findall(r"^  (\w+): \[([\d.]+), ([\d.]+)\]", TL, re.M)}
NAMES = [float(x) for x in re.search(r'NAMES = \[([^\]]+)\]', TL).group(1).split(',')]
K = {k: float(v) for k, v in re.findall(r"([A-Z][A-Z0-9]+) = ([\d.]+)", TL)}
DUR = float(re.search(r"TOTAL = T\(([\d.]+)\)", TL).group(1))
assert len(LINES) == 24  # 21 clips, the ban plays four times
OUT = ROOT / 'out' / 'asol'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(11)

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
for name, at in LINES:
    v = load(ROOT / 'public' / 'audio' / 'asol' / f'{name}.wav')
    i = int(at * SR)
    voice[i:i + len(v)] += v[:len(voice) - i]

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

def bubbles(d, n):
    out = np.zeros(int(d * SR))
    for _ in range(n):
        f0 = rng.uniform(260, 700); b = tone(f0, f0 * 1.8, 0.09, 0.03) * rng.uniform(0.3, 0.8)
        i = int(rng.uniform(0, d - 0.1) * SR); out[i:i + len(b)] += b
    return out
def trickle(d):
    x = bp(noise(d), 900, 4500) * (0.5 + 0.5 * np.abs(lp(noise(d), 14)) * 5).clip(0, 1.4)
    return fade(x + bubbles(d, int(14 * d)) * 0.5, 0.05, 0.25) * 0.5
def sizzle(d):
    return fade(hp(noise(d), 4500) * np.exp(-np.arange(int(d * SR)) / SR / 0.18), 0.002, 0.05)

def bark():
    n = int(0.17 * SR); t = np.arange(n) / SR
    f = 520 * np.exp(-t / 0.12) + 170
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return add(bp(saw, 350, 2400), bp(noise(0.17), 500, 2500) * 0.5) * np.minimum(1, t / 0.006) * np.exp(-t / 0.05) * 1.8
def pant(d):
    t = np.arange(int(d * SR)) / SR
    return fade(bp(noise(d), 900, 3200) * np.clip(np.sin(2 * np.pi * 3.6 * t), 0, 1) ** 2, 0.05, 0.1) * 0.5
def boil(d):
    return fade(lp(noise(d), 500) * 0.35 + bubbles(d, int(16 * d)) * 0.8, 0.05, 0.15)
def tick():
    return add(hp(noise(0.02), 2500) * env(int(0.02 * SR), 0.0004, 0.004) * 2.2, tone(1900, 1500, 0.06, 0.012) * 0.8)
def ringtone(d):
    t = np.arange(int(d * SR)) / SR
    f = np.where((t * 9).astype(int) % 2, 1175, 1480)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5, 0.01, 0.03)
def meow():
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 560 + 260 * np.sin(np.pi * t / 0.42)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return bp(saw, 600, 2800) * np.sin(np.pi * t / 0.42) ** 0.7 * 0.7
def crowd(d):
    # a few people laughing behind Fazlu: pulsed vowel buzz, no words
    n = int(d * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for v in range(5):
        f0 = rng.uniform(120, 260); rate = rng.uniform(4.4, 5.8); ph = rng.uniform(0, 6)
        src = 2 * ((np.cumsum(f0 * (1 + 0.06 * np.sin(2 * np.pi * rate * t + ph))) / SR) % 1) - 1
        out += bp(src + 0.4 * noise(d), 500, 1500) * np.clip(np.sin(2 * np.pi * rate * t + ph), 0, 1) ** 1.5
    return fade(out * 0.35, 0.15, 0.5)
def steps(n, gap=0.2):
    out = np.zeros(int((n * gap + 0.2) * SR))
    for k in range(n):
        b = lp(noise(0.06), 700) * env(int(0.06 * SR), 0.001, 0.015) * 1.6; i = int(k * gap * SR); out[i:i + len(b)] += b
    return out

st = lambda k: SH[k][0]
# ---- hook: four heads, the third one barks ----
for i, t0 in enumerate(NAMES): put(pop_(), t0, -13); 
put(bark(), NAMES[2] + 0.62, -12); put(boil(4.2), 0, -24)
# ---- stall ----
put(whoosh(0.25, up=False), st('sulk') - 0.02, -18); put(thud(), st('sulk') + 0.28, -9); put(creak(), st('sulk') + 0.3, -20); put(sniff(), st('sulk') + 0.62, -15); put(sniff(), st('sulk') + 0.9, -17)
for k in (0, 0.2, 0.55): put(boop(800 + k * 700, 1200 + k * 900), st('count') + k, -20)
put(whoosh(0.3), st('montu') - 0.02, -17); put(pant(0.95), st('montu') + 0.05, -14); put(ding(1568), st('montu') + 0.97, -15); put(bark(), st('montu') + 2.45, -13)
put(cricket(0.4), st('laugh') + 0.02, -28)
put(pfft(), K['SPRAY'] - 0.03, -11); put(crowd(2.4), K['SPRAY'] + 0.5, -21); put(rustle(0.3), K['SPRAY'] + 0.5, -20)
put(add(thud() * 0.3, clink(2300)), st('mitu') + 0.6, -14)
put(ding(1319), 20.38, -24)                                                  # his eyes go to the photo
# ---- kitchen: the same slap of the cut every time ----
for k in ('b6', 'b12', 'b18', 'b20'): put(tick(), st(k), -17); put(whoosh(0.18), st(k) - 0.09, -20)
put(boil(SH['freeze'][1] - st('b6') - 0.02), st('b6'), -22)
put(boil(1.1), st('freeze') + 0.05, -9)                                      # only the pot
put(steps(3, 0.17), st('b6') + 0.1, -16); put(steps(3, 0.17), st('b12') + 0.1, -16); put(steps(3, 0.17), st('b18') + 0.1, -16)
put(steps(2, 0.22), st('b4') + 0.08, -13); put(scratch(), 32.56, -14)
# ---- everyone laughs ----
put(tom(160), st('both') + 0.1, -16)
put(crowd(3.6), st('burst') + 0.15, -17); put(whoosh(0.3, up=False), K['TOPPLE'], -15); put(add(impact() * 0.8, creak()), K['TOPPLE'] + 0.33, -13); put(rattle(0.7), K['TOPPLE'] + 0.36, -20)
put(ringtone(0.42), st('phoneH') + 0.03, -17)
put(boop(700, 420), 43.05 + 0.98, -19); put(boop(620, 380), 43.05 + 2.2, -19)
put(cricket(0.6), st('stare') + 0.03, -24)
# ---- the drawer ----
put(whoosh(0.3), st('find') - 0.02, -20)
put(add(creak() * 1.2, lp(noise(0.35), 700)[:int(0.35 * SR)] * 0.5), st('drawer') + 0.02, -12); put(thud(), st('drawer') + 0.33, -15)
put(swipe(0.25), K['GRAB'], -13); put(slap(), K['GRAB'] + 0.24, -16); put(rustle(0.35), K['GRAB'] + 0.3, -15); put(quack(), K['GRAB'] + 0.7, -15)
put(whoosh(0.2), st('kutta'), -18); put(pop_(), st('cat') + 0.12, -12); put(bark(), st('cat') + 1.32, -17); put(meow(), 57.95 + 0.0, -17)
# ---- the call ----
put(ringtone(0.6), st('ring') + 0.02, -12); put(swipe(0.2), st('call') - 0.03, -18); put(bark(), 59.0 + 2.08, -15)
put(rustle(0.4), st('go') + 1.25, -19); put(steps(5, 0.42), st('sabdhan') + 0.2, -20)
for k in range(5): put(swipe(0.2) * 0.4, st('sabdhan') + 0.25 + k * 0.62, -24)      # cloth on the glass; stops when she asks
put(whoosh(0.6), st('photo') + 0.2, -24); put(add(ding(1047), ding(1319) * 0.6), st('photo') + 0.95, -19)
put(add(ding(1319), ding(1568) * 0.6), st('soft') + 0.05, -24)
# ---- the ledger ----
put(swipe(0.3), st('ledger') - 0.02, -14); put(thud(), st('ledger') + 0.2, -12); put(sting() * 0.6, 80.22, -14)
put(pop_(), st('cta') + 0.05, -15); put(pop_(), st('cta') + 0.2, -15); put(ding(1760), st('cta') + 0.67, -20)
put(bark(), K['RUN'], -9); put(bark(), K['RUN'] + 0.27, -10); put(steps(7, 0.13), K['RUN'] + 0.2, -15); put(whoosh(0.5), K['RUN'] + 0.95, -20)

bed = lp(noise(DUR), 120) * 0.25
mix = voice + sfx + bed[:len(voice)] * db(-30)
for s0 in (6.9, 17.0, 37.2, 49.0, 64.6, 69.9, 76.0):
    for j in range(3):
        i = int((s0 + j * 0.09) * SR); c = tone(4200, 3600, 0.06, 0.02) * 0.5 * db(-32)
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
