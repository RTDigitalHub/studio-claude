# Alberto Rocha: correções dos reels

> **Versão limpa:** aqui não há legenda, painel de imagem, banner nem elementos de texto. Valem só as correções sobre cabeça inteira, zoom, cortes secos, preto e som; ignore as de texto, painel, blur e imagem repetida.

Correções que a pessoa pediu nas conversas dos reels 008 a 013. Elas valem para todo reel novo do Alberto. As medidas detalhadas estão em [estilo.md](estilo.md); este arquivo junta as correções num lugar só e diz como conferir cada uma antes de entregar. Quando a pessoa pedir uma correção nova, acrescente-a aqui com a frase dela e a data.

O molde do Remotion já garante várias delas por construção (posições fixas, painel fixo, planos sem buraco). O `recortar_painel.py` barra fade, trecho curto e repetição antes do render, e o `conferir_reel.py` confere o MP4 final.

## 1. Nenhum texto na parte de baixo da tela

**Pedido (27/10/2026, reel 009):** "no segundo 50, por exemplo, aparece uma etiqueta embaixo [...] E essa etiqueta está bem abaixo. Quando for aparecer alguma etiqueta ou palavra do tipo, deixe mais próxima à margem de cima."

**Por quê:** no Reels, a parte de baixo fica coberta pelo nome de quem postou, pela legenda do post e pelos comentários. A coluna da direita tem os botões de curtir e comentar.

**Regra:**
- Nenhuma faixa de texto, etiqueta, selo, logo, número ou gráfico abaixo de **y≈1500**.
- Nada de texto na coluna da direita (x > ~950) de y≈1100 para baixo.
- Abaixo de 1500 fica **só a imagem**.

## 2. Nenhum texto baixo demais

**Pedido:** o mesmo do item 1: "deixe mais próxima à margem de cima".

**Regra:** os elementos do painel ficam **colados no topo dele**, logo abaixo da legenda palavra por palavra, e não soltos no meio ou embaixo.

| Elemento | Posição |
|---|---|
| Legenda palavra por palavra | centro em y≈950 na área do Alberto (y≈850 com banner), y≈1335 (câmera cheia) — ver item 7 |
| Banner de manchete | y 944–1065 |
| Etiqueta de nome, logo | canto superior esquerdo do painel, topo em y≈1215 |
| Número gigante | topo em y≈1205, termina antes de y≈1500 |
| Gráfico de barras | tudo entre y 1210 e 1500 |
| Mapa | rótulo em y≈1215, ponta do pino em y≈1435 |

Se o texto não cabe até y 1500, encurte o texto, não a fonte nem a regra.

## 3. Encaixe de cada imagem no painel

**Pedidos:**
- 27/10/2026, reel 012: "no 8 segundos, a imagem da toyota andando está muito baixa e o carro vai ser tampado pela tela do reels quando postado".
- 28/10/2026: "No briefing, diga sobre posicionar as imagens de forma adequada. Se precisar adicionar zoom nessas imagens."

**Regra:**
- O assunto (carro, peça, pessoa) fica na parte do painel que aparece no Reels: entre a legenda (y≈1195) e y≈1500, centrado perto de y≈1350 e fora da coluna de botões (x < ~950).
- Se o assunto cai abaixo de 1500, **amplie e suba o recorte**, até ≈1,5× o cover.
- Se nem assim ele sobe, troque o trecho ou o clipe.
- O assunto também não pode sair cortado pelas bordas do painel.
- **Nunca preencher o painel com imagem desfocada (blur).** A pessoa reprovou e apagou a edição inteira do 012 por isso (28/10/2026).

## 4. Todas as imagens do mesmo tamanho

**Pedido (28/10/2026):** "O espaço em que as imagens vão ser inseridas devem ser do mesmo tamanho que as demais imagens. Porque eu percebi que ao editar, algumas imagens de carros estão mais altas [...] do que outras."

**Regra:**
- Em todo plano com a tela dividida, a emenda fica em **y=1035** e o painel ocupa **y 1035–1920 inteiro**, com ou sem banner e com qualquer imagem.
- Nenhuma imagem entra menor, mais alta ou mais baixa que as outras.
- A linha da divisão não pula de um plano para o outro.
- O que se ajusta é o recorte dentro do painel, nunca o tamanho do painel.

## 5. Nenhum pico de preto, nenhum trecho sem imagem

**Pedido (28/10/2026, reel 010):** "tem alguns picos pretos na imagem. Precisamos ter cuidado com isso. Como, por exemplo, no segundo 10.3."

**Regra:**
- Nenhum quadro com o painel preto, vazio ou quase preto, nem por um quadro só. Isso vale do primeiro ao último quadro do vídeo.
- **Causas já vistas:**
  - **Arredondamento na `<Cena>`** (010): o arredondamento abria um buraco de 1 quadro entre planos vizinhos. O certo é `from = round(de*fps) - round(pai*fps)` e `duração = round(ate*fps) - round(de*fps)`. O molde da skill já faz assim e ainda dá erro se os planos deixarem buraco.
  - **Fade do vídeo original** (012, entregue em 03/11/2026, quadro 1076, 35,87 s): o clipe baixado abria com fade do preto. Escolha o início do trecho **depois** do fade e o fim **antes** de qualquer fade de saída.
  - **Plano mais curto que a fala**, ou um clipe que acaba antes do fim do plano: o painel fica vazio.
- **Conferência:** rode `python <skill>/scripts/conferir_reel.py "<mp4>"` no MP4 final, antes de entregar. As pranchas de stills não pegam isso, porque mostram só um quadro por plano.
- O flash branco de impacto (2 quadros) é intencional; o preto nunca é.

## 6. Nenhuma imagem repetida

**Pedido (28/10/2026, reel 010):** "Precisamos trocar a imagem no início, no segundo 8:27. Porque ele repete a mesma imagem, que foi utilizada no segundo anterior [...] Evite repetir imagens e, se necessário, baixe outras."

**Regra:**
- Cada fonte e cada tomada entram **uma vez só** no vídeo.
- Dois recortes da mesma tomada (a mesma rua, o mesmo perfil, o mesmo compartimento) contam como repetição.
- Se faltar material, baixe outras fontes.
- Sem imagem validada para um trecho, use o Alberto em câmera cheia e avise a pessoa, em vez de repetir.
- O `recortar_painel.py` e o `conferir_reel.py` também apontam planos com a mesma imagem no painel; confira cada par nos stills.

## 7. Legenda fica na área do Alberto, não na do painel

**Pedido (19/11/2026, projeto 061):** "Deixe a legenda na tela do Alberto quando a tela estiver dividida [...] para que a legenda fique na parte superior."

**Por quê:** na tela dividida a legenda ficava em y≈1150–1160, que é **dentro do painel** (que começa em y=1035), não sobre o Alberto. A pessoa quer a legenda sempre sobre a imagem dele.

**Regra:**
- Na tela dividida, a legenda palavra por palavra fica na área do Alberto: centro em **y≈950** sem banner, **y≈850** com banner (ambos dentro de 0–1035/0–944).
- Em câmera cheia, continua em y≈1335 (sem mudança).
- `src/base.tsx`, constante `LEGENDA_Y`.

## Antes de entregar

1. Nos stills (um por plano):
   - nenhum texto abaixo de y≈1500;
   - elementos colados no topo do painel;
   - assunto inteiro na faixa visível;
   - emenda sempre em y=1035;
   - sem blur.
2. No MP4 final: `python <skill>/scripts/conferir_reel.py "<mp4>"` sem nenhum PRETO. Cada REPETIDA apontada precisa ser conferida.
3. Na entrega, diga o que foi conferido e o que o script acusou.
