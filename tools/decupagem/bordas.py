"""Confere cada borda de corte: o som na gravação bruta logo antes do início e logo depois do fim
de cada trecho precisa estar no nível do silêncio da sala. Borda com som = fala cortada.

Uso: python tools/decupagem/bordas.py <trechos.json> <envelope.npy> [limiar_db]
"""
import json, sys
import numpy as np

T = json.load(open(sys.argv[1], encoding="utf-8"))["trechos"]
env = np.load(sys.argv[2])
lim = float(sys.argv[3]) if len(sys.argv) > 3 else -42
def pico(a, b):
    ini = max(0, int(a * 100))
    return float(env[ini:max(ini + 1, int(b * 100))].max())
acc, ruins = 0.0, []
for i, t in enumerate(T):
    ini, fim = pico(t["s"] - 0.05, t["s"]), pico(t["e"], t["e"] + 0.05)
    if ini > lim or fim > lim:
        ruins.append((acc, i, t["s"], t["e"], round(ini, 1), round(fim, 1)))
    acc += t["e"] - t["s"]
print(f"{len(ruins)} de {len(T)} trechos com som na borda (limiar {lim} dB)")
for acc, i, s, e, a, b in ruins:
    print(f"  master {int(acc // 60)}:{acc % 60:05.2f}  trecho {i}  bruto {s:.2f}-{e:.2f}  início {a} dB  fim {b} dB")
