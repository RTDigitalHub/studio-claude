"""Mapa de takes limpos: onde cada cena de um vídeo extra começa e termina, quadro a quadro.

Uso:
    python <skill>/scripts/takes_limpos.py "<pasta do projeto>"          # todos os vídeos de trabalho/broll
    python <skill>/scripts/takes_limpos.py "<arquivo.mp4>" [outro.mp4 ...]  # só estes
    python <skill>/scripts/takes_limpos.py limpo "<clipe cortado.mp4>" ...  # o clipe pronto tem troca de cena?

Para cada vídeo grava `<pasta>/trabalho/takes/<nome>.json`:

    {"fonte": "tg_k_icamento.mp4", "fps": 29.97, "duracao": 41.2,
     "takes": [[0.0, 3.47], [3.47, 9.01], ...]}

Um take é o trecho entre dois cortes de cena (filtro scdet do ffmpeg + diferença entre quadros vizinhos), sem as
transições suaves (dissolve, zoom com desfoque) e os fades pelo preto, que ficam em "fora". O recortar_painel.py usa esse mapa para garantir
que cada inserção fique inteira dentro de UM take, com folga de MARGEM quadros em cada ponta: nunca entra quadro
da cena anterior ou da seguinte. Vale para todos os clientes que usam vídeos extras.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

LIMIAR_SCDET = 12.0  # score do scdet (0–100) a partir do qual é corte. Calibrado em 03/12/2026: filme antigo
# com fps baixo dá 9–11 em toda troca de quadro; corte real dá 14+
MARGEM = 3  # quadros de folga dentro do take, em cada ponta
VIDEO = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}


def sondar(f):
    out = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate:format=duration",
         "-of", "json", str(f)], capture_output=True, text=True, check=True).stdout)
    n, d = out["streams"][0]["r_frame_rate"].split("/")
    return float(n) / float(d), float(out["format"]["duration"])


def cortes_scdet(f):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-an", "-vf",
                        "scdet=threshold=6", "-f", "null", "-"], capture_output=True, text=True)
    pares = [(float(s), float(t)) for s, t in re.findall(r"lavfi\.scd\.score:\s*([\d.]+),\s*lavfi\.scd\.time:\s*([\d.]+)", r.stderr)]
    # vídeo de movimento contínuo (ou fps baixo) tem score alto em toda troca: o corte precisa se destacar disso
    tipico = float(np.median([s for s, _ in pares])) if len(pares) >= 5 else 0
    return [t for s, t in pares if s >= LIMIAR_SCDET and s >= 1.3 * tipico]


def cortes_diferenca(f, fps):
    """Pico de diferença entre quadros vizinhos bem acima do normal do vídeo = corte (pega cena parecida)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-vf", "scale=64:36,format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    q = np.frombuffer(raw, np.uint8).reshape(-1, 36, 64).astype(np.float32)
    if len(q) < 3:
        return []
    d = np.abs(np.diff(q, axis=0)).mean(axis=(1, 2))
    mov = d[d > 0.5]  # ignora quadros repetidos (fonte com fps baixo), senão toda troca vira pico
    base = (np.median(mov) if len(mov) else 0) + 1e-3
    picos = np.flatnonzero((d > 6 * base) & (d > 18))
    return [(i + 1) / fps for i in picos]


def transicoes(f, fps):
    """Trechos fora de take que não são corte seco: dissolve, wipe, zoom com desfoque e fade pelo preto.
    (Detector trazido da versão da outra sessão, 03/12/2026: pegou a transição com desfoque que o scdet perdeu.)"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-vf", "scale=64:36,format=rgb24", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    q = np.frombuffer(raw, np.uint8).reshape(-1, 36, 64, 3).astype(np.float32)
    n = len(q)
    if n < 3:
        return []
    dif = np.abs(np.diff(q, axis=0)).mean(axis=(1, 2, 3))
    hs = np.array([np.concatenate([np.histogram(x[..., c], bins=16, range=(0, 256))[0] for c in range(3)]) for x in q], np.float32)
    hs /= hs.sum(axis=1, keepdims=True)
    zonas = []
    # corte seco contra o movimento LOCAL (±15 quadros), não o do vídeo todo: pega corte em vídeo muito agitado
    for i in range(len(dif)):
        lo, hi = max(0, i - 15), min(len(dif), i + 16)
        viz = np.delete(dif[lo:hi], i - lo)
        viz = viz[viz > 0.5]  # ignora quadros repetidos (fps baixo)
        base = np.median(viz) if len(viz) else 0
        dh = np.abs(hs[i + 1] - hs[i]).sum()
        if (dif[i] > 22 and dif[i] > 3.5 * base + 6) or (dh > 0.55 and dif[i] > 12):
            zonas.append([(i + 1) / fps, (i + 1) / fps])
    # rajada: imagem parada, ≥5 quadros seguidos de movimento forte (≤0,6 s) e parada de novo = transição de efeito
    # (zoom com desfoque, whoosh). Fps baixo nunca tem quadros seguidos com movimento, então não cai aqui.
    ativo = dif > 5
    i = 0
    while i < len(dif):
        if ativo[i]:
            j = i
            while j < len(dif) and ativo[j]:
                j += 1
            antes = dif[max(0, i - 3):i]
            depois = dif[j:j + 3]
            if 5 <= j - i <= 0.6 * fps and len(antes) and antes.max() <= 5 and (not len(depois) or depois.max() <= 5)                     and dif[i:j].max() > 15:
                zonas.append([i / fps, (j + 1) / fps])
            i = j
        else:
            i += 1
    jan = max(4, round(fps * 0.33))
    for i in range(0, n - jan):  # muda muito em ~1/3 s sem nenhum salto isolado
        if np.abs(q[i + jan] - q[i]).mean() > 40 and dif[i:i + jan].max() < 22 and np.abs(hs[i + jan] - hs[i]).sum() > 0.6:
            zonas.append([i / fps, (i + jan + 1) / fps])
    for i in np.flatnonzero(q.mean(axis=(1, 2, 3)) < 14):  # quadro quase preto (fade)
        zonas.append([i / fps, (i + 1) / fps])
    return zonas


def mapear(f):
    fps, dur = sondar(f)
    cortes = sorted(set(round(t, 3) for t in cortes_scdet(f) + cortes_diferenca(f, fps)))
    # corte seco = zona de largura zero; transição e fade = zona com duração. Tudo isso fica fora dos takes.
    zonas = [[t, t] for t in cortes if 0 < t < dur] + transicoes(f, fps)
    zonas.sort()
    juntas = []
    for a, b in zonas:  # junta zonas a menos de 2 quadros uma da outra (mesma transição)
        if juntas and a <= juntas[-1][1] + 2 / fps:
            juntas[-1][1] = max(juntas[-1][1], b)
        else:
            juntas.append([a, b])
    takes, ini = [], 0.0
    for a, b in juntas:
        if a > ini:
            takes.append([round(ini, 3), round(a, 3)])
        ini = max(ini, b)
    if ini < dur:
        takes.append([round(ini, 3), round(dur, 3)])
    return {"fonte": f.name, "fps": round(fps, 3), "duracao": round(dur, 3), "takes": takes,
            "fora": [[round(a, 3), round(b, 3)] for a, b in juntas if b > a]}


def carregar_mapa(fonte, pasta_takes):
    """Mapa do vídeo, do cache em trabalho/takes/ ou gerado agora."""
    pasta_takes.mkdir(parents=True, exist_ok=True)
    cache = pasta_takes / f"{fonte.stem}.json"
    if cache.exists() and cache.stat().st_mtime >= fonte.stat().st_mtime:
        return json.loads(cache.read_text(encoding="utf-8"))
    m = mapear(fonte)
    cache.write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
    return m


def conferir_trecho(mapa, inicio, dur_fonte, margem=MARGEM):
    """None se [inicio, inicio+dur_fonte] cabe num take com folga; senão o texto do problema."""
    folga = margem / mapa["fps"]
    fim = inicio + dur_fonte
    for a, b in mapa["takes"]:
        if a - 1e-6 <= inicio < b:
            if inicio < a + folga and a > 0:
                return f"começa a {(inicio - a) * mapa['fps']:.0f} quadro(s) do corte em {a:.2f} s (folga mínima {margem})"
            if fim > b - folga and b < mapa["duracao"]:
                livre = b - folga - inicio
                return (f"invade o take seguinte: o take vai de {a:.2f} a {b:.2f} s e o trecho termina em {fim:.2f} s. "
                        f"Cabem só {max(livre, 0):.2f} s aqui: mude o início, use câmera lenta (\"velocidade\") ou outra imagem")
            return None
    return f"início {inicio:.2f} s cai numa transição ou fade, fora de qualquer take"


def clipe_limpo(clipe):
    """Confere um clipe já cortado: nenhuma troca de cena dentro dele. None se limpo, senão o problema."""
    m = mapear(Path(clipe))
    if len(m["takes"]) <= 1 and not m["fora"]:
        return None
    um = 1 / m["fps"] + 1e-3
    bordas = [b for a, b in m["takes"][:-1]] + [a for a, b in m["fora"]]
    bordas = [t for t in bordas if um < t < m["duracao"] - um]  # o último quadro é sobra de arredondamento
    if not bordas:
        return None
    return f"troca de cena dentro do clipe em {', '.join(f'{t:.2f} s' for t in sorted(set(round(t, 2) for t in bordas))[:5])}"


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    if sys.argv[1] == "limpo":
        for c in sys.argv[2:]:
            print(f"{c}: {clipe_limpo(c) or 'OK, nenhuma troca de cena'}")
        return
    alvo = Path(sys.argv[1])
    if alvo.is_dir():
        arquivos = sorted(p for p in (alvo / "trabalho" / "broll").glob("*") if p.suffix.lower() in VIDEO)
        destino = alvo / "trabalho" / "takes"
    else:
        arquivos = [Path(a) for a in sys.argv[1:]]
        destino = arquivos[0].parent / "takes"
    for f in arquivos:
        m = carregar_mapa(f, destino)
        curtos = sum(1 for a, b in m["takes"] if b - a < 1.0)
        print(f"{f.name}: {len(m['takes'])} take(s), {curtos} com menos de 1 s")
        for a, b in m["takes"]:
            print(f"    {a:7.2f} – {b:7.2f}  ({b - a:5.2f} s)")
    print(f"\nMapas em {destino}")


if __name__ == "__main__":
    main()
