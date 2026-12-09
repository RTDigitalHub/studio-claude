"""Trata a voz do master e grava public/audio/voz.wav, a única trilha do reel.

Uso:
    python <skill>/scripts/tratar_voz.py "<pasta do projeto>" [--lufs -14] [--pico -1.5]

Cadeia: highpass 75 Hz, redução de ruído leve, presença em 3,5 kHz, corte leve em 250 Hz, compressor,
loudnorm em duas passadas (−14 LUFS, true peak −1,5 dBTP) e limitador. Sem música e sem efeito sonoro.
"""

import argparse
import json
import re
import subprocess
from pathlib import Path

CADEIA = ("highpass=f=75,afftdn=nf=-30:nr=6,equalizer=f=3500:t=q:w=1.2:g=2.5,"
          "equalizer=f=250:t=q:w=1:g=-1.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2")


def medir(arquivo):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(arquivo), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    resumo = log[log.rfind("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", resumo).group(1))
    pico = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", resumo).group(1))
    return i, pico


def main():
    a = argparse.ArgumentParser()
    a.add_argument("pasta")
    a.add_argument("--lufs", type=float, default=-14)
    a.add_argument("--pico", type=float, default=-1.5)
    a = a.parse_args()
    pasta = Path(a.pasta)
    master = pasta / "public" / "video" / "master.mp4"
    saida = pasta / "public" / "audio" / "voz.wav"
    saida.parent.mkdir(parents=True, exist_ok=True)
    ln = f"loudnorm=I={a.lufs}:TP={a.pico}:LRA=11"
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(master), "-af", f"{CADEIA},{ln}:print_format=json", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    d = json.loads(log[log.rfind("{"):log.rfind("}") + 1])
    medido = (f"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:"
              f"measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true")
    limite = 10 ** ((a.pico - 0.2) / 20)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-vn", "-af",
                    f"{CADEIA},{ln}:{medido},alimiter=limit={limite:.3f}:level=false",
                    "-ar", "48000", "-c:a", "pcm_s16le", str(saida)], check=True)
    i, pico = medir(saida)
    print(f"{saida}: {i:.1f} LUFS, pico {pico:.1f} dB")
    print("Confira de novo no MP4 final: a codificação AAC pode subir o pico ~0,4 dB.")


if __name__ == "__main__":
    main()
