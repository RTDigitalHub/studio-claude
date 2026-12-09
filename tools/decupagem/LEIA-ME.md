# tools/decupagem/

Decupagem da **gravação bruta**: sai o que não é fala (pausas, respiros, retakes, bastidor) e **nenhuma palavra é cortada**.

- O arquivo original fica intacto. O corte vira um vídeo novo (`video/master.mp4`), e a edição é feita em cima dele.
- Só use quando a pessoa pedir decupagem ou o guia da marca mandar.

Este é o método da versão 2 da VSL 001. Na versão 1, o corte foi feito com o limiar de -40 dB e comeu o fim de palavras ("2020", "médico", "atraente", "técnico"). A versão 2 só corta onde o som já caiu ao silêncio da sala.

## Passo a passo

Os caminhos abaixo são de exemplo. `P` é a pasta do projeto, por exemplo `projetos/003. nome`.

1. **Transcrever o bruto:**

   ```bash
   python tools/transcrever.py "P/video/bruto.mp4" "P/transcricao/bruto"
   ```

2. **Medir o som:**

   ```bash
   python tools/decupagem/envelope.py "P/video/bruto.mp4" "P/decupagem/envelope.npy"
   ```

   O histograma mostra dois picos: o silêncio da sala, à esquerda, e a fala, à direita. O limiar do passo 4 fica cerca de 6 dB acima do silêncio da sala. Na VSL 001, a sala estava em -50 dB, e o limiar foi -44.

3. **Escolher o que fica**, comparando a transcrição com a copy, em `P/decupagem/selecao.json`:

   ```json
   {
     "manter": [[2, 27], [32, 42]],
     "excluir": [{"de": 276.5, "ate": 288.6}],
     "incluir": [{"de": 425.7, "ate": 431.5}]
   }
   ```

   - `manter`: faixas de linhas do `transcript.md` (numeração do arquivo) que ficam.
   - `excluir`: segundos que saem mesmo dentro de linhas mantidas, como um retake que o Whisper juntou numa frase só.
   - `incluir`: fala real que o Whisper não marcou com palavras.

   Saem retakes, bastidor e pedidos ao teleprompter. Ficam as mudanças de palavra que o expert fez. Quando houver dúvida, transcreva sem o filtro de silêncio (VAD) para achar retakes escondidos.

4. **Calcular os trechos:**

   ```bash
   python tools/decupagem/cortar.py "P/transcricao/bruto" "P/decupagem/selecao.json" "P/decupagem/envelope.npy" "P/decupagem/trechos.json" --limiar -44 --fps 30 --pausa 0.30
   ```

   - O `--fps` deve ser o fps do bruto (confira com `ffprobe`).
   - O `--pausa` é a pausa máxima que fica no vídeo; acima disso, sai. O padrão é 300 ms.

   **4b. Tirar respirações** (padrão da marca Alberto Rocha; use também quando a pessoa reclamar de respiro ou suspiro). Renomeie a saída do passo 4 para `trechos_v1.json` e rode:

   ```bash
   python tools/decupagem/respiros.py "P/video/bruto.mp4" "P/decupagem/trechos_v1.json" "P/decupagem/trechos.json" "<pasta temporária no D>"
   ```

   - O `cortar.py` só corta silêncio; respiração e ruído do microfone ficam acima do limiar. O `respiros.py` detecta a voz pelo vozeamento e corta o que não é voz entre frases, mantendo os "s" finais.
   - Não confie no Whisper para isso: no projeto 008 ele marcou 1,26 s de ruído como a palavra "ele".
   - **Tempo de pausa:** por padrão ficam 1 s de silêncio antes e depois de cada bloco de fala entre frases, e **3 s** na borda do último trecho de fala do vídeo inteiro (ela para de falar e o vídeo só acaba 3 s depois — evita cortar a CTA/tarja final, que às vezes termina baixa/arrastada). Esses valores vieram da experiência real do projeto da Venícia (C0314): com os 70/100 ms antigos, a conferência de fala perdia palavra no fim; com 1 s/3 s bateu 100%. Buracos sem voz menores que 0,12 s não são cortados (ficam dentro da frase). Valores no topo do `respiros.py` (`FOLGA_INI`, `FOLGA_FIM`, `FOLGA_FIM_FINAL`); dá pra sobrescrever com `--folga-ini`/`--folga-fim`/`--folga-fim-final` se algum projeto precisar de outro valor.
   - **O "s" no fim das palavras:** "s", "f", "x" e "ch" não têm voz e somem junto com a respiração se o corte olhar só o vozeamento. O `respiros.py` estende cada bloco por até 400 ms de fricativa colada (muitas passagens por zero e acima de −41 dB). No 008, o "s" final ficou acima de −40 dB e a respiração entre −43 e −48 dB: é essa diferença que separa os dois. Ao ouvir a conferência, comece pelos finais com "s".
   - Se o passo 5 acusar som na borda, devolva aquele buraco (junte os dois trechos) em vez de mexer no limiar.

5. **Conferir as bordas** (é obrigatório dar 0):

   ```bash
   python tools/decupagem/bordas.py "P/decupagem/trechos.json" "P/decupagem/envelope.npy"
   ```

   Se der algum trecho com som na borda, há fala cortada. Ajuste o limiar ou a seleção e rode o passo 4 de novo.

6. **Mostrar a lista de cortes à pessoa e esperar a aprovação.**

7. **Montar:**

   ```bash
   python tools/decupagem/montar.py "P/video/bruto.mp4" "P/decupagem/trechos.json" "P/video/master.mp4" "<pasta temporária no D>"
   ```

8. **Conferir a fala:**

   ```bash
   python tools/transcrever.py "P/video/master.mp4" "P/transcricao"
   ```

   ```bash
   python tools/decupagem/conferir_fala.py "P/transcricao/bruto/palavras.json" "P/decupagem/trechos.json" "P/transcricao/palavras.json"
   ```

   - Ouça no vídeo cortado cada ponto listado, começando pelos de "fala que não aparece".
   - Palavra realmente perdida: corrija a seleção ou o `incluir` e volte ao passo 4.
   - Na VSL 001, o resultado foi 99,4% de palavras iguais e 12 pontos para ouvir, quase todos variações do Whisper ("três" × "3", "pra" × "para").

## Valores da VSL 001 (ponto de partida)

| Parâmetro | Valor |
|---|---|
| Pausa máxima | 300 ms |
| Limiar | -44 dB (sala em -50, fala em -28) |
| Folga antes de cada trecho | 60 ms |
| Folga depois de cada trecho | 120 ms |
| Consoante solta grudada na palavra | até 180 ms de distância e 250 ms de duração |
| Buraco de som contado como fala contínua | até 80 ms |

Esses valores ficam no topo do `cortar.py`.
