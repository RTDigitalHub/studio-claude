"""Folha de quadros do vídeo inteiro, para a pessoa aprovar as cenas adicionadas.

Uso:
    python <skill>/scripts/folha_quadros.py "<vídeo.mp4>" [--saida folha.jpg] [--passo 1] [--colunas 10]

Um quadro a cada `passo` segundos (padrão 1 s), em grade, com o tempo escrito FORA do quadro (numa faixa
embaixo de cada miniatura), nunca por cima da imagem. Vídeo longo vira várias folhas (_01, _02...), até 100
quadros por folha. Obrigatória sempre que cenas forem adicionadas (todos os clientes); no recorte, só se a pessoa
pedir.

Revisão de cortes:
    python <skill>/scripts/folha_quadros.py "<vídeo.mp4>" --cortes "<pasta do projeto>" [--saida cortes.jpg]
Uma linha por plano (src/reel.json): 4 quadros antes e 4 depois do início dele, para achar quadro de outro take
colado no corte. O número do plano e o deslocamento de cada quadro ficam fora da imagem.
"""

import argparse
import sys
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

LARG, ROD, ESP = 180, 26, 6
POR_FOLHA = 100


def fonte(t):
    for f in ["arial.ttf", "DejaVuSans.ttf", "/System/Library/Fonts/Helvetica.ttc"]:
        try:
            return ImageFont.truetype(f, t)
        except OSError:
            pass
    return ImageFont.load_default()


def folha_cortes(video, pasta, saida):
    sys.path.insert(0, str(Path(__file__).parent))
    from reel_tempos import carregar
    reel, planos, _ = carregar(pasta)
    fps = reel["fps"]
    inicios = [(p["n"], round(p["de"] * fps)) for p in planos if p["de"] > 0]
    larg, rotulo = 120, 110
    with tempfile.TemporaryDirectory() as tmp:
        quadros = {}
        for k in range(0, len(inicios), 40):  # select em lotes para a expressão não ficar enorme
            lote = inicios[k:k + 40]
            expr = "+".join(f"between(n,{c - 4},{c + 3})" for _, c in lote)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf",
                            f"select='{expr}',scale={larg}:-2", "-vsync", "0", str(Path(tmp) / f"c{k:03d}_%05d.jpg")],
                           check=True, capture_output=True)
            alvos = sorted(n for _, c in lote for n in range(max(c - 4, 0), c + 4))
            for n, arq in zip(alvos, sorted(Path(tmp).glob(f"c{k:03d}_*.jpg"))):
                quadros[n] = arq
        alt = Image.open(next(iter(quadros.values()))).height
        folha = Image.new("RGB", (rotulo + 8 * (larg + ESP), len(inicios) * (alt + ESP) + ESP + 24), (18, 18, 18))
        d = ImageDraw.Draw(folha)
        f = fonte(16)
        for j, off in enumerate(range(-4, 4)):
            d.text((rotulo + j * (larg + ESP) + 4, 4), f"{off:+d}" if off else "corte", fill=(200, 200, 200), font=f)
        for i, (n, c) in enumerate(inicios):
            y = 24 + i * (alt + ESP)
            t = c / fps
            d.text((6, y + alt // 2 - 10), f"plano {n}\n{int(t // 60)}:{t % 60:04.1f}", fill=(230, 230, 230), font=f)
            for j, q in enumerate(range(c - 4, c + 4)):
                if q in quadros:
                    folha.paste(Image.open(quadros[q]), (rotulo + j * (larg + ESP), y))
        Path(saida).parent.mkdir(parents=True, exist_ok=True)
        folha.save(saida, quality=88)
    print(saida)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("video")
    a.add_argument("--saida")
    a.add_argument("--passo", type=float, default=1.0)
    a.add_argument("--colunas", type=int, default=10)
    a.add_argument("--cortes", help="pasta do projeto: folha quadro a quadro em volta de cada corte")
    a = a.parse_args()
    video = Path(a.video)
    if a.cortes:
        return folha_cortes(video, Path(a.cortes), Path(a.saida) if a.saida else video.with_name(video.stem + "_cortes.jpg"))
    saida = Path(a.saida) if a.saida else video.with_name(video.stem + "_folha.jpg")
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", f"fps=1/{a.passo},scale={LARG}:-2",
                        str(Path(tmp) / "q_%05d.jpg")], check=True)
        quadros = sorted(Path(tmp).glob("q_*.jpg"))
        f = fonte(17)
        folhas = [quadros[i:i + POR_FOLHA] for i in range(0, len(quadros), POR_FOLHA)]
        feitas = []
        for k, lote in enumerate(folhas):
            alt = Image.open(lote[0]).height
            linhas = -(-len(lote) // a.colunas)
            folha = Image.new("RGB", (a.colunas * (LARG + ESP) + ESP, linhas * (alt + ROD + ESP) + ESP), (18, 18, 18))
            d = ImageDraw.Draw(folha)
            for i, q in enumerate(lote):
                n = k * POR_FOLHA + i
                x = ESP + (i % a.colunas) * (LARG + ESP)
                y = ESP + (i // a.colunas) * (alt + ROD + ESP)
                folha.paste(Image.open(q), (x, y))
                t = n * a.passo
                d.text((x + 4, y + alt + 4), f"{int(t // 60)}:{t % 60:04.1f}", fill=(230, 230, 230), font=f)
            nome = saida if len(folhas) == 1 else saida.with_name(f"{saida.stem}_{k + 1:02d}{saida.suffix}")
            folha.save(nome, quality=88)
            feitas.append(nome)
    for n in feitas:
        print(n)


if __name__ == "__main__":
    main()
