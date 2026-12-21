# -*- coding: utf-8 -*-
"""পিঁপড়া সাক্ষী: trim and level the ElevenLabs takes (one take per line, never regenerated).
audio/pipra/raw/*.mp3 -> public/audio/pipra/*.wav (48k mono, -19 LUFS) and src/audio-pipra.json (durations).
Run with /usr/bin/python3."""
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'audio' / 'pipra' / 'raw'
OUT = ROOT / 'public' / 'audio' / 'pipra'
OUT.mkdir(parents=True, exist_ok=True)

TRIM = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse')
# v4 speaks slowly: style guide atempo ~1.06-1.14. Panicky Fazlu gets the most; the whispers and the "উফ" stay natural.
TEMPO = {'P_L12_FAZLU': 1.1, 'P_L02_FAZLU': 1.08, 'P_L14_NURU': 1.03, 'P_L16_NURU': 1.0, 'P_L18_KUDDUS_uff': 1.0}

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode())

info = {}
for mp3 in sorted(RAW.glob('P_*.mp3')):
    name = mp3.stem
    out = OUT / f'{name}.wav'
    t = TEMPO.get(name, 1.06)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-af', TRIM + f',atempo={t},loudnorm=I=-19:TP=-2:LRA=11',
                           '-ar', '48000', '-ac', '1', str(out)])
    info[name] = round(dur(out), 3)
    print(name, info[name])
print('total', round(sum(info.values()), 2))
(ROOT / 'src' / 'audio-pipra.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
