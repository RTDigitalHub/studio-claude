# Alberto Rocha: passo a passo da edição de reels

Como editar um vídeo do Alberto, do bruto ao MP4. Pedido da pessoa de 27/11/2026, com as
respostas e a regra de imagens dela (27/11/2026) já aplicadas.
Este arquivo é o **roteiro de trabalho**. As medidas de cada elemento continuam em
[briefing-reels.md](briefing-reels.md) e as correções já cobradas em
[correcoes-reels.md](correcoes-reels.md). Onde houver divergência, manda: este arquivo →
`correcoes-reels.md` → `briefing-reels.md` → `identidade.md`.

Skill de apoio (scripts, fontes e molde do Remotion): `reels-alberto-completo`.
Conferência final: skill `conferencia-reels` + `tools/conferir_reel.py`.
Cenas de inspiração: `referencias/cenas/`.

---

## 0. Como o pedido chega

A pessoa diz:

- **qual vídeo** — está em `projetos/NNN. Alberto XXXX/video/`, na numeração de sempre;
- **qual versão**:
  - **versão A — "o Alberto aparece"**: tela dividida o tempo todo, Alberto em cima e imagem
    embaixo, como nos reels 008–013;
  - **versão B — "só imagens"**: a maior parte do vídeo é **imagem em tela cheia** com a voz dele
    por cima. O Alberto **continua aparecendo**: entra em **tela cheia, cabeça centralizada**, nas
    frases de ênfase quando não houver imagem que represente bem o que ele está falando;
- se existe a subpasta **`imagens/`** dentro da pasta do projeto, com fotos e vídeos que devem entrar.

Nenhuma dúvida vira suposição: se sobrar qualquer dúvida depois de ler este arquivo, **mande uma
lista numerada antes de seguir** e espere a resposta.

---

## 1. Abrir o projeto

1. Conferir a pasta: `video/` (bruto), `imagens/` (se houver), `prints/`.
2. Registrar no `orientacoes.md` do projeto: `Marca: Alberto Rocha`, a versão (A ou B) e a data.
3. Copiar `marcas/Alberto Rocha/fonte/` para a pasta do projeto (o Remotion só lê dentro de `projetos/`).
4. **O bruto é intocável.** Nunca cortar, sobrescrever, recomprimir ou apagar o arquivo original;
   toda a edição sai de uma cópia (`video/master.mp4`) gerada pela decupagem.

---

## 2. Transcrever e entender a fala

1. Transcrever com tempo por palavra: `tools/transcrever.py` → `transcricao/palavras.json`.
2. **Corrigir a transcrição** contra a fala: nomes próprios, marcas, modelos, nomes estrangeiros,
   números e datas. O Whisper erra nome de marca com frequência.
3. Ler a fala inteira antes de cortar qualquer quadro: assunto, tom, momentos fortes, dados, nomes,
   onde acelera e onde respira, e o que vai ser difícil de ilustrar.
4. **Marcar cada coisa concreta que ele cita** — canal, carro, pessoa, lugar, situação, objeto —
   com a palavra e o tempo exato em que ela é dita. Essa lista é a espinha do plano de imagens
   (seção 6).
5. Checar os dados citados em fonte confiável. Dado errado na fala: **avisar antes**, nunca
   corrigir escondido.

---

## 3. Cortes no bruto (decupagem)

Só depois de transcrever e analisar a fala.

1. `tools/decupagem/envelope.py` → `cortar.py` (o bruto fica intacto, sai `video/master.mp4`).
2. **Respiros e pausas longas saem sempre:** `tools/decupagem/respiros.py`, com
   `--folga-ini 1.0 --folga-fim 1.0` (a folga padrão de 70/100 ms come fala).
3. **Repetição de frase:** quando ele repete, ler o contexto e **ficar com a última versão** — ele
   estava se corrigindo. Se a última versão estiver pior ou incompleta, avisar em vez de escolher sozinho.
4. **A ordem da fala nunca muda.** Nenhuma frase é trazida de um lugar para outro; o corte só tira,
   nunca reordena.
5. Pausas entre frases ficam em ≈0,05–0,15 s. Micropausa dramática (0,3–0,5 s) só onde constrói
   expectativa e se o silêncio for limpo.
6. **Cuidado com o "s" final** (e "f", "x", "ch"): o `respiros.py` mantém até 400 ms de fricativa
   colada na palavra; conferir com `bordas.py` e devolver o buraco em vez de cortar no meio do som.
7. Rodar `conferir_fala.py` e **retranscrever o master**: a fala final tem que fazer sentido, sem
   repetição e **sem mudar o contexto** do que ele disse.
8. Guardar a lista do que foi cortado — ela vai na entrega.

---

## 4. Gancho (chamada de abertura)

A pessoa pede ajuda para criar uma boa chamada.

- **O gancho sai do começo da própria fala dele.** Nenhuma frase muda de lugar (seção 3.4).
  O trabalho é escolher onde a fala começa e como o texto na tela resume isso — não remontar o áudio.
- Entregar **3 opções de texto** antes do plano: frase curta (até ~10 palavras), caixa alta, do tipo
  "o que aconteceu / o detalhe que choca", cada uma apoiada no que ele diz nos primeiros segundos.
- **Não inventar fala.** Se o gancho exigir algo que ele não falou, dizer isso e propor o que dá
  para fazer com a fala existente.
- Um **impacto** (flash + tremida, sem som) nos primeiros ≈8 s, na palavra mais forte do gancho.
- O texto do banner que acompanha o gancho é da pessoa — ver seção 8, "Banner de manchete".

---

## 5. Material da pasta `imagens/`

Quando a pasta existe, ela tem **prioridade** sobre qualquer busca.

1. **Analisar tudo antes de usar**: todas as fotos e, principalmente, **todos os vídeos** — ver
   quadros de início, meio e fim de cada clipe, e varrer o clipe inteiro atrás dos problemas abaixo.
2. **Não entra** no corte:
   - trecho em que aparecem **legendas ou textos originais** daquele vídeo (legenda queimada,
     título, selo de emissora, marca d'água grande, interface de app);
   - trecho em que aparece **o rosto de outro expert** / só o rosto da pessoa que está nesses
     vídeos (talking head);
   - trecho com fade do preto na entrada ou na saída (vira pico de preto);
   - acidente com vítima, sangue, ou pessoa comum sem relação com o assunto.
3. Vídeo real vale mais que foto. Sem blur para preencher. Cada tomada entra **uma vez só** —
   dois recortes da mesma tomada contam como repetição.
4. **Faltou imagem para um trecho: pode buscar na internet, mas é obrigatório mandar as imagens
   para a pessoa aprovar antes de usar.** Nenhuma imagem baixada entra na edição sem o "pode usar"
   dela. Valem os mesmos vetos do item 2.
5. Anotar, por trecho: arquivo ou link, minuto usado, o que mostra, por que bate com a fala.

---

## 6. Imagem = fala (a regra principal)

**Usar o máximo possível de imagens que mostrem, de forma literal e dinâmica, o que o Alberto está
dizendo. Cada coisa concreta que ele cita — um canal, um carro, uma pessoa, um lugar, uma
situação — vira uma imagem na tela.**

### Regras

1. **Tempo exato:** a imagem entra **na palavra**, não antes e não no começo da frase. Gatilho
   sempre no `palavras.json`.
2. **Troca a cada nova informação**, mais ou menos **a cada 2–3 s**. Nenhuma imagem fica parada
   além disso. Na abertura, a troca é ainda mais rápida (1–2 s).
3. **Ordem de prioridade:**
   1. **a coisa real** que ele cita — print do canal real, o modelo exato do carro, a pessoa real;
   2. **a ação** que ele descreve — o carro fazendo aquilo, não o carro parado;
   3. **a imagem estereotipada** que representa a ideia (o investigador de sobretudo e lupa).
4. **Fala abstrata sem imagem que represente bem:** Alberto em **tela cheia, cabeça centralizada**.
   Nunca tapar buraco com imagem genérica.
5. Cada tomada entra uma vez só (seção 5.3).

### Exemplos

| Fala | O que entra |
|---|---|
| "um canal anônimo colocava Ferrari de colecionador para derrapar na lama" | print **desse canal real** em "canal anônimo"; **Ferrari derrapando na lama** em "derrapar na lama" — duas imagens, duas palavras |
| "um investigador descobriu de quem era esse canal anônimo" | um **investigador bem estereotipado** (sobretudo, chapéu, lupa) |
| "se você curte curiosidades do mundo automotivo, já clica em seguir" | **3 a 4 imagens de carros exóticos** em sequência rápida, ou 2 vídeos de carro exótico da pasta, em tela cheia |

### O que não fazer

- Imagem **genérica que não corresponde** ao que ele disse: ele fala "Ferrari" e aparece um
  esportivo qualquer; ele fala "lama" e aparece a Ferrari parada.
- Imagem que ilustra uma fala **que já passou** ou **que ainda não chegou**.
- Imagem com **legenda de outro vídeo** ou com o **rosto de outro expert**.

### No plano

Para cada coisa concreta marcada na seção 2.4, uma linha: palavra, tempo, o que a imagem **precisa
mostrar**, o que **não pode aparecer**, e de onde ela vem (pasta `imagens/` ou busca a aprovar).
Trecho sem imagem possível: marcar "Alberto tela cheia" e dizer por quê.

---

## 7. Plano de edição (`plano.md`) — ponto de aprovação

Tabela, um bloco por plano: **tempo · fala · layout · imagem (arquivo e minuto) · elemento · observação**.
Mais: o gancho escolhido, a lista do que foi cortado, as imagens a aprovar e as dúvidas.

**Nada é programado nem gerado antes da pessoa aprovar o plano.**

### Os três enquadramentos (ver `referencias/cenas/`)

| Enquadramento | Quando | Como |
|---|---|---|
| **Imagem em tela cheia** (`01-imagem-tela-cheia.png`) | base da versão B | a imagem ocupa 1080×1920; o assunto (carro, peça) **centrado perto de y≈950**, usando a tela toda |
| **Tela dividida** (`02-tela-dividida.png`) | base da versão A; na versão B, onde a cena pede o Alberto junto | Alberto em cima, imagem embaixo, emenda fixa em **y=1035**, painel em y 1035–1920 inteiro |
| **Alberto em tela cheia** (`03-alberto-tela-cheia.png`) | fala abstrata ou frase de ênfase sem imagem que represente bem; chamadas (seguir, comentar) | **cabeça centralizada na tela**, inteira, zoom 1,25–1,4; se a cabeça não couber, descer de 0,05 em 0,05 |

Em todos eles o enquadramento do Alberto vem da zona do rosto medida no vídeo inteiro
(`enquadrarRosto`), nunca de escala e deslocamento fixos.

### Legenda por enquadramento

| Enquadramento | Centro vertical da legenda |
|---|---|
| Imagem em tela cheia (versão B) | **y = 1387** |
| Tela dividida, com banner | y≈1160 |
| Tela dividida, sem banner | y≈1150 |
| Alberto em tela cheia | y≈1335 |

A legenda em y=1387 fica abaixo do assunto da imagem (centrado em y≈950), então não cobre o carro
nem a peça, e termina acima da zona segura (y≈1500).

---

## 8. Elementos

- **Legenda:** palavra por palavra, Outfit Bold ≈70 px, branca, contorno preto, pop de 0,12 s.
  Gatilho sempre no `palavras.json` — nada aparece antes de ser dito.
  **Revisar a legenda contra a fala** antes de renderizar.
- **Banner de manchete:** continua nas duas versões. **O texto é da pessoa: perguntar a ela antes
  de colocar e esperar o texto que ela mandar.** Nunca escrever o banner por conta própria.
  Caixa azul-marinho RGB(35,47,101), 2 linhas em caixa alta, Montserrat 700 / 800 (arquivos
  estáticos, não a variável), x 110–969.
  - Na tela dividida: y 944–1065, encostado na emenda, como hoje.
  - Na imagem em tela cheia: topo do banner em y≈944 também, para a posição não pular entre um
    enquadramento e o outro.
- **Números e estatísticas:** todo dado numérico falado vira **número gigante**, Outfit ExtraBold
  ≈220 px, topo em y≈1205, unidade abaixo. **Mostrar de forma dinâmica:** o número **conta**,
  crescendo ou decrescendo conforme o que ele está dizendo, chegando ao valor falado na palavra.
  Dois números colados: um plano para cada.
- **Comparação de dois valores falados:** gráfico de barras, tudo entre y 1210 e 1500.
- **Lugares:** todo país, cidade, rua, deserto, autódromo ou fábrica citado vira **mapa com motion**,
  com a peça pronta `src/_shared/mapa-painel.tsx` — terra creme, país em vermelho, pino amarelo com
  anel pulsante, rótulo em y≈1215, ponta do pino em y≈1435, zoom lento de aproximação. Lugar que já
  aparece na imagem (a fachada, a pista filmada) não precisa de mapa. Conferir a coordenada numa
  fonte e anotar no plano. O mapa é de países: para rua ou bairro, o país com o pino no ponto certo e
  o nome no rótulo.
- **Selo amarelo, etiqueta de nome, logo da marca do carro, impacto:** como no briefing,
  seções 3.6 a 3.11.
- **Zona segura, sempre:** nenhum texto, etiqueta, selo, logo, número ou gráfico abaixo de
  **y≈1500**, nem na coluna dos botões (x > ~950) de y≈1100 para baixo.
- **Identidade visual:** tudo do Alberto — Outfit (legenda e números), Montserrat (banner e
  etiquetas), azul-marinho RGB(35,47,101), amarelo RGB(254,188,6), cortes secos, sem emoji, sem
  música, **sem efeito sonoro**, sem moldura, sem marca d'água.
- **Ritmo:** ≈35 cortes/min; abertura trocando a imagem a cada 1–2 s; depois 2–3 s por informação
  (seção 6.2), dentro da faixa de 0,7–3,5 s.

---

## 9. Som

Voz do Alberto só: highpass 75 Hz, redução leve de ruído, EQ de presença, compressor,
**−14 LUFS**, true peak ≤ −1,5 dBTP. Conferir o pico **depois** da codificação AAC.
Sem música e sem efeito sonoro nenhum.

---

## 10. Stills de revisão — ponto de aprovação

Prancha de quadros (um por plano, minutagem e linhas-guia **fora da imagem**) + folha fala × imagem
com a nota "bate / fraco / errado". Todo "errado" é trocado **antes** de renderizar.
Nos stills: nenhum texto abaixo de y≈1500, elementos colados no topo do painel, assunto inteiro na
faixa visível, emenda em y=1035 nos planos divididos, assunto perto de y≈950 nos planos de imagem
cheia, cabeça inteira e centralizada nos planos de Alberto em tela cheia, sem blur.
Conferir também o ritmo: nenhuma imagem parada muito além de 3 s e nenhuma imagem fora do tempo
da palavra (seção 6).

A pessoa aprova os stills antes do render final.

---

## 11. Render e conferência final

1. 1080×1920, 30 fps, H.264 **CRF 16**, AAC 192 kbps 48 kHz. **Editar sem perder a qualidade do
   original:** o MP4 final sai do Remotion uma única vez e não passa por nenhuma segunda
   codificação de vídeo. Se o áudio precisar de limitador, refazer **só a trilha de áudio**
   (`-c:v copy`). Os clipes de B-roll entram na melhor resolução disponível e não são reduzidos.
2. Arquivo: nome do roteiro + `_editado.mp4`.
3. `python tools/conferir_reel.py "<mp4>"` — **sem nenhum quadro PRETO**; cada REPETIDA apontada
   tem que ser conferida nos stills (clipe noturno real pode ser falso positivo: corrige com leve
   brilho/contraste, não com recorte).
4. Duração igual à do master.
5. Rodar a skill `conferencia-reels`.

---

## 12. Entrega

- o MP4;
- a lista do que foi cortado no bruto;
- a tabela das imagens (tempo, frase, arquivo/link e minuto, o que mostra, aprovada em qual data);
- o gancho escolhido e as opções descartadas;
- a checagem dos dados citados;
- o que o `conferir_reel.py` acusou e o que foi conferido;
- as pendências (imagem que faltou, dado duvidoso).

---

## Pontos em que eu paro e pergunto

1. **Antes do banner de manchete** — a pessoa manda o texto.
2. **Imagens buscadas na internet** — ela aprova cada uma antes de entrar.
3. **`plano.md`** — aprovado antes de programar qualquer coisa.
4. **Stills de revisão** — aprovados antes do render final.
5. Dado errado na fala, imagem que não existe para um trecho, ou qualquer dúvida: lista numerada,
   antes de seguir.
