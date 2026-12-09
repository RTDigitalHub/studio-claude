# Decupagem do bruto

Do bruto sai o que não é fala: pausas, respiros, retakes e gaguejadas. **Nenhuma palavra é cortada**, e o arquivo bruto nunca é alterado. O corte vira um vídeo novo, `public/video/master.mp4`, e toda a edição é feita em cima dele.

## O que pode sair (e o que nunca sai)

- **Sai sem perguntar:**
  - silêncio, respiração, suspiro e ruído entre frases;
  - **retake literal**: a mesma frase regravada logo depois, com texto quase igual. Fica a **última** versão correta;
  - gaguejada.
- **Nunca sai por decisão sua:** nenhuma fala sai por "parecer redundante", "fugir do assunto" ou deixar o ritmo melhor. O Alberto segue um roteiro; o conteúdo é dele.
- **Na dúvida** (o retake não é literal, a frase muda de sentido), mostre os dois trechos à pessoa e pergunte.
- Dado errado na fala (ano, número, nome) não se corrige escondido: avise antes.

## Passo a passo

`<pasta>` é a pasta do projeto, `<bruto>` é o vídeo bruto na raiz dela e `<skill>` é a pasta desta skill.

1. **Transcrever o bruto:**

   ```bash
   python "<skill>/scripts/transcrever.py" "<pasta>/<bruto>" "<pasta>/trabalho/transcricao/bruto"
   ```

   A primeira execução baixa o modelo do Whisper (~1,6 GB).

2. **Medir o som:**

   ```bash
   python "<skill>/scripts/decupagem/envelope.py" "<pasta>/<bruto>" "<pasta>/trabalho/decupagem/envelope.npy"
   ```

   O histograma mostra dois picos: o silêncio da sala, à esquerda, e a fala, à direita. O limiar do passo 4 fica ~6 dB acima do silêncio da sala.

3. **Escolher as frases** em `<pasta>/trabalho/decupagem/selecao.json`, comparando com o `transcript.md`:

   ```json
   {
     "manter": [[2, 27], [32, 42]],
     "excluir": [{"de": 51.7, "ate": 56.2}],
     "incluir": []
   }
   ```

   - `manter`: faixas de linhas do `transcript.md` (numeração do arquivo) que ficam.
   - `excluir`: segundos do bruto que saem mesmo dentro de linhas mantidas, como um retake que o Whisper juntou numa frase só.
   - `incluir`: fala real que o Whisper não marcou com palavras.
   - Para achar retakes escondidos, procure frases que começam igual a menos de ~15 s uma da outra.

4. **Calcular os trechos** (o `--fps` é o do bruto, que o `preparar.py` mostra):

   ```bash
   python "<skill>/scripts/decupagem/cortar.py" "<pasta>/trabalho/transcricao/bruto" "<pasta>/trabalho/decupagem/selecao.json" "<pasta>/trabalho/decupagem/envelope.npy" "<pasta>/trabalho/decupagem/trechos_v1.json" --limiar -44 --fps 30 --pausa 0.30
   ```

   **4b. Tirar respirações, sempre** (padrão do Alberto):

   ```bash
   python "<skill>/scripts/decupagem/respiros.py" "<pasta>/<bruto>" "<pasta>/trabalho/decupagem/trechos_v1.json" "<pasta>/trabalho/decupagem/trechos.json" "<pasta>/trabalho/tmp"
   ```

   - O `respiros.py` acha a voz pelo vozeamento e corta o que não é voz entre frases. Ficam ~70 ms de silêncio antes e ~100 ms depois de cada bloco: pausas de ~0,1–0,15 s.
   - **O "s" no fim das palavras:** "s", "f", "x" e "ch" não têm voz. O script mantém até 400 ms de fricativa colada na palavra. Ao conferir, comece pelos finais com "s" ("Mercedes", "anos", "1902").
   - Não confie no Whisper para isso: no reel 008 ele marcou 1,26 s de ruído do microfone como a palavra "ele".

5. **Conferir as bordas** (tem de dar 0):

   ```bash
   python "<skill>/scripts/decupagem/bordas.py" "<pasta>/trabalho/decupagem/trechos.json" "<pasta>/trabalho/decupagem/envelope.npy"
   ```

   Trecho com som na borda = fala cortada. Devolva aquele buraco (junte os dois trechos em `trechos.json`) em vez de mexer no limiar, e rode de novo.

6. **Mostrar a lista de cortes à pessoa e esperar a aprovação.** Diga em linguagem simples o que saiu: "saíram 2 retakes (o primeiro 'Agora, mais de 20 anos…' e …), 14 respirações e a pausa de 4 s depois de 'implodiram o prédio'".

7. **Montar o master:**

   ```bash
   python "<skill>/scripts/decupagem/montar.py" "<pasta>/<bruto>" "<pasta>/trabalho/decupagem/trechos.json" "<pasta>/public/video/master.mp4" "<pasta>/trabalho/tmp"
   ```

8. **Transcrever o master e conferir a fala:**

   ```bash
   python "<skill>/scripts/transcrever.py" "<pasta>/public/video/master.mp4" "<pasta>/trabalho/transcricao"
   ```

   ```bash
   python "<skill>/scripts/decupagem/conferir_fala.py" "<pasta>/trabalho/transcricao/bruto/palavras.json" "<pasta>/trabalho/decupagem/trechos.json" "<pasta>/trabalho/transcricao/palavras.json"
   ```

   - Ouça no master cada ponto listado, começando pelos de "fala que não aparece".
   - Palavra realmente perdida: corrija a seleção e volte ao passo 4.
   - Variações do Whisper ("três" × "3", "pra" × "para") não são perda. No 012, o resultado foi 98,5% igual.

## Parâmetros

| Parâmetro | Valor | Onde |
|---|---|---|
| Limiar de silêncio | piso da sala + ~6 dB (em geral −44) | `cortar.py --limiar` |
| Pausa máxima antes do respiros | 300 ms | `cortar.py --pausa` |
| Folga antes / depois de cada bloco de fala | 70 / 100 ms | topo do `respiros.py` |
| Buraco sem voz que fica dentro da frase | até 120 ms | topo do `respiros.py` |
| Fricativa colada mantida | até 400 ms | topo do `respiros.py` |
