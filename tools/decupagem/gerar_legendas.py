"""Gera legendas.ts a partir do palavras.json do vídeo já cortado (master).

Agrupa até 3 palavras por legenda, sem atravessar fim de frase (., ?, !),
sem progressão nem animação — corte seco no tempo exato da palavra.

Uso: python tools/decupagem/gerar_legendas.py <palavras.json> <legendas.ts> <fonte_md>
"""
import json, re, sys

palavras_json, saida_ts, fonte_md = sys.argv[1:4]
W = json.load(open(palavras_json, encoding="utf-8"))

grupos, atual = [], []
for w in W:
    atual.append(w)
    termina_frase = bool(re.search(r"[.!?]$", w["w"]))
    if len(atual) >= 3 or termina_frase:
        grupos.append(atual)
        atual = []
if atual:
    grupos.append(atual)

linhas = []
for g in grupos:
    texto = json.dumps(" ".join(x["w"] for x in g), ensure_ascii=False)
    s, e = round(g[0]["s"], 2), round(g[-1]["e"], 2)
    linhas.append(f"[{texto}, {s}, {e}]")

conteudo = (
    f"// Gerado de \"{fonte_md}\".\n"
    "// [texto, inicio, fim] em segundos do master; nao progressivo, ate 3 palavras, sem atravessar fim de frase.\n"
    f"export const LEGENDAS: [string, number, number][] = [{', '.join(linhas)}];\n"
)
open(saida_ts, "w", encoding="utf-8").write(conteudo)
print(f"{len(grupos)} legendas -> {saida_ts}")
