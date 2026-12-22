# -*- coding: utf-8 -*-
"""শীতের গোসল পর্ব ৩ (মানুষ, না ইট?): trim and level the ElevenLabs takes (one take per line, never regenerated).
audio/ep3/raw/*.mp3 -> public/audio/ep3/*.wav (48k mono, -19 LUFS) and src/audio-ep3.json (durations).
Run with /usr/bin/python3."""
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'audio' / 'ep3' / 'raw'
OUT = ROOT / 'public' / 'audio' / 'ep3'
OUT.mkdir(parents=True, exist_ok=True)

TRIM = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse')
# v4 speaks slowly: style guide atempo ~1.06-1.14. Punchlines and lines that are already quick stay natural.
TEMPO = {'E3_L02_FAZLU': 1.12, 'E3_L10_NUSRAT': 1.12, 'E3_L13_FAZLU': 1.08, 'E3_L17_HABIB': 1.08, 'E3_L16_HABIB': 1.0, 'E3_L21_HABIB': 1.0, 'E3_L24_NURU': 1.0, 'E3_L06_KUDDUS': 1.0, 'E3_L08_KUDDUS': 1.0, 'E3_L20_NUSRAT': 1.0}

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode())

info = {}
for mp3 in sorted(RAW.glob('E3_*.mp3')):
    name = mp3.stem
    out = OUT / f'{name}.wav'
    t = TEMPO.get(name, 1.06)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-af', TRIM + f',atempo={t},loudnorm=I=-19:TP=-2:LRA=11',
                           '-ar', '48000', '-ac', '1', str(out)])
    info[name] = round(dur(out), 3)
    print(name, info[name])
print('total', round(sum(info.values()), 2))
(ROOT / 'src' / 'audio-ep3.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
