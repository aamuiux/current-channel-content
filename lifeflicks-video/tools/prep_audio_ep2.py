# -*- coding: utf-8 -*-
"""Ep 2 (পুকুরঘাট): trim and level the ElevenLabs takes (one take per line, never regenerated).
Writes public/audio/ep2/*.wav and src/audio-ep2.json with each clip's duration."""
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'audio' / 'ep2' / 'raw'
OUT = ROOT / 'public' / 'audio' / 'ep2'
OUT.mkdir(parents=True, exist_ok=True)

TRIM = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse')

# v4 speaks slowly: style guide says atempo ~1.06-1.14. Nusrat's long live intro gets the most; the scream stays natural.
CLIPS = {'E2_L01_KUDDUS': 1.05, 'E2_L02_KUDDUS': 1.05, 'E2_L03_NUSRAT': 1.12, 'E2_L04_NUSRAT': 1.05, 'E2_L05_KUDDUS': 1.05,
         'E2_L06_NUSRAT': 1.05, 'E2_L07_KUDDUS': 1.05, 'E2_L08_FAZLU': 1.05, 'E2_L09_KUDDUS': 1.0, 'E2_L10_NUSRAT': 1.05, 'E2_L11_NURU': 1.04}

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', str(p)]).decode().strip())

info = {}
for name, tempo in CLIPS.items():
    out = OUT / f'{name}.wav'
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(RAW / f'{name}.mp3'),
                           '-af', TRIM + f',atempo={tempo},loudnorm=I=-19:TP=-2:LRA=11', '-ar', '48000', '-ac', '1', str(out)])
    info[name] = round(dur(out), 3)
    print(name, info[name])

print('total', round(sum(info.values()), 2))
(ROOT / 'src' / 'audio-ep2.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
