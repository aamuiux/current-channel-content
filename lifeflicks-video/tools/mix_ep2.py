# -*- coding: utf-8 -*-
"""পর্ব ২ mix: voice clips on the 46.6 s timeline + synthesized SFX (no ElevenLabs credits, no music).
Writes out/ep2/mix.wav at -14 LUFS. Times are story seconds (no cold open in this episode).
Run with /usr/bin/python3 (needs numpy + scipy)."""
import pathlib, subprocess, wave, re
import numpy as np
from scipy.signal import lfilter, butter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
DUR = 46.6
OUT = ROOT / 'out' / 'ep2'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(11)

LINES = [('E2_L01_KUDDUS', 0.2, 0), ('E2_L02_KUDDUS', 4.95, 0), ('E2_L03_NUSRAT', 8.2, 0), ('E2_L04_NUSRAT', 16.0, 0),
         ('E2_L05_KUDDUS', 20.0, -3), ('E2_L06_NUSRAT', 22.0, 0), ('E2_L07_KUDDUS', 24.65, 0), ('E2_L08_FAZLU', 26.45, 0),
         ('E2_L09_KUDDUS', 29.3, 0), ('E2_L10_NUSRAT', 32.85, 0), ('E2_L11_NURU', 35.5, 0)]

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
    v = load(ROOT / 'public' / 'audio' / 'ep2' / f'{name}.wav')
    if name == 'E2_L09_KUDDUS':          # scream through a thumb-covered phone mic: a little muffled
        v = lp(v, 3200) * 1.15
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

# ---- hook (stall) ----
put(impact(), 0.0, -6)                    # board slap on frame 0
put(brass(), 0.1, -12)                    # heroic "ট্যাঁ!"
put(pfft(), 2.71, -8)                     # Fazlu's tea spray at "পুকুরে"
put(boop(1200, 700), 2.95, -24)
# ---- plan ----
put(whoosh(0.35, up=False), 4.6, -22)
put(doom(), 4.75, -9)
for s in (5.2, 5.8, 6.4): put(boop(), s, -20)
put(splash(0.35, 0.5), 6.2, -28)
put(lap() * 0.6, 6.95, -26)
put(boop(1400, 2200), 7.35, -22)          # thumbs-up
# ---- pond / live ----
put(ding(1760), 7.8, -12)                 # live starts "টিং!"
for a, b in [(7.8, 11.2), (12.2, 19.6), (22.0, 22.6), (23.15, 26.3), (31.4, 32.45)]:
    put(murmur(b - a), a, -28)
for s in (9.1, 9.35, 13.7): put(quack(), s, -28)
for i, s in enumerate((15.65, 16.05, 16.45)): put(tone(1800 + i * 300, 1800 + i * 300, 0.25, 0.07), s, -14)
put(murmur(1.2) * 2, 15.7, -22)           # crowd gasps at 5K
put(tone(3200, 4200, 0.3, 0.1) * 0.5, 16.6, -22); put(tone(4200, 5200, 0.3, 0.1) * 0.5, 16.72, -24)   # greedy sparkle
put(whoosh(0.3), 18.55, -20)
put(thud(), 19.0, -12); put(rustle(0.5), 19.0, -20)    # brick lands in the bush: "ঠক"
put(whoosh(0.25), 19.15, -22)
put(splash(0.4, 0.45), 19.5, -22)                     # mug plops in
# chant "কুদ্দুস! কুদ্দুস!" (drowns Kuddus's whisper)
ch = np.zeros(int(2.6 * SR))
for k in range(5): chant_word(k * 0.5, ch)
put(ch * 3.5, 19.65, -4)
put(murmur(2.4) * 1.5, 19.65, -22)
put(tone(520, 820, 0.18, 0.08), 22.65, -24)            # Mama's eyebrow
# ---- dive + count ----
put(whoosh(0.8), 24.35, -22)
put(brass() * 0.6, 24.6, -20)
for s in (26.45, 27.38): put(tom(), s, -14)
put(tom(160), 28.47, -10)
# ---- black ----
put(lp(noise(0.12), 500) * env(int(0.12 * SR), 0.002, 0.04) * 2, 28.47, -14)   # thumb on the mic
put(splash(1.6, 1.8), 28.9, -1)                        # deep heavy "ঝপাস!"
for s in (29.9, 30.5, 31.1): put(lap(), s, -18)
put(flaps(0.9), 29.55, -22)
for s in (29.6, 29.82, 30.1): put(quack(), s, -18)
# ---- ripple ----
put(lap(), 31.6, -22); put(lap(), 32.1, -24)
# ---- caught ----
put(chatter(5.4), 32.5, -15)
t = 32.6
while t < 38.0:
    put(drip(), t, -26); t += 0.42 + rng.uniform(-0.08, 0.08)
put(whoosh(0.35), 34.9, -24)                           # Mama turns the phone
# ---- sneeze + fall ----
put(sneeze(), 38.0, -6)
put(whoosh(0.35, up=False), 38.48, -16)
put(splash(0.7, 0.8), 38.83, -5)                       # "ছপাৎ!"
put(thud(), 38.83, -10)
# ---- 99% ----
put(ding(2349), 39.72, -12)                            # notification "পিং"
put(drone(2.2), 39.75, -16)
put(sting(), 41.9, -5)

# winter-morning bed under everything: low rumble + sparrows at the stall
bed = lp(noise(DUR), 120) * 0.25
for s in (1.5, 5.5, 32.9, 36.6):
    for j in range(3): put(tone(4200, 3600, 0.06, 0.02) * 0.5, s + j * 0.09, -34)

mix = voice + sfx + bed[:len(voice)] * db(-30)
pre = OUT / 'mix_pre.wav'
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 0.9)
with wave.open(str(pre), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
meas = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(pre), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', meas)[-1])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', f'volume={-14 - I + 0.6:.2f}dB,alimiter=limit=0.85:level=false', '-ar', str(SR), '-ac', '2', str(OUT / 'mix.wav')])
print('wrote', OUT / 'mix.wav', 'pre-gain LUFS', I)
