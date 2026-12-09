"""Tira respirações, suspiros e ruídos entre frases de um trechos.json já calculado pelo cortar.py.

O cortar.py só corta o que está abaixo do limiar de silêncio. Respiração e ruído do microfone
ficam acima dele e passam como "som". Este passo olha a voz de verdade (vozeamento, quadro de
10 ms) e corta, dentro de cada trecho, o que não é voz entre frases. Os "s", "f", "x" colados às
palavras ficam (até 400 ms), e só buracos de mais de 0,12 s saem.

Uso:
    python tools/decupagem/respiros.py "P/video/bruto.mp4" "P/decupagem/trechos_v1.json" "P/decupagem/trechos.json" "<pasta temporária no D>" [--folga-ini 1.0] [--folga-fim 1.0] [--folga-fim-final 3.0]

Padrão (sem passar nada): 1 s de folga em toda borda, e 3 s na borda final do último trecho de fala
do vídeo (ela acaba de falar e o vídeo some 3 s depois — é o que evita cortar a CTA/tarja final,
que às vezes termina baixa/arrastada e passava batido com folgas menores). Para voltar ao
comportamento antigo (70/100 ms, sem folga maior no fim), passe --folga-ini 0.07 --folga-fim 0.10
--folga-fim-final 0.10.

Depois rode bordas.py, mostre a lista "sai" à pessoa, monte e confira a fala (LEIA-ME, passos 5 a 8).
Método criado no projeto 008 (Alberto Rocha): o Whisper tinha marcado 1,26 s de ruído como "ele".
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
FOLGA_INI, FOLGA_FIM = 1.0, 1.0    # silêncio deixado antes e depois de cada bloco de fala (padrão pedido: 1s)
FOLGA_FIM_FINAL = 3.0               # padrão: a borda do ultimo trecho de fala do video leva 3s, nao so FOLGA_FIM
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
    resto = sys.argv[5:]
    folga_ini, folga_fim, folga_fim_final = FOLGA_INI, FOLGA_FIM, FOLGA_FIM_FINAL
    for i, a in enumerate(resto):
        if a == "--folga-ini":
            folga_ini = float(resto[i + 1])
        elif a == "--folga-fim":
            folga_fim = float(resto[i + 1])
        elif a == "--folga-fim-final":
            folga_fim_final = float(resto[i + 1])
    T = json.load(open(entrada, encoding="utf-8"))
    fps = T["fps"]
    blocos = blocos_de_fala(*medir(video, tmp))
    ultimo_bloco_bruto = blocos[-1][1] if blocos else None  # fim real (sem folga) do ultimo trecho de fala do video
    novos, saiu = [], []
    for t in T["trechos"]:
        s, e = t["s"], t["e"]
        ultimo_trecho = t is T["trechos"][-1]
        deste = []
        for a, b in blocos:
            if b <= s or a >= e:
                continue
            e_folga = folga_fim
            e_limite = e
            if ultimo_trecho and folga_fim_final is not None and ultimo_bloco_bruto is not None and abs(b - ultimo_bloco_bruto) < 1e-6:
                e_folga = folga_fim_final
                e_limite = b + folga_fim_final  # borda final nao fica presa ao teto do cortar.py
            a2 = math.floor(max(s, a - folga_ini) * fps) / fps
            b2 = math.ceil(min(e_limite, b + e_folga) * fps) / fps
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
