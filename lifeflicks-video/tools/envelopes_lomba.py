# -*- coding: utf-8 -*-
"""Per-frame (60fps) mouth-open envelope for each voice clip -> src/env-lomba.json (পিঁপড়া সাক্ষী)"""
import json, pathlib, subprocess
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
FPS = 60
env = {}
for wav in sorted((ROOT / 'public' / 'audio' / 'lomba').glob('LC_*.wav')):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(wav), '-f', 's16le', '-ac', '1', '-ar', '48000', '-'])
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 48000 // FPS
    n = len(x) // hop + 1
    rms = np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(rms + 1e-9)
    v = np.clip((db + 42) / 26, 0, 1)            # -42 dB closed .. -16 dB wide open
    v = np.convolve(v, [0.25, 0.5, 0.25], 'same')
    env[wav.stem] = [round(float(a), 2) for a in v]
(ROOT / 'src' / 'env-lomba.json').write_text(json.dumps(env), encoding='utf-8')
print({k: len(v) for k, v in env.items()})
