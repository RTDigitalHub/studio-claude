"""Monta o master cortado a partir de trechos.json.

Uso: python <skill>/scripts/decupagem/montar.py <video_bruto> <trechos.json> <saida.mp4> <pasta_temporaria>

Vídeo: cada trecho recodificado com busca exata (os trechos já estão alinhados a 30 fps,
-frames:v garante o número de quadros) e juntado sem recodificar.
Áudio: cada trecho recortado com fade de 5 ms nas pontas (evita estalo) e concatenado.
"""
import json, subprocess, sys
from pathlib import Path

bruto, trechos_json, saida, tmp = sys.argv[1:5]
tmp = Path(tmp)
tmp.mkdir(parents=True, exist_ok=True)
d = json.load(open(trechos_json, encoding="utf-8"))
fps, T = d["fps"], d["trechos"]
quadros = [(round(t["s"] * fps), round(t["e"] * fps)) for t in T]
total = sum(b - a for a, b in quadros)


partes = []
for i, (a, b) in enumerate(quadros):
    s, e = a / fps, b / fps
    partes.append(f"[0:a]atrim={s:.6f}:{e:.6f},asetpts=PTS-STARTPTS,"
                  f"afade=t=in:d=0.005,afade=t=out:st={e - s - 0.005:.6f}:d=0.005[a{i}];")
partes.append("".join(f"[a{i}]" for i in range(len(quadros))) + f"concat=n={len(quadros)}:v=0:a=1[a]")
(tmp / "audio.txt").write_text("\n".join(partes), encoding="utf-8")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bruto, "-vn", "-filter_complex_script", str(tmp / "audio.txt"),
                "-map", "[a]", "-c:a", "pcm_s16le", "-ar", "48000", str(tmp / "audio.wav")], check=True)
# a busca começa 5 ms antes do quadro `a` para nunca pular para o quadro seguinte
pecas = tmp / "pecas"
pecas.mkdir(exist_ok=True)
lista = []
for i, (a, b) in enumerate(quadros):
    # nome pelo intervalo de quadros: rodar de novo com outros trechos nunca reaproveita peça errada
    p = pecas / f"{a:07d}-{b:07d}.mp4"
    lista.append(f"file '{p.as_posix()}'")
    if p.exists():
        continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a / fps - 0.005:.6f}", "-i", bruto, "-frames:v", str(b - a), "-an",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", "-r", str(fps),
                    "-video_track_timescale", "15360", str(p) + ".tmp.mp4"], check=True)
    Path(str(p) + ".tmp.mp4").rename(p)
(tmp / "lista.txt").write_text("\n".join(lista), encoding="utf-8")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "lista.txt"),
                "-i", str(tmp / "audio.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", saida], check=True)
print(f"{len(quadros)} trechos, {total} quadros = {total / fps:.3f} s -> {saida}")
