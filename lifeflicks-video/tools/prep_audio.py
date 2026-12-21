# -*- coding: utf-8 -*-
"""Trim, split and level the ElevenLabs takes (one take per line, never regenerated).
Writes public/audio/*.wav and src/audio.json with each clip's duration."""
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'audio' / 'raw'
OUT = ROOT / 'public' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)

TRIM = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse')

# name, source, (start, end) slice in the raw file or None
CLIPS = [
    ('L01_NURU', 'L01_NURU.mp3', None),
    ('L02_KUDDUS', 'L02_KUDDUS.mp3', None),
    ('L03_FAZLU', 'L03_FAZLU.mp3', None),
    ('L04_HABIB', 'L04_HABIB.mp3', None),
    ('L05_KUDDUS', 'L05b_KUDDUS.mp3', None),       # v3: "কোন্ পানি"
    ('L06a_NURU', 'L06_NURU.mp3', (0.0, 1.06)),   # "ঠিক।"
    ('L06b_NURU', 'L06b2_NURU.mp3', None),          # v3: "তাইলে লেখা নাই কোন্ চা-ও।"
    ('L06c_NURU', 'L06_NURU.mp3', (3.48, 4.99)),  # "লও, ফ্রি চা।"
    ('L07_KUDDUS', 'L07b_KUDDUS.mp3', None),       # v3: "হুম... দেইখা নিবো পরের বার!"
]

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', str(p)]).decode().strip())

info = {}
for name, src, cut in CLIPS:
    out = OUT / f'{name}.wav'
    cmd = ['ffmpeg', '-v', 'error', '-y']
    if cut:
        cmd += ['-ss', str(cut[0]), '-to', str(cut[1])]
    cmd += ['-i', str(RAW / src), '-af', TRIM + ',loudnorm=I=-19:TP=-2:LRA=11', '-ar', '48000', '-ac', '1', str(out)]
    subprocess.check_call(cmd)
    info[name] = round(dur(out), 3)
    print(name, info[name])

(ROOT / 'src' / 'audio.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
