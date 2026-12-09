"""Mede a energia do áudio em janelas de 10 ms (dBFS) e salva em .npy, para o cortar.py e o bordas.py.

Uso: python <skill>/scripts/decupagem/envelope.py <video_bruto> <envelope.npy>

Também imprime os percentis e o histograma: o pico da esquerda é o silêncio da sala (piso de ruído),
o da direita é a fala. O --limiar do cortar.py fica ~6 dB acima do piso de ruído.
"""
import subprocess, sys
import numpy as np

src, out = sys.argv[1], sys.argv[2]
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
n = len(a) // 160
db = 20 * np.log10(np.sqrt((a[:n * 160].reshape(n, 160) ** 2).mean(1) + 1e-12))
np.save(out, db.astype(np.float32))

print("percentil  dB")
for p in (1, 5, 10, 20, 30, 40, 50, 70, 90):
    print(f"{p:8d}  {np.percentile(db, p):.1f}")
h, e = np.histogram(db, bins=40, range=(-90, -10))
for c, x in zip(h, e):
    print(f"{x:6.0f} {'#' * int(60 * c / h.max())}")
