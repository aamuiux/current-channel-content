# -*- coding: utf-8 -*-
"""আসল মেয়ে না: trim and level the ElevenLabs takes (one take per line, never regenerated).
audio/asol/raw/*.mp3 -> public/audio/asol/*.wav (48k mono, -19 LUFS) and src/audio-asol.json (durations).
Run with /usr/bin/python3."""
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'audio' / 'asol' / 'raw'
OUT = ROOT / 'public' / 'audio' / 'asol'
OUT.mkdir(parents=True, exist_ok=True)

TRIM = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse')
# v4 speaks slowly. The mother's ban plays four times, so it must be quick; quiet and deadpan lines stay natural.
TEMPO = {'AM_L01_MA': 1.12, 'AM_L07_MA': 1.12, 'AM_L08_MA': 1.1, 'AM_L15_MA': 1.1, 'AM_L12_NUSRAT': 1.1, 'AM_L06_NURU': 1.0, 'AM_L17_NURU': 1.0, 'AM_L19_HABIB': 1.0, 'AM_L21_NURU': 1.0}
PHONE = {'AM_L15_MA'}

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode())

info = {}
for mp3 in sorted(RAW.glob('AM_*.mp3')):
    name = mp3.stem
    out = OUT / f'{name}.wav'
    t = TEMPO.get(name, 1.06)
    phone = ',highpass=f=350,lowpass=f=3200' if name in PHONE else ''
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-af', TRIM + f',atempo={t}{phone},loudnorm=I=-19:TP=-2:LRA=11',
                           '-ar', '48000', '-ac', '1', str(out)])
    info[name] = round(dur(out), 3)
    print(name, info[name])
print('total', round(sum(info.values()), 2))
(ROOT / 'src' / 'audio-asol.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
