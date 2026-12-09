"""Gera src/palavras.json (a legenda palavra por palavra) a partir da transcrição do master.

Uso:
    python <skill>/scripts/gerar_palavras.py "<pasta do projeto>"

Regras da legenda (estilo 3.3): sem vírgula e sem ponto; mantém ? e !; números em dígitos; milhar com
ponto (1.200). Depois de gerar, corrija à mão no próprio src/palavras.json os nomes próprios (marcas,
modelos, nomes estrangeiros), "km por hora" → "km/h" e o que o Whisper ouviu errado. Nunca mude o
que o Alberto falou: a legenda é a fala.
"""

import json
import re
import sys
from pathlib import Path

POR_EXTENSO = {"zero": "0", "dois": "2", "três": "3", "quatro": "4", "cinco": "5", "seis": "6",
               "sete": "7", "oito": "8", "nove": "9", "dez": "10"}


def limpar(p):
    p = p.strip().strip('"“”«»()[]')
    p = re.sub(r"[,.;:…]+$", "", p)
    p = re.sub(r"^[,.;:…]+", "", p)
    if re.fullmatch(r"\d{4,}", p) and not re.fullmatch(r"(19|20)\d\d", p):
        p = f"{int(p):,}".replace(",", ".")  # 1200 → 1.200, mas ano fica como está
    return p


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pasta = Path(sys.argv[1])
    W = json.loads((pasta / "trabalho" / "transcricao" / "palavras.json").read_text(encoding="utf-8"))
    saida, avisos = [], []
    for w in W:
        p = limpar(w["w"])
        if not p:
            continue
        if p.lower() in POR_EXTENSO:
            avisos.append(f"{w['s']:.2f}s '{p}': número por extenso; troque por dígito se for quantidade")
        saida.append([p, round(w["s"], 3), round(w["e"], 3)])
    destino = pasta / "src" / "palavras.json"
    destino.write_text(json.dumps(saida, ensure_ascii=False), encoding="utf-8")
    print(f"{len(saida)} palavras -> {destino}")
    for a in avisos:
        print("  ", a)
    print("Agora leia a legenda inteira e corrija nomes próprios e palavras ouvidas errado.")


if __name__ == "__main__":
    main()
