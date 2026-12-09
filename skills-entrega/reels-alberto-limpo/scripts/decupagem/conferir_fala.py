"""Confere se o vídeo cortado ainda tem toda a fala que devia ter.

Uso: python <skill>/scripts/decupagem/conferir_fala.py <palavras_bruto.json> <trechos.json> <palavras_cortado.json>

1. Esperado: as palavras do bruto que ficaram dentro dos trechos, na ordem.
2. Ouvido: a transcrição do vídeo cortado (rode o <skill>/scripts/transcrever.py nele).
3. As duas listas são alinhadas. Palavra esperada que some no cortado = possível fala perdida;
   palavra trocada = o Whisper ouviu diferente (às vezes é só variação dele, às vezes é palavra comida).

Fim de palavra cortado na borda de um trecho é conferido pelo som, no bordas.py: os tempos do Whisper
não são precisos o bastante para isso. Cada item daqui é um ponto para ouvir no vídeo cortado.
"""
import difflib, json, re, sys, unicodedata

bruto, trechos_json, cortado = sys.argv[1:4]
W = json.load(open(bruto, encoding="utf-8"))
T = json.load(open(trechos_json, encoding="utf-8"))["trechos"]
C = json.load(open(cortado, encoding="utf-8"))

# o Whisper escreve ora por extenso, ora em algarismo
IGUAIS = {"um": "1", "uma": "1", "dois": "2", "duas": "2", "tres": "3", "quatro": "4", "cinco": "5", "seis": "6",
          "sete": "7", "oito": "8", "nove": "9", "dez": "10", "pra": "para", "pro": "para"}


def norm(p):
    p = unicodedata.normalize("NFD", p.lower())
    p = re.sub(r"[^a-z0-9]", "", "".join(c for c in p if unicodedata.category(c) != "Mn"))
    return IGUAIS.get(p, p)


def mmss(t):
    return f"{int(t // 60)}:{t % 60:05.2f}"


inicio_cortado, acc = [], 0.0
for t in T:
    inicio_cortado.append(acc)
    acc += t["e"] - t["s"]

esperado = []
for w in W:
    dur = max(w["e"] - w["s"], 1e-3)
    for k, t in enumerate(T):
        dentro = min(w["e"], t["e"]) - max(w["s"], t["s"])
        if dentro / dur >= 0.5:
            esperado.append((w["w"], inicio_cortado[k] + max(0.0, w["s"] - t["s"])))
            break

a = [norm(p) for p, _ in esperado]
b = [norm(w["w"]) for w in C]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
sumiu, trocou = [], []
for op, i1, i2, j1, j2 in sm.get_opcodes():
    esp = " ".join(p for p, _ in esperado[i1:i2])
    if op == "delete":
        sumiu.append((esperado[i1][1], esp))
    elif op == "replace":
        trocou.append((esperado[i1][1], esp, " ".join(w["w"] for w in C[j1:j2])))

iguais = sum(x.size for x in sm.get_matching_blocks())
print(f"esperadas {len(a)} palavras · ouvidas {len(b)} · iguais {iguais} ({100 * iguais / max(1, len(a)):.1f}%)")
print(f"\n{len(sumiu)} pontos em que a fala esperada não aparece (ouvir primeiro):")
for t, esp in sumiu:
    print(f"  cortado {mmss(t)}  esperado: {esp}")
print(f"\n{len(trocou)} pontos com palavra diferente:")
for t, esp, ouv in trocou:
    print(f"  cortado {mmss(t)}  esperado: {esp}  |  ouvido: {ouv}")
