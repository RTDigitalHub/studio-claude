"""Tira respirações, suspiros e ruídos entre frases de um trechos.json já calculado pelo cortar.py.

O cortar.py só corta o que está abaixo do limiar de silêncio. Respiração e ruído do microfone
ficam acima dele e passam como "som". Este passo olha a voz de verdade (vozeamento, quadro de
10 ms) e corta, dentro de cada trecho, o que não é voz entre frases. Os "s", "f", "x" colados às
palavras ficam (até 400 ms), e só buracos de mais de 0,12 s saem.

Uso:
    python <skill>/scripts/decupagem/respiros.py "<pasta>/<bruto>.mp4" "<pasta>/trabalho/decupagem/trechos_v1.json" "<pasta>/trabalho/decupagem/trechos.json" "<pasta>/trabalho/tmp"

Depois rode bordas.py, mostre a lista "sai" à pessoa, monte e confira a fala (references/decupagem.md, passos 5 a 8).
Criado no reel 008: o Whisper tinha marcado 1,26 s de ruído como "ele".
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np

SR, HOP, JANELA = 16000, 160, 640  # quadros de 10 ms, janela de 40 ms
VOZ_MIN, VOZ_DB = 0.6, -40         # vozeamento (autocorrelação 70–400 Hz) e volume mínimo da voz
FRIC_ZC, FRIC_DB = 0.25, -41       # fricativa: muitas passagens por zero e acima de -41 dB
BURACO_FRASE = 25                  # até 250 ms sem voz conta como dentro da frase (consoantes)
FRIC_MAX = 40                      # fricativa colada: até 400 ms
FOLGA_INI, FOLGA_FIM = 1.0, 1.0    # silêncio deixado antes e depois de cada bloco de fala
CORTE_MIN = 0.12                   # buracos menores que isso ficam


def medir(video, tmp):
    raw = Path(tmp) / "respiros16k.raw"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-ac", "1", "-ar", str(SR),
                    "-f", "s16le", str(raw)], check=True)
    x = np.fromfile(raw, dtype=np.int16).astype(np.float32) / 32768
    raw.unlink()
    n = (len(x) - JANELA) // HOP
    db, vo, zc = np.zeros(n), np.zeros(n), np.zeros(n)
    lo, hi = SR // 400, SR // 70
    for i in range(n):
        f = x[i * HOP:i * HOP + JANELA]
        f = f - f.mean()
        db[i] = 20 * np.log10(np.sqrt((f ** 2).mean()) + 1e-9)
        ac = np.correlate(f, f, "full")[JANELA - 1:]
        vo[i] = ac[lo:hi].max() / (ac[0] + 1e-9)
        zc[i] = ((f[:-1] * f[1:]) < 0).mean()
    return db, vo, zc


def blocos_de_fala(db, vo, zc):
    n = len(db)
    voz = (vo > VOZ_MIN) & (db > VOZ_DB)
    fric = (zc > FRIC_ZC) & (db > FRIC_DB)
    runs, i = [], 0
    while i < n:
        if voz[i]:
            j = i
            while j < n and voz[j]:
                j += 1
            if runs and i - runs[-1][1] <= BURACO_FRASE:
                runs[-1][1] = j
            else:
                runs.append([i, j])
            i = j
        else:
            i += 1
    runs = [r for r in runs if r[1] - r[0] >= 6]

    def estende(i0, passo):
        ultimo, falhas, k = i0, 0, i0
        while 0 <= k < n and abs(k - i0) < FRIC_MAX:
            if fric[k] or db[k] > -36:
                ultimo, falhas = k, 0
            else:
                falhas += 1
                if falhas > 3:
                    break
            k += passo
        return ultimo

    for r in runs:
        r[0] = min(r[0], estende(r[0] - 1, -1))
        r[1] = max(r[1], estende(r[1], 1) + 1)
    return [(a / 100, b / 100) for a, b in runs]


def main():
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    video, entrada, saida, tmp = sys.argv[1:5]
    T = json.load(open(entrada, encoding="utf-8"))
    fps = T["fps"]
    blocos = blocos_de_fala(*medir(video, tmp))
    novos, saiu = [], []
    for t in T["trechos"]:
        s, e = t["s"], t["e"]
        deste = []
        for a, b in blocos:
            if b <= s or a >= e:
                continue
            a2 = math.floor(max(s, a - FOLGA_INI) * fps) / fps
            b2 = math.ceil(min(e, b + FOLGA_FIM) * fps) / fps
            if deste and a2 - deste[-1]["e"] < CORTE_MIN:
                deste[-1]["e"] = b2
            else:
                deste.append({"s": round(a2, 4), "e": round(b2, 4), "linhas": t["linhas"]})
        cur = s
        for x in deste:
            if x["s"] > cur + 0.02:
                saiu.append((cur, x["s"]))
            cur = x["e"]
        if e > cur + 0.02:
            saiu.append((cur, e))
        novos += deste
    out = dict(T)
    out["trechos"] = novos
    out["duracao"] = round(sum(x["e"] - x["s"] for x in novos), 3)
    out["respiros"] = "respiros.py: voz por vozeamento, fricativas coladas, folga 70/100 ms"
    json.dump(out, open(saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(novos)} trechos, duração final {out['duracao']} s")
    for a, b in saiu:
        print(f"sai {a:6.2f}-{b:6.2f} ({b - a:.2f} s)")


if __name__ == "__main__":
    main()
