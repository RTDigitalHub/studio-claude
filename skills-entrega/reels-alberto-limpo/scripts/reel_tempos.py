"""Lê src/reel.json e src/palavras.json e resolve o tempo de cada plano em segundos, como o Remotion faz.

Usado por recortar_painel.py e prancha.py. Um tempo é um número (segundos do master) ou
[palavra, segundos perto de onde ela é dita].
"""

import json
import re
import unicodedata
from pathlib import Path


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9/ ]", "", s)


def carregar(pasta):
    pasta = Path(pasta)
    reel = json.loads((pasta / "src" / "reel.json").read_text(encoding="utf-8"))
    palavras = json.loads((pasta / "src" / "palavras.json").read_text(encoding="utf-8"))

    def tempo(t):
        if isinstance(t, (int, float)):
            return float(t)
        texto, perto = t
        alvo = norm(texto)
        cand = [(abs(s - perto), s) for p, s, _ in palavras if norm(p) == alvo]
        if not cand or min(cand)[0] > 3:
            raise SystemExit(f'Palavra "{texto}" não encontrada perto de {perto} s em palavras.json.')
        return min(cand)[1]

    planos = []
    for p in reel["planos"]:
        planos.append({**p, "de": tempo(p["de"]), "ate": tempo(p["ate"])})
    return reel, planos, tempo
