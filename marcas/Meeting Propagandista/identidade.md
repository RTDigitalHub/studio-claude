# Meeting Propagandista: identidade visual

**Uso exclusivo:** vídeos de **Euber Lisboa** para o evento **Meeting Propagandista** (produto na tela: *Meeting Propaganda Consultiva*). Nada desta pasta vai para vídeos de outros clientes: fonte, logo, cores, ícones, referências e depoimentos.

O primeiro vídeo com esta identidade é o `projetos/001. VSL1`, entregue em `edicoes/001. VSL1/vsl1-final-v2.mp4`. O código dele está em `src/videos/vsl1/`.

## O que tem nesta pasta

| Pasta | Conteúdo |
|---|---|
| `fonte/` | Cal Sans (`CalSans-Regular.ttf`), usada em legendas, títulos e rótulos |
| `logo/` | `LOGOS meeting.png`: 1080×1080, texto branco e arcos amarelos, área útil ≈ x 75–1005, y 400–660 |
| `referencias/` | 3 prints de estilo e `icones.jpg` (estilo dos ícones). São referência, não entram no vídeo |
| `depoimentos/` | 4 prints de WhatsApp de alunos, já grifados em amarelo, com nomes e fotos ocultados |

## Ao começar um projeto desta marca

1. **Copie para a pasta do projeto** (`projetos/NNN. nome/`) a `fonte/`, a `logo/` e os depoimentos que forem usados.
   - O Remotion só enxerga arquivos dentro de `projetos/` (`staticFile`).
   - A cópia também mantém o projeto completo, mesmo se a marca mudar depois.
2. **Registre no `orientacoes.md` do projeto:** `Marca: Meeting Propagandista`.
3. **Reaproveite o código de `src/videos/vsl1/`.** Copie para a pasta do vídeo novo em `src/videos/` e troque só o que é daquele vídeo (cenas, tempos, textos):
   - `tema.tsx`: cores por fundo;
   - `icones.tsx`: ícones;
   - `pecas.tsx` e `especiais.tsx`: animações;
   - `camera.tsx`: enquadramentos e legenda.
4. Siga esta página. O pedido da pessoa vem por cima: quando ela pedir outra coisa, siga o pedido e registre no plano.

## 1. Formato e margens

- Vertical **1080×1920**, 30 fps, MP4, para Reels.
- **Margens seguras** (y = 0 no topo):
  - topo livre de **200 px**;
  - a cabeça do expert (cabelo, orelhas e queixo) nunca passa de **y = 1074**;
  - nenhuma legenda, texto, card ou informação importante passa de **y = 1425**.
- Meça a zona do rosto **de cada vídeo** (1 quadro por segundo) e calcule todo enquadramento com `enquadrarRostoVertical`. Ampliação máxima de ~2,4×, para não perder nitidez.
- Os primeiros segundos mostram o rosto do Euber.

## 2. Cores

**Paleta:**

| Uso | Cor |
|---|---|
| Fundo | azul-marinho `#091828` |
| Destaque e "luz" | amarelo `#f7b612` |
| Texto | branco `#ffffff` |
| Painéis | `#10243d`, `#163052` |
| Estado negativo ou "antes" | cinza `#6b7a90` |
| Só o ícone ✗ | vermelho `#e5484d` |

**Fundos das telas cheias:** alterne fundo **azul** e fundo **branco** entre uma tela cheia e outra. Texto e ícones trocam de cor para manter o contraste.

- **Fundo azul:** gradiente radial do centro `#0f2440` para `#091828`, com vinheta `#050e19` nas bordas e um brilho amarelo difuso (10%) no terço de cima.
  - Texto branco; texto secundário `#c3ccd8`.
  - Destaque: palavra em **amarelo**.
- **Fundo branco:** gradiente `#ffffff` → `#eef1f6` → `#e3e8ef`.
  - Texto azul-marinho; secundário `#3c4c63`; apagado `#a3adbb`.
  - Destaque: palavra em azul com **marcador amarelo** atrás (faixa na metade de baixo da palavra).
- **Sobre o vídeo:** todo texto, ícone ou logo leva fundo azul translúcido `rgba(9,24,40,.82)` e/ou sombra forte (`0 8px 26px rgba(0,0,0,.65)`), para descolar da imagem.
  - O cenário do Euber tem lâmpadas acesas no alto: nada de texto ou logo sem sombra sobre elas.

## 3. Tipografia

- **Cal Sans** em tudo.
- **Tamanhos:**
  - títulos de tela cheia: ~96 px;
  - palavra de impacto: 130–170 px;
  - itens de lista: ~60 px;
  - rótulos de ícone: no mínimo 30 px.
- **Pontuação** igual à da copy: pergunta com "?", afirmação com ponto.
- Na tela, as frases aparecem **completas** e na **ordem em que foram faladas**.
- Quando a frase tem uma parte introdutória e uma pergunta ("Aqui tem uma grande questão: Como…?"), a introdução vai menor e a pergunta maior.
- **Grafias da marca:**
  - Euber Lisboa;
  - Meeting Propaganda Consultiva;
  - propaganda consultiva;
  - escuta ativa;
  - propagandista.

## 4. Legendas

- Cal Sans, **58 px** (50 px na tela dividida), branca, centralizada.
  - Sem caixa de fundo, com sombra `0 4px 16px rgba(0,0,0,.8)`.
- **No máximo 3 palavras** (até ~20 caracteres) por bloco. O bloco quebra em pausa maior que 0,35 s ou em pontuação.
- O bloco aparece **inteiro de uma vez**, sem ir se completando palavra a palavra e sem fade.
- A legenda é **contínua**: cada bloco fica na tela até o próximo começar e só some em pausas longas (0,8 s depois da última palavra).
- A palavra que está sendo falada fica **amarela**. No fundo branco, o texto fica azul e a palavra falada ganha **marcador amarelo**.
- **Posição:**

  | Layout | Topo da legenda (y) |
  |---|---|
  | Câmera cheia | ~1130 (entre o queixo e 1425) |
  | Tela dividida | ~566 (acima da cabeça do expert) |
  | Tela cheia | ~1230 |

## 5. Layouts e câmera

O expert é um plano único e fixo. O dinamismo vem de reenquadramento, zoom, cortes e composição.

- **A (câmera cheia, aberta, 2,0×)** e **A+ (fechada, 2,4×)**: alternam nas emendas do corte, com no mínimo 2 s entre trocas.
  - Entre trocas, há um push-in lento de 3%.
  - Elementos pequenos sobre a câmera ficam na faixa do topo (~212–322) ou sobre o tronco (~930–1100), sempre com fundo e sombra.
- **B (tela dividida)**:
  - animação em cima (~215–535);
  - legenda logo abaixo;
  - expert embaixo (1,25×, cabeça terminando em 1074).
  - O painel azul desce sobre a câmera com degradê na borda, e a base da tela fecha com degradê para o azul.
- **C (tela cheia)**: a animação domina (~230–1130) e a legenda vai embaixo. O fundo alterna azul e branco.
- **Transições de 0,9 s**, curva suave (ease in-out cúbica), com uma única instância do vídeo, sempre animando o contêiner.
  - A animação só aparece quando a câmera está ~70% assentada.
  - As saídas são fade de 0,3 s.
- **Volte à câmera** nas frases de virada, nas emocionais e quando o expert fala direto com quem assiste.

## 6. Como as animações surgem

- Todo gatilho vem da **palavra exata** no `palavras.json`. Nada aparece antes de ser dito.
- **Estímulo visual a cada ~3 s:** troca de zoom, novo ícone, nova cena ou mudança de estado. Nada de animação gratuita.
- **Entrada padrão:** mola sem quique (damping 18, stiffness 140). O elemento sobe 50 px, cresce de 90% para 100% e aparece.
- **Ícones:**
  - entram com mola, de 60% a 100%;
  - **acendem** (ficam amarelos, com halo radial amarelo atrás) ou **apagam** (ficam cinza) no momento da fala;
  - o selo **✓ amarelo** ou **✗ vermelho** estoura no canto com mola.
- **Títulos:** palavra por palavra, cada uma no tempo em que é dita, subindo 24 px. A palavra-chave entra com destaque.
- **Listas na tela dividida:** um item por vez (ícone grande + texto curto).
  - O novo sobe e o anterior sai para cima.
  - Pontinhos de progresso embaixo; o atual vira uma pílula amarela.
- **Números:** contam do zero, em card de contorno fino. Número grande, símbolo (%, R$) em cinza.
- **Fotos:**
  - moldura branca de 10 px, leve giro (−3°) e sombra longa;
  - zoom lento de 5%;
  - preto e branco para personagens históricos.
- **Depoimentos:**
  - em tela cheia, empilhados, um por vez, inclinados ±2–3°, com cantos arredondados (26 px) e zoom lento de 4%;
  - o anterior recua e escurece;
  - só o balão da conversa, sem as bordas do print.
  - **Sem marca-texto animado**: os prints já vêm grifados.
- **Logo:** revelada da esquerda para a direita (0,9 s).
- **Brilho:** halo amarelo radial atrás do elemento principal (luz quente como acento).
- **CTA:** pílula amarela com texto azul ("Quero conhecer o Meeting"), pulsando de leve, com uma seta amarela quicando embaixo.

**Conceitos viram metáforas animadas, não parágrafos.** Exemplos que funcionaram:

- palavra errada **cortada ao meio** por uma lâmina amarela, com a palavra certa surgindo maior e amarela embaixo (EXPOSITIVA → CONSULTIVA);
- **cabo de guerra** em que os dois puxam e um cai;
- **ondas de som** batendo numa parede × entrando no ouvido;
- **caminho (roadmap)** tracejado com paradas numeradas que acendem e um boneco andando;
- **prédios** (consultórios) com ✗;
- **balões de pensamento** sobre o propagandista;
- **pilares** subindo;
- **carrossel de aulas**, com a aula falada vindo para o centro;
- **área de membros** no estilo Hotmart (tela escura, laranja `#f04e23`, módulos, barra de progresso, cursor clicando, certificado), sem a logo da Hotmart;
- **caixa de bônus** que se abre e solta os itens;
- **passos 1-2-3-4** num caminho horizontal, junto da logo.

## 7. Ícones

- Estilo de **`referencias/icones.jpg`**: glifos de negócios **sólidos**, preenchidos, de uma cor só.
  - Silhueta simples, cantos levemente arredondados.
  - Sem contorno, sem gradiente, sem 3D, sem emoji.
- Detalhes internos **vazados na cor do fundo**: janelas do prédio, gravata do propagandista, estetoscópio do médico.
- A cor segue o fundo: branco no azul, azul-marinho no branco, amarelo quando aceso, cinza quando apagado.
- Grandes (120–200 px), com rótulo curto de 1 a 3 palavras embaixo.
- **Mais ícones, menos texto:** cada ideia vira ícone + poucas palavras.
- Base pronta em `src/videos/vsl1/icones.tsx`:
  - pessoas e profissões: pessoa, médico, propagandista, perfil;
  - lugares e objetos: prédio, porta, parede, maleta, livro, roteiro, certificado, presente, lápis, amostra;
  - ideias: alvo, lâmpada, cabeça, coração, orelha, balão, pergunta, peça, copiar, cadeado;
  - tempo e dinheiro: relógio, calendário, gráfico, medalha, cifrão;
  - sinais: play, megafone, pino, ✓, ✗.

## 8. Direção

- Leitura das referências (`referencias/`): **escuro, minimalista, muito respiro, luz quente como acento**.
  - Figuras com destaque iluminado no meio da multidão.
  - Pontos de luz ligados por linha tracejada.
  - Cards de contorno fino com número grande.
- Alterne câmera, tela dividida e tela cheia ao longo do vídeo, sem repetir o mesmo layout por muito tempo.
- Público: **propagandistas da indústria farmacêutica**. Os ícones e as cenas falam desse mundo: médico, consultório, maleta, amostra, visita.
- Se a fala cita algo que pede imagem (foto, print, logo) e não há arquivo, diga exatamente o que falta.

## 9. Decupagem (se o vídeo for a gravação bruta)

Os vídeos do Euber chegam como gravação bruta, com retakes e conversas com o teleprompter.

**Use a ferramenta do studio, `tools/decupagem/`**, seguindo o passo a passo do `LEIA-ME.md` dela. Não escreva um corte novo do zero: foi um corte feito à mão que comeu o fim de palavras na primeira versão da VSL 001.

- Compare com a copy:
  - saem retakes, conversas de bastidor e pedidos ao teleprompter;
  - ficam as mudanças de palavra que o expert fez, porque o sentido é o mesmo.
- Remova pausas e respiros **a partir de 300 ms** (`--pausa 0.30`).
- **Nunca corte palavra.**
  - O corte só acontece onde o som já caiu ao silêncio da sala.
  - Meça o silêncio de cada gravação com o `envelope.py`; na VSL 001, o limiar foi `-44`.
- **Antes de montar:** o `bordas.py` precisa dar **0 trechos com som na borda**.
- **Mostre a lista de cortes** para aprovação antes de gerar o vídeo cortado.
- **Depois de montar:**
  - transcreva o vídeo cortado e rode o `conferir_fala.py`;
  - ouça cada ponto listado;
  - informe o resultado à pessoa (porcentagem de palavras iguais e o que foi ouvido).

## 10. Revisão e entrega

- Pontos de aprovação:
  1. lista de cortes;
  2. plano;
  3. quadros de revisão;
  4. render final.
- Nos quadros de revisão, a imagem vai **limpa**: minutagem e linhas-guia ficam **fora** do quadro.
- Antes do render, confira:
  - contraste de tudo que fica sobre o vídeo;
  - margens (1074 e 1425);
  - pontuação igual à copy.
- Entregue em `edicoes/[NNN. nome]/`, com a duração igual à do vídeo cortado e o áudio original uma única vez.
- **Temporários fora do disco C:**
  - O `npm run studio` e o `npx remotion render` já usam a pasta definida em `studio.local.json`.
  - Scripts próprios que chamam a API do Remotion direto (`@remotion/bundler` ou `@remotion/renderer`) precisam de `TEMP` e `TMP` apontando para essa mesma pasta.
  - Apague as sobras ao terminar.
