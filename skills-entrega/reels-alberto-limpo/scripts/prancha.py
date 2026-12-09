"""Monta a prancha de revisão: um quadro por plano, com o tempo e a fala FORA da imagem.

Uso:
    python <skill>/scripts/prancha.py "<pasta do projeto>" "<vídeo renderizado>" [--extra 2.24 19.08]

O vídeo pode ser a prévia em meia resolução (npm run previa). Para cada plano pega o quadro 0,35 s depois
do início (ou no meio, se o plano for curto) e, com --extra, momentos a mais (o número, a etiqueta).
Grava trabalho/stills/prancha.jpg e um PNG por plano em tamanho real (trabalho/stills/plano_NN.png), para
medir posições. As linhas-guia da zona segura ficam só na margem lateral da prancha, nunca sobre o quadro.
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parent))
from reel_tempos import carregar  # noqa: E402

COL, LARG, ALT, ROD = 8, 270, 480, 62


def fonte(t):
    for f in ["arial.ttf", "DejaVuSans.ttf", "/System/Library/Fonts/Helvetica.ttc"]:
        try:
            return ImageFont.truetype(f, t)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    a = argparse.ArgumentParser()
    a.add_argument("pasta")
    a.add_argument("video")
    a.add_argument("--extra", nargs="*", type=float, default=[])
    a = a.parse_args()
    pasta = Path(a.pasta)
    reel, planos, _ = carregar(pasta)
    palavras = json.loads((pasta / "src" / "palavras.json").read_text(encoding="utf-8"))
    pontos = []
    for p in planos:
        d = p["ate"] - p["de"]
        t = p["de"] + (0.35 if d > 0.9 else d / 2)
        fala = " ".join(w for w, s, e in palavras if p["de"] <= s < p["ate"])
        pontos.append((t, f"#{p['n']} {p['lay']}", fala))
    for t in a.extra:
        pontos.append((t, "extra", ""))
    pontos.sort()

    saida = pasta / "trabalho" / "stills"
    saida.mkdir(parents=True, exist_ok=True)
    f1, f2 = fonte(17), fonte(14)
    linhas = (len(pontos) + COL - 1) // COL
    folha = Image.new("RGB", (COL * (LARG + 34), linhas * (ALT + ROD)), "white")
    d = ImageDraw.Draw(folha)
    for i, (t, rot, fala) in enumerate(pontos):
        png = saida / f"q_{t:07.3f}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1",
                        "-vf", "scale=1080:1920", str(png)], check=True)
        if rot.startswith("#"):
            png.replace(saida / f"plano_{rot[1:].split()[0]}.png")
            png = saida / f"plano_{rot[1:].split()[0]}.png"
        im = Image.open(png).resize((LARG, ALT))
        x, y = (i % COL) * (LARG + 34) + 30, (i // COL) * (ALT + ROD)
        folha.paste(im, (x, y))
        # marcas da emenda (1035) e da zona segura (1500) só na margem esquerda, fora do quadro
        for yy, cor in [(1035, "#1f6feb"), (1500, "#d1242f")]:
            yy = y + yy * ALT / 1920
            d.line([(x - 26, yy), (x - 4, yy)], fill=cor, width=3)
        m = int(t // 60)
        d.text((x, y + ALT + 4), f"{rot}  {m}:{t % 60:05.2f}", fill="black", font=f1)
        d.text((x, y + ALT + 26), fala[:42], fill="#444", font=f2)
    destino = saida / "prancha.jpg"
    folha.save(destino, quality=90)
    print(f"{len(pontos)} quadros -> {destino}")
    print("Na margem: azul = emenda (y 1035), vermelho = zona segura (y 1500). Nada de texto abaixo do vermelho.")


if __name__ == "__main__":
    main()
