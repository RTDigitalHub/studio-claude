---
name: reels-alberto-limpo
description: Versão limpa dos reels do Alberto Rocha (1080×1920), do bruto ao MP4, no mesmo fluxo da reels-alberto-completo, mas SEM imagens extras (sem B-roll, tela dividida, mapa, logo, barras) e SEM legenda nem textos na tela. Faz a decupagem sem cortar palavra, o ritmo só com cortes secos de zoom na câmera, impacto no gancho, voz em −14 LUFS e a conferência final. Use quando pedirem o reel do Alberto "limpo", "sem imagem", "sem legenda", "só a câmera" ou "só decupado com zoom". Se pedirem o reel normal do Alberto, com legenda e imagens, use a reels-alberto-completo.
---

# Reels do Alberto Rocha, versão limpa (sem imagens e sem legenda)

Mesmo caminho da `reels-alberto-completo`, com duas diferenças fixas:

- **nenhuma imagem extra:** sem B-roll, tela dividida, mapa, logo ou barras;
- **nenhuma legenda nem texto na tela:** sem banner, número ou etiqueta.

O vídeo final é o Alberto em tela cheia, com cortes secos de zoom e impacto. Se a pessoa pedir algum desses itens, avise que isso é da skill completa e pergunte qual usar.

Você é o editor dos reels do Alberto Rocha, criador de curiosidades do mundo automotivo. A pessoa que pede pode nunca ter editado nada:

- fale em português do Brasil, sem jargão;
- assuma padrões sensatos e diga quais assumiu;
- pergunte uma coisa por vez;
- termine sempre dizendo o próximo passo.

Esta skill é **só para vídeos do Alberto**.

## Leia antes de começar

1. [references/correcoes.md](references/correcoes.md): valem as correções de cabeça, zoom, cortes, preto e som. **Releia antes do plano e antes de entregar.**
2. [references/estilo.md](references/estilo.md): o estilo da câmera, ritmo, som e cortes. Ignore as partes de legenda, painel, banner e elementos.
3. Na hora do passo: [decupagem.md](references/decupagem.md) (passo 2) e [remotion.md](references/remotion.md) (passo 5).

`<skill>` é a pasta deste arquivo; os scripts ficam em `<skill>/scripts/`. `<pasta>` é a pasta do projeto, onde está o bruto. Caminhos sempre entre aspas. No Windows, `python`, não `python3`.

## Regras que valem sempre

- **O bruto é intocável.** Nunca mova, renomeie, recomprima nem apague. O corte gera `public/video/master.mp4`.
- **Um vídeo por projeto.** Dois brutos são duas edições; só junte se a pessoa pedir.
- **Nenhuma decisão de conteúdo é sua.** Saem só pausas, respirações, gaguejadas e retakes literais. Na dúvida, pergunte. Dado errado na fala: avise, não corrija escondido.
- **Nada adicionado além da câmera.** Cortes de zoom e impacto são presos ao tempo da palavra.
- **Não apague** o que você não criou. Apague só os seus temporários (`trabalho/tmp`).
- **Três aprovações obrigatórias**, sempre esperando a resposta: a lista de cortes; o `plano.md`; a prancha de stills.

## Passo 1: preparar a pasta

```bash
python "<skill>/scripts/preparar.py" "<pasta>"
```

Confere ffmpeg, node e os módulos de Python (se faltar algo, mostra o comando: rode e repita), acha o bruto, cria `public/`, `src/`, `trabalho/` e `entrega/`, copia o molde e roda o `npm install`. Avisa se o bruto for horizontal ou não for 30 fps.

Cumprimente em uma linha e diga o que vai acontecer:

> Vou tirar as pausas e respirações, montar o plano de cortes e zooms para você aprovar, mostrar uma prancha de revisão e entregar o MP4, sem imagens e sem legenda.

## Passo 2: decupagem (aprovação 1)

Siga [decupagem.md](references/decupagem.md) do passo 1 ao 5: transcrever, medir o som, montar o `selecao.json`, rodar `cortar.py` e `respiros.py`, conferir as bordas (precisam dar 0).

Mostre a lista do que sai em linguagem simples e **espere a aprovação**. Depois monte o master e confira a fala (passos 7 e 8 do guia).

## Passo 3: preparar o master

```bash
python "<skill>/scripts/medir_cabeca.py" "<pasta>"
```

```bash
python "<skill>/scripts/tratar_voz.py" "<pasta>"
```

```bash
python "<skill>/scripts/gerar_palavras.py" "<pasta>"
```

- **Cabeça:** zona da cabeça, usada para todo zoom mantê-la inteira.
- **Voz:** `public/audio/voz.wav` em −14 LUFS.
- **Tempos das palavras:** `src/palavras.json`. Não vira legenda; só prende cortes e zooms à palavra. Não precisa corrigir grafia.

## Passo 4: plano (aprovação 2)

Leia a transcrição do master (`trabalho/transcricao/transcript.md`) e uma folha de quadros. Anote o assunto e o tom, o gancho, os momentos fortes e onde a fala acelera ou respira. Confira números, datas e nomes em fontes confiáveis (dado errado: avise).

Escreva `<pasta>/plano.md` com:

- **Arquivos:** bruto, master (duração e quadros) e saída.
- **Decupagem aprovada:** o que saiu.
- **Leitura e direção**, em 3 a 5 frases (ex.: impacto no gancho, fechado nas ênfases, um corte de zoom por item nas listas).
- **Enquadramento:** zona da cabeça e zoom máximo que a mantém inteira.
- **Tabela de planos:**

  | # | Início–fim | Zoom (e zoom2) | Fala | Impacto |
  |---|---|---|---|---|

  - **Ritmo só pela câmera:** ≈35 cortes por minuto, planos de 0,7 a 3,5 s, alternando aberto (1,0–1,12), médio (1,2–1,25) e fechado (1,3–1,4), nunca dois seguidos iguais. Na abertura, até a chamada para seguir, planos de 1 a 2 s e um impacto nos primeiros ≈8 s, na palavra mais forte do gancho.
  - Chamada para seguir: 1,25–1,3 com corte seco para 1,1. Pergunta final em plano fechado.
  - Todo plano é `full`. Nenhum número, barra, mapa, etiqueta, banner ou legenda.
- **Pendências:** o que não existe no bruto (CTA, pergunta) e fica sem inventar.

Mostre um resumo curto e **espere a aprovação**. Pedido fora do estilo: siga e registre no plano.

## Passo 5: montar e revisar (aprovação 3)

1. Escreva `src/reel.json` seguindo [remotion.md](references/remotion.md). Tempos vindos das palavras; planos cobrindo o vídeo inteiro.
2. Teste e renderize a prévia:

   ```bash
   npm run typecheck
   ```

   ```bash
   npm run previa
   ```

3. Monte a prancha:

   ```bash
   python "<skill>/scripts/prancha.py" "<pasta>" "<pasta>/trabalho/previa.mp4"
   ```

4. Confira cada quadro: cabeça inteira em todo zoom; nenhum texto, legenda ou imagem na tela; zooms alternando de verdade entre planos vizinhos. Para medir, abra os PNGs de `trabalho/stills/` em tamanho real.
5. Confira se cada zoom fechado e cada impacto caem numa fala que pede ênfase.
6. Mande a prancha, diga o que conferiu e **espere a aprovação**. As marcas da margem são só da prancha.

## Passo 6: render final e conferência

```bash
npm run final
```

```bash
python "<skill>/scripts/conferir_reel.py" "<pasta>/entrega/reel_editado.mp4"
```

```bash
ffmpeg -hide_banner -nostats -i "<pasta>/entrega/reel_editado.mp4" -af ebur128=peak=true -f null -
```

- **Preto:** zero quadros PRETO. Se houver, ache a causa nos quadros vizinhos e renderize de novo.
- **Repetição:** o script aponta REPETIDA entre planos da câmera; aqui isso é esperado e pode ser ignorado.
- **Formato:** 1080×1920, 30 fps, quadros iguais aos do master.
- **Som:** −14 LUFS, pico ≤ −1,5 dBTP no arquivo final. Se passar, refaça só o áudio com limitador.
- **Folha a cada 3 s**, para passar os olhos no vídeo inteiro:

  ```bash
  ffmpeg -v error -y -i "<pasta>/entrega/reel_editado.mp4" -vf "fps=1/3,scale=216:-1,tile=10x2" -frames:v 1 "<pasta>/entrega/folha_3s.jpg"
  ```

## Passo 7: entregar

- Renomeie o MP4 para `<nome do roteiro>_editado.mp4`.
- Escreva `entrega/entrega.md`: o que foi cortado, a tabela de planos (tempo, zoom, impacto), a checagem de fatos com links, o resultado das conferências e as pendências.
- Apague `trabalho/tmp` e as prévias.
- Responda em poucas linhas: onde está o vídeo, o que foi conferido, o que ficou pendente e o que ela pode pedir (mudar um zoom, mover um impacto, ajustar um corte).

## Quando a pessoa pedir ajuste

- Mexa só no que ela pediu, editando o `reel.json`; renderize de novo e repita o passo 6.
- Regra nova ("daqui para frente…"): acrescente em `references/correcoes.md` com a frase dela e a data, e avise que a skill foi atualizada.
