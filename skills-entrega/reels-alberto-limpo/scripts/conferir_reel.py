"""Confere o MP4 final de um reel vertical (1080x1920) antes da entrega.

Varre o vídeo quadro a quadro, só na área do painel de imagem, e acusa:
  1. quadro preto ou painel vazio (luminância média abaixo do limite);
  2. imagem repetida: dois planos diferentes, não vizinhos, com a mesma imagem.

Não confere texto: posição de legenda, banner e etiquetas se confere nos stills
(ver references/correcoes.md da skill).

Uso:
  python <skill>/scripts/conferir_reel.py "<pasta>/entrega/reel_editado.mp4"
  python <skill>/scripts/conferir_reel.py video.mp4 --painel 1040 1900 --preto 12
"""

import argparse
import json
import subprocess
import sys

import numpy as np

LARG, ALT = 48, 40  # miniatura do painel usada nas medidas


def ler_quadros(caminho, y0, y1):
    info = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,r_frame_rate", "-of", "json", caminho],
        capture_output=True, check=True).stdout)["streams"][0]
    num, den = info["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    escala = info["height"] / 1920  # aceita prévia em meia resolução
    cy0, cy1 = round(y0 * escala), round(y1 * escala)
    filtro = f"crop={info['width']}:{cy1 - cy0}:0:{cy0},scale={LARG}:{ALT},format=gray"
    bruto = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", caminho, "-vf", filtro,
         "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    quadros = np.frombuffer(bruto, np.uint8).reshape(-1, ALT, LARG).astype(np.float32)
    return quadros, fps


def tempo(q, fps):
    s = q / fps
    return f"{int(s // 60)}:{s % 60:05.2f} (quadro {q})"


def main():
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("--painel", nargs=2, type=int, default=[1040, 1900],
                   metavar=("Y0", "Y1"), help="faixa do painel na tela 1080x1920")
    p.add_argument("--preto", type=float, default=12, help="luminância média que conta como preto")
    p.add_argument("--corte", type=float, default=30, help="diferença média que marca troca de plano")
    p.add_argument("--repetida", type=float, default=6, help="diferença máxima entre planos iguais")
    a = p.parse_args()

    quadros, fps = ler_quadros(a.video, *a.painel)
    medias = quadros.mean(axis=(1, 2))
    problemas = 0

    pretos = np.flatnonzero(medias < a.preto)
    print(f"{len(quadros)} quadros a {fps:g} fps, painel y {a.painel[0]}-{a.painel[1]}")
    if len(pretos):
        problemas += len(pretos)
        print(f"\nPRETO: {len(pretos)} quadro(s) com o painel escuro (média < {a.preto}):")
        for q in pretos[:40]:
            print(f"  {tempo(q, fps)}  média {medias[q]:.1f}")
    else:
        print("\nPreto: nenhum quadro com o painel escuro.")

    # Planos: trechos entre trocas bruscas. A assinatura é o quadro do meio.
    dif = np.abs(np.diff(quadros, axis=0)).mean(axis=(1, 2))
    cortes = [0] + [i + 1 for i in np.flatnonzero(dif > a.corte)] + [len(quadros)]
    planos = [(i, f) for i, f in zip(cortes, cortes[1:]) if f - i >= int(fps * 0.3)]
    assin = [quadros[(i + f) // 2] - quadros[(i + f) // 2].mean() for i, f in planos]
    repetidas = []
    for x in range(len(planos)):
        for y in range(x + 2, len(planos)):
            d = np.abs(assin[x] - assin[y]).mean()
            if d < a.repetida and medias[(planos[x][0] + planos[x][1]) // 2] >= a.preto:
                repetidas.append((x, y, d))
    if repetidas:
        problemas += len(repetidas)
        print(f"\nREPETIDA: {len(repetidas)} par(es) de planos com a mesma imagem no painel:")
        for x, y, d in repetidas:
            print(f"  {tempo(planos[x][0], fps)}  e  {tempo(planos[y][0], fps)}  (diferença {d:.1f})")
        print("  Confira cada par nos stills: o falante em tela cheia também cai aqui.")
    else:
        print(f"Repetição: nenhuma entre {len(planos)} planos.")

    print("\nOK" if not problemas else f"\n{problemas} ponto(s) para conferir antes de entregar.")
    sys.exit(1 if problemas else 0)


if __name__ == "__main__":
    main()
