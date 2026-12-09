"""Mede a zona da cabeça do Alberto no master e grava em src/reel.json.

Uso:
    python <skill>/scripts/medir_cabeca.py "<pasta do projeto>"

Detecta o rosto a cada 0,5 s (OpenCV). Cabeça = caixa do rosto + 22% acima (cabelo), 14% abaixo (queixo)
e 6% de cada lado. A zona é a união de todas as detecções do vídeo inteiro: assim nenhum plano corta a
cabeça, mesmo quando o Alberto se mexe. Também grava master (largura, altura), fps e quadros.
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pasta = Path(sys.argv[1])
    master = pasta / "public" / "video" / "master.mp4"
    cap = cv2.VideoCapture(str(master))
    fps, n = cap.get(cv2.CAP_PROP_FPS), int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    cc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    caixas, sem = [], []
    passo = max(1, round(fps / 2))
    for f in range(0, n, passo):
        cap.set(cv2.CAP_PROP_POS_FRAMES, f)
        ok, im = cap.read()
        if not ok:
            continue
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
        rostos = cc.detectMultiScale(g, 1.1, 6, minSize=(w // 6, w // 6))
        if len(rostos):
            caixas.append(max(rostos, key=lambda r: r[2] * r[3]))
        else:
            sem.append(round(f / fps, 1))
    if not caixas:
        sys.exit("Nenhum rosto detectado. Meça a cabeça à mão num quadro e preencha 'cabeca' no reel.json.")
    b = np.array(caixas, dtype=float)
    zona = {
        "x0": int(max(0, (b[:, 0] - 0.06 * b[:, 2]).min())),
        "y0": int(max(0, (b[:, 1] - 0.22 * b[:, 3]).min())),
        "x1": int(min(w, (b[:, 0] + 1.06 * b[:, 2]).max())),
        "y1": int(min(h, (b[:, 1] + 1.14 * b[:, 3]).max())),
    }
    reel_path = pasta / "src" / "reel.json"
    reel = json.loads(reel_path.read_text(encoding="utf-8"))
    reel.update({"fps": round(fps), "quadros": n, "master": {"w": w, "h": h}, "cabeca": zona})
    reel_path.write_text(json.dumps(reel, ensure_ascii=False, indent=1), encoding="utf-8")

    escala = 1080 / w
    altura = (zona["y1"] - zona["y0"]) * escala
    print(f"{len(caixas)} detecções; sem rosto em {len(sem)} pontos {sem[:10]}")
    print(f"Zona da cabeça (master {w}x{h}): {zona}")
    print(f"Na tela, a cabeça tem {altura:.0f} px de altura (escala {escala:.2f}).")
    print(f"  tela dividida sem banner (área 0-1035): {'cabe' if altura <= 1035 else 'NÃO cabe'}")
    print(f"  tela dividida com banner (área 0-944): {'cabe' if altura <= 944 else 'NÃO cabe: não use banner'}")
    print(f"Master: {n} quadros a {fps:g} fps = {n / fps:.3f} s. Gravado em {reel_path}.")


if __name__ == "__main__":
    main()
