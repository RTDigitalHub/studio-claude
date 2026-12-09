"""Prepara uma pasta com o vídeo bruto do Alberto para a edição.

Uso:
    python <skill>/scripts/preparar.py "<pasta do projeto>"

1. Confere as ferramentas (ffmpeg, ffprobe, node, npm, yt-dlp e os módulos de Python) e diz como
   instalar o que faltar.
2. Acha o vídeo bruto na raiz da pasta. Ele nunca é movido, renomeado nem alterado.
3. Cria a estrutura (public/, src/, trabalho/, entrega/), copia o molde do Remotion e as fontes.
4. Roda o npm install, se ainda não houver node_modules.

Pode rodar de novo: nada que já existe em src/reel.json, src/palavras.json ou plano.md é sobrescrito.
"""

import importlib.util
import json
import platform
import shutil
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
VIDEO = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}

INSTALAR = {
    "Windows": {
        "ffmpeg": "winget install --id Gyan.FFmpeg -e",
        "node": "winget install --id OpenJS.NodeJS.LTS -e",
        "yt-dlp": "winget install --id yt-dlp.yt-dlp -e",
        "python": "winget install --id Python.Python.3.12 -e",
    },
    "Darwin": {"ffmpeg": "brew install ffmpeg", "node": "brew install node", "yt-dlp": "brew install yt-dlp", "python": "brew install python"},
    "Linux": {"ffmpeg": "sudo apt install ffmpeg", "node": "sudo apt install nodejs npm", "yt-dlp": "pip install yt-dlp", "python": "sudo apt install python3"},
}
MODULOS = {"faster_whisper": "faster-whisper", "numpy": "numpy", "cv2": "opencv-python", "PIL": "Pillow"}


def conferir_ferramentas():
    so = INSTALAR.get(platform.system(), INSTALAR["Linux"])
    faltam = []
    for prog, pacote in [("ffmpeg", "ffmpeg"), ("ffprobe", "ffmpeg"), ("node", "node"), ("npm", "node")]:
        if not shutil.which(prog):
            faltam.append(f"{prog}: {so[pacote]}")
    mods = [pip for mod, pip in MODULOS.items() if importlib.util.find_spec(mod) is None]
    if mods:
        faltam.append(f"módulos de Python: {sys.executable} -m pip install {' '.join(mods)}")
    return faltam


def achar_bruto(pasta):
    videos = sorted(p for p in pasta.iterdir() if p.is_file() and p.suffix.lower() in VIDEO)
    if not videos:
        sys.exit(f"Nenhum vídeo na raiz de {pasta}. Coloque o bruto do Alberto ali (mp4 ou mov).")
    if len(videos) > 1:
        nomes = "\n  ".join(v.name for v in videos)
        sys.exit(
            f"Há {len(videos)} vídeos na raiz:\n  {nomes}\n"
            "Cada vídeo é uma edição separada: crie uma pasta para cada um (só junte se a pessoa pedir)."
        )
    return videos[0]


def sondar(video):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,r_frame_rate:stream_side_data=rotation:format=duration", "-of", "json", str(video)],
        capture_output=True, text=True, check=True).stdout
    d = json.loads(out)
    s = d["streams"][0]
    num, den = s["r_frame_rate"].split("/")
    w, h = s["width"], s["height"]
    rot = 0
    for sd in s.get("side_data_list", []):
        rot = abs(int(sd.get("rotation", 0)))
    if rot in (90, 270):
        w, h = h, w
    return {"w": w, "h": h, "fps": round(float(num) / float(den), 3), "duracao": float(d["format"]["duration"])}


def copiar_molde(pasta):
    molde = SKILL / "template"
    for item in molde.rglob("*"):
        if item.is_dir():
            continue
        destino = pasta / item.relative_to(molde)
        if destino.exists() and destino.name in {"reel.json", "palavras.json"}:
            continue
        destino.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(item, destino)
    fontes = pasta / "public" / "fonte"
    fontes.mkdir(parents=True, exist_ok=True)
    for f in (SKILL / "assets" / "fonte").glob("*.ttf"):
        shutil.copy2(f, fontes / f.name)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pasta = Path(sys.argv[1]).resolve()
    faltam = conferir_ferramentas()
    if faltam:
        print("Faltam ferramentas. Instale e rode de novo:")
        for f in faltam:
            print("  -", f)
        sys.exit(1)

    bruto = achar_bruto(pasta)
    info = sondar(bruto)
    for d in ["public/video", "public/audio", "src",
              "trabalho/transcricao/bruto", "trabalho/decupagem", "trabalho/stills", "trabalho/tmp", "entrega"]:
        (pasta / d).mkdir(parents=True, exist_ok=True)
    copiar_molde(pasta)

    projeto = {"bruto": bruto.name, **info, "skill": str(SKILL)}
    (pasta / "trabalho" / "projeto.json").write_text(json.dumps(projeto, ensure_ascii=False, indent=1), encoding="utf-8")

    reel = pasta / "src" / "reel.json"
    if not reel.exists():
        # provisório, só para o molde compilar; os planos de verdade entram depois do plano aprovado
        quadros = round(info["duracao"] * info["fps"])
        reel.write_text(json.dumps({
            "fps": round(info["fps"]), "quadros": quadros, "master": {"w": info["w"], "h": info["h"]},
            "cabeca": {"x0": 0, "y0": 0, "x1": info["w"], "y1": info["h"]},
            "planos": [{"n": "1", "de": 0, "ate": quadros / round(info["fps"]), "lay": "full", "zoom": 1}],
        }, ensure_ascii=False, indent=1), encoding="utf-8")
    pal = pasta / "src" / "palavras.json"
    if not pal.exists():
        pal.write_text("[]", encoding="utf-8")

    if not (pasta / "node_modules").exists():
        print("Instalando o Remotion (npm install, uma vez por projeto)...")
        subprocess.run("npm install --no-audit --no-fund --loglevel=error", cwd=pasta, shell=True, check=True)

    print(f"Pronto: {pasta}")
    print(f"Bruto: {bruto.name}  {info['w']}x{info['h']}  {info['fps']} fps  {info['duracao']:.2f} s")
    if info["w"] > info["h"]:
        print("ATENÇÃO: o bruto é horizontal. O estilo do Alberto é gravado na vertical; confirme com a pessoa.")
    if abs(info["fps"] - 30) > 0.5:
        print("ATENÇÃO: o bruto não é 30 fps. A decupagem usa o fps do bruto; o reel sai a 30 fps.")


if __name__ == "__main__":
    main()
