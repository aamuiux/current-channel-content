# -*- coding: utf-8 -*-
"""লম্বা চোর: trim and level the ElevenLabs takes (one take per line, never regenerated).
audio/lomba/raw/*.mp3 -> public/audio/lomba/*.wav (48k mono, -19 LUFS) and src/audio-lomba.json (durations).
Run with /usr/bin/python3."""
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'audio' / 'lomba' / 'raw'
OUT = ROOT / 'public' / 'audio' / 'lomba'
OUT.mkdir(parents=True, exist_ok=True)

TRIM = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse')
# v4 speaks slowly: style guide atempo ~1.06-1.14. Panicky Fazlu gets the most; the whispers and the "উফ" stay natural.
TEMPO = {'LC_L05_AMMA': 1.1, 'LC_L11_NUSRAT': 1.1, 'LC_L13_NUSRAT': 1.1, 'LC_L14_NUSRAT': 1.08, 'LC_L09_NURU': 1.0, 'LC_L15_FAZLU': 1.0, 'LC_L08_HABIB': 1.0}

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode())

info = {}
for mp3 in sorted(RAW.glob('LC_*.mp3')):
    name = mp3.stem
    out = OUT / f'{name}.wav'
    t = TEMPO.get(name, 1.06)
    phone = ',highpass=f=350,lowpass=f=3200' if 'AMMA' in name else ''
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-af', TRIM + f',atempo={t}{phone},loudnorm=I=-19:TP=-2:LRA=11',
                           '-ar', '48000', '-ac', '1', str(out)])
    info[name] = round(dur(out), 3)
    print(name, info[name])
print('total', round(sum(info.values()), 2))
(ROOT / 'src' / 'audio-lomba.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
