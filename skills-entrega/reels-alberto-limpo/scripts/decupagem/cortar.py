"""Calcula os trechos mantidos da gravação bruta a partir da seleção de frases.

Uso: python <skill>/scripts/decupagem/cortar.py <transcricao_dir> <selecao.json> <envelope.npy> <saida.json>
          [--limiar -44] [--fps 30] [--pausa 0.30]

--limiar: nível do silêncio da sala, em dB. Use o piso de ruído medido pelo envelope.py + ~6 dB.
--fps: o do vídeo bruto (ffprobe). --pausa: pausas maiores que isso saem (padrão 300 ms).

1. selecao.json diz quais frases do transcript.md ficam (retakes e bastidores saem). Em "excluir",
   intervalos em segundos que saem mesmo dentro de frases mantidas (retakes que o Whisper juntou numa
   frase só); em "incluir", fala real que o Whisper não marcou com palavras.
2. Dentro de cada bloco mantido, a fala é medida pela energia do áudio (janelas de 10 ms).
   Versão 2 (conservadora): a borda de cada trecho só fica onde o som já caiu ao nível do silêncio
   da sala (LIMIAR_DB, perto do ruído de fundo de ~-50 dB). Assim o fim das palavras ("-co", "-te"),
   que é mais baixo, nunca é cortado. A versão 1 (VSL 001) usava -40 dB e comeu finais de palavra.
3. Ilhas de som que não encostam em nenhuma palavra do bloco (respiro, suspiro, tosse, ruído) saem.
4. Silêncios maiores que MAX_PAUSA saem; as folgas nas bordas ficam dentro do silêncio.
5. Nada entra de palavras de frases descartadas (retakes, bastidores): elas são proibidas.
"""
import argparse, json, re, math
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("tdir")
ap.add_argument("sel")
ap.add_argument("envf")
ap.add_argument("saida")
ap.add_argument("--limiar", type=float, default=-44)
ap.add_argument("--fps", type=float, default=30)
ap.add_argument("--pausa", type=float, default=0.30)
args = ap.parse_args()

FPS = args.fps
MAX_PAUSA = args.pausa    # pausas a partir de 300 ms saem (VSL 001)
LIMIAR_DB = args.limiar   # abaixo disso é silêncio da sala (VSL 001: ruído de fundo ~ -50 dB, fala ~ -28 dB)
FECHAR = 0.08             # buracos de energia até 80 ms contam como fala contínua
FOLGA_INI, FOLGA_FIM = 0.06, 0.12  # silêncio deixado antes e depois de cada trecho
PALAVRA_MAX = 3.0         # palavra "esticada" além disso costuma esconder retake
MARGEM_BLOCO = (0.35, 0.6)  # até onde procurar som antes/depois das palavras do bloco
COLA_GAP, COLA_MAX = 0.18, 0.25  # som curto (≤ COLA_MAX) a ≤ COLA_GAP de uma palavra é consoante dela

tdir, sel, envf, saida = args.tdir, args.sel, args.envf, args.saida
W = json.load(open(f"{tdir}/palavras.json", encoding="utf-8"))
L = open(f"{tdir}/transcript.md", encoding="utf-8").read().splitlines()
env = np.load(envf)

inicio, j = {}, 0
for n, l in enumerate(L, 1):
    m = re.match(r"\[(\d+):([\d.]+)\]", l)
    if not m:
        continue
    t = int(m[1]) * 60 + float(m[2])
    while j < len(W) and W[j]["s"] < t - 0.05:
        j += 1
    inicio[n] = j
linhas = sorted(inicio)
fim = {n: (inicio[linhas[k + 1]] if k + 1 < len(linhas) else len(W)) for k, n in enumerate(linhas)}

selecao = json.load(open(sel, encoding="utf-8"))
excluir = [(x["de"], x["ate"]) for x in selecao.get("excluir", [])]
incluir = [(x["de"], x["ate"]) for x in selecao.get("incluir", [])]
mantidas = {n for a, b in selecao["manter"] for n in range(a, b + 1)}

# proibido: palavras das frases descartadas + intervalos excluídos
proibido = list(excluir)
for n in linhas:
    if n not in mantidas:
        proibido += [(w["s"], w["e"]) for w in W[inicio[n]:fim[n]] if w["e"] - w["s"] <= PALAVRA_MAX]
proibido.sort()


def silencio(i):
    return env[i] <= LIMIAR_DB if 0 <= i < len(env) else True


def cruza(s, e, intervalos):
    return any(s < b and e > a for a, b in intervalos)


trechos, respiros = [], []
for a, b in selecao["manter"]:
    ws = [w for n in range(a, b + 1) for w in W[inicio[n]:fim[n]]]
    curtas = [w for w in ws if w["e"] - w["s"] <= PALAVRA_MAX] or ws
    ini_w = np.array([w["s"] for w in curtas])
    fim_w = np.array([w["e"] for w in curtas])
    i0 = max(0, int((ws[0]["s"] - MARGEM_BLOCO[0]) * 100))
    i1 = min(len(env), int((ws[-1]["e"] + MARGEM_BLOCO[1]) * 100))
    som = np.array([not silencio(i) for i in range(i0, i1)])

    k = 0  # fecha buracos curtos
    while k < len(som):
        if not som[k]:
            m = k
            while m < len(som) and not som[m]:
                m += 1
            if 0 < k and m < len(som) and (m - k) / 100 <= FECHAR:
                som[k:m] = True
            k = m
        else:
            k += 1

    todas, k = [], 0
    while k < len(som):
        if som[k]:
            m = k
            while m < len(som) and som[m]:
                m += 1
            s, e = (i0 + k) / 100, (i0 + m) / 100
            com_palavra = bool(((ini_w < e) & (fim_w > s)).any()) or cruza(s, e, incluir)
            todas.append([s, e, com_palavra and not cruza(s, e, excluir)])
            k = m
        else:
            k += 1
    # consoante solta logo antes ou depois de uma palavra (o "t" de "script", o "p" de "pergunta"),
    # separada por um silêncio curto de oclusão, fica grudada na palavra
    mudou = True
    while mudou:
        mudou = False
        for i, (s, e, ok) in enumerate(todas):
            if ok or e - s > COLA_MAX or cruza(s, e, excluir) or cruza(s, e, proibido):
                continue
            antes = i > 0 and todas[i - 1][2] and s - todas[i - 1][1] <= COLA_GAP
            depois = i + 1 < len(todas) and todas[i + 1][2] and todas[i + 1][0] - e <= COLA_GAP
            if antes or depois:
                todas[i][2] = mudou = True
    ilhas = [[s, e] for s, e, ok in todas if ok]
    respiros += [(round(s, 2), round(e - s, 2)) for s, e, ok in todas if not ok]

    bloco = []
    for s, e in ilhas:
        if bloco and s - bloco[-1][1] <= MAX_PAUSA:
            bloco[-1][1] = e
        else:
            bloco.append([s, e])

    for s, e in bloco:
        # folga só dentro do silêncio, e nunca entrando em palavra proibida
        s2 = s
        while s - s2 < FOLGA_INI and silencio(int(round((s2 - 0.01) * 100))) and not cruza(s2 - 0.01, s2, proibido):
            s2 -= 0.01
        e2 = e
        while e2 - e < FOLGA_FIM and silencio(int(round(e2 * 100))) and not cruza(e2, e2 + 0.01, proibido):
            e2 += 0.01
        trechos.append(dict(s=s2, e=e2, linhas=[a, b]))

# alinha aos quadros e junta o que encostar
out = []
for t in trechos:
    s = math.floor(t["s"] * FPS) / FPS
    e = math.ceil(t["e"] * FPS) / FPS
    if out and s <= out[-1]["e"] + 1e-6:
        out[-1]["e"] = max(out[-1]["e"], e)
    else:
        out.append(dict(s=round(s, 4), e=round(e, 4), linhas=t["linhas"]))

dur = sum(t["e"] - t["s"] for t in out)
json.dump(dict(fps=FPS, max_pausa=MAX_PAUSA, duracao=round(dur, 3), trechos=out, respiros=respiros),
          open(saida, "w", encoding="utf-8"), indent=1)
print(f"{len(out)} trechos, {len(respiros)} sons soltos removidos, duração final {dur:.1f} s ({dur/60:.1f} min)")
