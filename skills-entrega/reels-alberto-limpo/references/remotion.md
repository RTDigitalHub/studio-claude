# O molde do Remotion (versão limpa)

O `preparar.py` copia um molde que monta o reel **só com a câmera do Alberto em tela cheia**: sem legenda, sem tela dividida, sem imagem, sem banner, número, etiqueta, logo, barras ou mapa. O código não muda de um vídeo para outro. O que é do vídeo fica em:

- `src/palavras.json`: `[palavra, início, fim]` do master. **Não vira legenda**: serve só para prender cortes e zooms à palavra exata. Não precisa revisar a grafia.
- `src/reel.json`: duração, cabeça do Alberto e lista de planos.

## O que o molde garante sozinho

- Todo plano é `"full"`. Plano `top`, `clipe`, `banner`, `etiqueta`, `logo`, `numero`, `barras` ou `mapa` **dá erro** no render.
- Cabeça sempre inteira: se o zoom a cortar, o render avisa.
- Planos sem buraco nem sobreposição, somando a duração do master.
- Cortes secos, sem fade. O som é só a voz (`public/audio/voz.wav`, −14 LUFS).

## Formato do `src/reel.json`

```json
{
  "fps": 30,
  "quadros": 1792,
  "master": {"w": 720, "h": 1280},
  "cabeca": {"x0": 152, "y0": 228, "x1": 700, "y1": 834},
  "planos": [
    {"n": "1", "de": 0, "ate": ["trailer", 1.36], "lay": "full", "zoom": 1.0},
    {"n": "2", "de": ["trailer", 1.36], "ate": ["em", 4.22], "lay": "full", "zoom": 1.3, "impacto": ["cima", 3.1]},
    {"n": "3", "de": ["em", 4.22], "ate": ["Você", 55.94], "lay": "full", "zoom": 1.12, "zoom2": {"em": ["já", 13.02], "valor": 1.25}},
    {"n": "4", "de": ["Você", 55.94], "ate": 59.7333, "lay": "full", "zoom": 1.28, "zoom2": {"em": ["seguir", 57.1], "valor": 1.1}}
  ]
}
```

- **Tempos** (`de`, `ate`, `em`, `impacto`): segundos do master ou `[palavra, perto de quantos segundos]` (prefira a palavra). O primeiro plano começa em `0`, o `ate` de um é o `de` do seguinte, o último termina em `quadros / fps`.
- **Ritmo pela câmera:** sem imagem, a variação vem dos cortes secos de enquadramento. Alterne aberto (1,0–1,12), médio (1,2–1,25) e fechado (1,3–1,4) a cada frase ou ideia, nunca dois planos seguidos com o mesmo zoom. Abertura com planos de 1 a 2 s.
- **`zoom2`:** corte seco no meio do plano. Chamada para seguir: `"zoom": 1.28, "zoom2": {"em": ["seguir", …], "valor": 1.1}`.
- **`impacto`:** tremida + flash de 2 quadros. Um nos primeiros ≈8 s, na palavra mais forte do gancho; depois só num choque real da fala.
- Se o render disser que a cabeça foi cortada, baixe o zoom de 0,05 em 0,05.

## Comandos (na pasta do projeto)

```bash
npm run typecheck
```

```bash
npm run previa
```

```bash
npm run final
```

- `previa` grava `trabalho/previa.mp4` em meia resolução; `final` grava `entrega/reel_editado.mp4`.
- Quadro em tamanho real: `npx remotion still src/index.ts Reel trabalho/stills/q.png --frame=1076`.
