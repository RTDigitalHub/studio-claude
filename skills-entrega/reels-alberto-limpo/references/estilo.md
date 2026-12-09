# Alberto Rocha: estilo dos reels

Passado pela responsável pela conta em 27/10/2026 (reel 008) e corrigido nos reels seguintes (009 a 013). As correções mais cobradas estão juntas em [correcoes.md](correcoes.md).

O estilo é um **vocabulário, não um roteiro**: nenhum elemento é obrigatório, não há estrutura fixa. Usa-se o elemento quando a fala pede. O que nunca muda é o jeito de cada elemento (fontes, cores, posições, movimento) e o clima.

## 1. Como trabalhar em cada vídeo

1. Transcrever com tempo por palavra e corrigir nomes próprios (marcas, modelos, nomes estrangeiros).
2. Entender o vídeo: assunto, tom, momentos fortes, dados e nomes, onde a fala acelera ou respira, o que é difícil de ilustrar.
3. Plano em tabela (tempo, layout, imagem, elemento, som).
4. Buscar e **validar** as imagens do plano, preferindo vídeo real (seções 3.13 e 5).
5. Prévia em folha de quadros com a conferência fala × imagem (seção 8); só depois renderizar.
6. Conferir e entregar.

Elemento sem motivo no roteiro não entra. Se o roteiro pede algo que o estilo não cobre, resolver com os elementos existentes e avisar; não inventar elementos. Se o bruto não traz algo (CTA, pergunta final), não inventar fala: avisar.

## 2. Princípios

- O falante está sempre presente e é o fio; a imagem prova ou ilustra o que ele diz.
- Imagem **literal e exata** da fala, no segundo em que é dita (regra principal, 3.13).
- Ritmo vivo: a tela muda a cada 1–3 s.
- Legibilidade total: texto grande, branco, com contorno; nada sobre a interface do Reels.
- Hierarquia: o mais importante fica maior e mais central.
- Um visual só em todos os vídeos do Alberto.
- Cortes secos, sem fade nem dissolve. Poucos efeitos visuais, todos com função. **Nenhum efeito sonoro** (seção 6).
- Sem emojis, música de fundo, molduras, marca d'água ou elementos decorativos.

## 3. Vocabulário visual

### 3.1 Formato
- 1080×1920, 30 fps, H.264 (CRF 20), AAC 192 kbps 48 kHz. Arquivo: nome do roteiro + `_editado.mp4`.
- Falante: contraste 1,05, saturação 1,07.

### 3.2 Layouts
- **Tela dividida = sempre Alberto em cima e imagem embaixo** (pedido da pessoa, 27/10/2026). Não existe mais o layout com a imagem em cima e o Alberto embaixo ("bot"): mapa, gráfico, número e retrato também vão no painel de baixo.
- **top:** falante em cima (y 0–1035), imagem embaixo (y 1035–1920, painel de 885 px). Olhos em y≈480–520.
- **Painel de imagem fixo (regra da pessoa, 28/10/2026):** em todo plano top, com ou sem banner e com qualquer imagem, a emenda fica em **y=1035** e o painel ocupa **y 1035–1920 inteiro**. O espaço da imagem é sempre do mesmo tamanho e no mesmo lugar: nenhuma imagem entra menor, mais alta ou mais baixa que as outras, e a linha da divisão não pula de um plano para o outro.
- **full:** falante em tela cheia, zoom ≈1,3 (olhos em y≈760). Ênfase, respiro, frases que ele sustenta sozinho.
  - **Frases de ênfase (regra da pessoa, 09/11/2026):** "E o mais curioso", "Imagina isso", "Pasmem", "Sabe o que é pior?" e parecidas vão em full com zoom **1,3 a 1,4**. Se o render acusar cabeça cortada, desça de 0,05 em 0,05 até caber.
  - **Chamada para seguir (regra da pessoa, 09/11/2026):** full com zoom **1,25 a 1,3** e, no meio da frase (na palavra "seguir" ou parecida), corte seco para **1,1** (`zoom2`).
- Na maior parte do tempo a tela fica dividida (no 008, ~83%); o full fica para frases curtas de ênfase e para as chamadas (seguir, comentar).
- Falante centralizado (rosto em x≈540–600). **No top, o enquadramento do Alberto não muda** (regra da pessoa, 09/11/2026): sem punch-in, a posição dele é a mesma em todo plano dividido. O movimento fica no painel, nos elementos e no full, onde o zoom entra rápido.
- **Cabeça inteira e centralizada no quadro dele (regra da pessoa, 27/10/2026):** do cabelo ao queixo, sempre, no centro da área visível do Alberto (no top com banner, a área visível vai até y=944, onde o banner começa). O queixo nunca encosta na emenda nem no banner. Como medir: detectar o rosto a cada 0,5 s (OpenCV), cabeça = caixa + 22% acima, 14% abaixo e 6% de cada lado, e fazer a união (o `medir_cabeca.py` une o vídeo inteiro, que é mais seguro). A escala é a que cobre a largura (master 720 de largura → 1,5) e o vídeo é deslocado na vertical para centrar a zona. Se o punch-in fizer a cabeça passar da área, ele não entra naquele plano. Este é o ponto que mais foi corrigido no projeto 008: o "olhos em y≈480–520" é referência, a cabeça inteira manda.
- **Zona segura do Reels (regra da pessoa, 27/10/2026, projeto 009):** nada de texto, etiqueta, logo, número ou gráfico abaixo de **y≈1500**. Ali o Instagram mostra o nome de quem postou, a legenda do post e os comentários. Os botões de curtir/comentar ocupam a coluna da direita (x > ~950, de y≈1100 para baixo). Os elementos do painel ficam colados no topo dele, logo abaixo da legenda palavra por palavra (topo em **y≈1215**). Abaixo de 1500 fica só a imagem.
- Objetos da gravação (ex.: microfone) não se mascaram.

### 3.3 Legenda palavra por palavra (todo o vídeo)
- Uma palavra por vez, **Outfit Bold (700)** ≈70 px, branca, contorno preto ≈4 px, sombra suave, x=540.
- Pop ≈0,85→1,05→1,0 em ≈0,12 s. Cada palavra dura até a próxima.
- Centro vertical: na área do Alberto (nunca no painel) — top com banner y≈850; top sem banner y≈950; full y≈1335. (regra da pessoa, 19/11/2026, projeto 061 — ver correcoes.md item 7)
- Sem vírgula e sem ponto; mantém ? e !. "km por hora" → "km/h". Milhar com ponto (1.200). Números em dígitos. Nomes corrigidos.

### 3.4 Banner de manchete (opcional)
- Só se houver promessa/contraste forte para abrir. Caixa azul-marinho RGB(35,47,101), sombra leve, x 110–969 (860 px), y 944–1065 (≈122 px): 91 px sobre o falante e 30 px sobre a imagem. Só no layout top.
- **Fontes estáticas, não a variável:** `assets/fonte/montserrat-700.ttf` e `montserrat-800.ttf` (e `outfit-700/800.ttf` para legenda e números), já copiadas para `public/fonte/` pelo `preparar.py`. A Montserrat variável sai no peso fino em ferramentas que não escolhem o peso (aconteceu na prévia do 008).
- 2 linhas, caixa alta, brancas, centradas. Linha 1 **Montserrat Bold (700)** ≈38 px, largura ≈770 px. Linha 2 **Montserrat ExtraBold (800)** ≈46 px, largura ≈790 px (a parte que prende). Texto longo: encurtar o texto, não a fonte.
- Sai quando o vídeo muda de fase (ex.: quando entra full).

### 3.5 Número gigante
- **Todo dado numérico falado vira número gigante** (regra da pessoa, 09/11/2026): velocidade, potência, peso, preço, ano, quantidade, distância, recorde. Não entram números que não são dado ("um carro", "primeiro", "duas vezes" no sentido de "de novo"). O plano do número é sempre top (o molde dá erro se for full). Dois números colados (menos de ≈1,4 s entre eles): cada um no seu plano, com um corte entre eles.
- Outfit ExtraBold (800) ≈220 px, branco, contorno preto ≈6 px + sombra, x=540, **topo em y≈1205** (logo abaixo da legenda). Número e unidade terminam antes de y≈1500, a zona segura (3.2). Cuidado para não cobrir rosto na imagem: recorte a foto com o rosto para o lado.
- Unidade abaixo, caixa alta, Outfit Bold ≈70 px (KM/H, KG, CV, MIL REAIS…), ou nenhuma (ano). Segunda linha menor possível.
- Entra na fala (±0,1 s) com pop ≈0,6→1,1→1,0 em ≈0,2 s; fica 1,4–3 s; sai com o plano. Não escurece a imagem.

### 3.6 Selo amarelo
Pílula RGB(255,194,14), texto escuro, caixa alta, ExtraBold ≈52 px, logo acima do número (≈x 316–763, ≈70 px de altura, colada em cima do número). Rótulo curto ("RECORDE", "ANTES", "DEPOIS").

### 3.7 Etiqueta de nome
Pílula azul-marinho, texto branco, caixa alta, Montserrat Bold ≈30 px, canto SUPERIOR esquerdo do painel, logo abaixo da legenda (≈24 px da esquerda, topo em y≈1215). Não vai mais no canto de baixo, que fica sob a interface do Reels (3.2). "NOME · DETALHE". Entra 0–1,2 s após o corte, fica até o fim do plano; identifica carro, pessoa, peça ou lugar na primeira aparição.

### 3.8 Logo da marca
Logo oficial num cartão branco, ≈220–400 px de largura conforme o formato do logo, canto superior esquerdo do painel (topo em y≈1215), pop na palavra; fica 1–3 s.

### 3.9 Mapa
**Todo lugar falado que o público não reconhece de cara vira mapa** (regra da pessoa, 09/11/2026): país, deserto, cidade, autódromo, fábrica. Lugar que já aparece na imagem (a fachada, a pista filmada) não precisa.
Painel de baixo (layout top), pronto no molde (`mapa` no `reel.json`). Terra creme (253,249,233), mar azul bem claro (214,228,236), contornos finos escuros, país de destino em vermelho (208,51,51), pino amarelo (254,188,6) com contorno preto e anel pulsante duplo, etiqueta azul-marinho translúcida com texto branco em caixa alta (fade). Zoom lento de aproximação durante o plano.
- Posições fixas: rótulo em y≈1215 (logo abaixo da legenda), ponta do pino em y≈1435, tudo acima de y 1500.
- Em zoom de cidade (largura < 10°), o país destacado ganha só contorno vermelho, para o painel não ficar todo vermelho.
- O mapa é de países (Natural Earth 1:50m): não tem estados nem ruas. Para estado ou bairro, use o país com o pino no ponto certo e o nome no rótulo.

### 3.10 Gráfico de barras
**Toda comparação de dois valores falados vira barras** (regra da pessoa, 09/11/2026): antes × depois, o carro × o rival, o recorde × a média.
Painel de baixo (layout top), 885 px de altura; as posições abaixo contam a partir do topo do painel. Degradê azul-marinho (17,24,59 → 36,53,113). Rótulos brancos Bold ≈48 px em x=80. Barras na mesma escala, de x=80 até ≈1000, altura ≈80 px. Concorrente/antes cinza-lavanda (187,195,209); protagonista/depois amarela (254,188,6) crescendo com contagem. Valor dentro da barra, à direita, azul-marinho bold ≈55 px. Frase-síntese opcional amarela, contorno preto, ExtraBold ≈70 px. **Tudo entre y 175 e 465 do painel** (y 1210–1500 da tela, zona segura 3.2): duas barras de ≈70 px, rótulo em cima de cada uma, e a frase-síntese na linha do rótulo da segunda barra, à direita. Foi assim no 009.

### 3.11 Impacto (flash, boom, tremida)
Só num choque real da fala: imagem do evento na palavra-chave + flash branco 1–2 quadros + tremida curta. Sem boom (não há efeito sonoro).
**Um impacto nos primeiros ≈8 s** (regra da pessoa, 09/11/2026), na palavra mais forte do gancho: a promessa, o número, o nome que choca. Se o gancho não tiver nenhuma palavra assim, não force: anote no plano.

### 3.12 B-roll
Painel cheio, cover, sem moldura. Vídeo real > foto. **Nunca preencher o painel com imagem desfocada (blur)** (a pessoa reprovou, 28/10/2026). Foto: zoom lento 1,0→1,1 ou pan suave, alternando direção. Planos de 1–3,5 s.
- **Sem repetição (regra da pessoa, 28/10/2026):** cada fonte e cada tomada entram uma vez só; dois recortes da mesma foto ou da mesma tomada contam como repetição. Faltou material: baixar outras fontes.
- **Sem pico de preto (regra da pessoa, 28/10/2026):** nenhum quadro com o painel preto ou vazio. O trecho de cada clipe começa depois de qualquer fade do original e termina antes do fade de saída. Conferir o MP4 final com `scripts/conferir_reel.py` (ver [correcoes.md](correcoes.md)). Sem acidentes com vítimas, sangue ou pessoas comuns sem relação.
- **Posicionar cada imagem (regra da pessoa, 28/10/2026):** a imagem sempre cobre o painel inteiro (seção 3.2), e o que se ajusta é o recorte dentro dele. O assunto (o carro, a peça, a pessoa) fica na parte do painel que aparece no Reels: entre a legenda (y≈1195) e **y≈1500**, centrado perto de y≈1350 e fora da coluna de botões da direita (x < ~950). Abaixo de 1500 o Instagram cobre a imagem com o nome, a legenda do post e os comentários.
- **Zoom quando precisar:** se, no recorte que só cobre o painel, o assunto cai abaixo de y≈1500 (comum em carro filmado em plano aberto, com o chão embaixo), amplie a imagem e desloque o recorte para cima até o assunto entrar na faixa visível. A ampliação nunca deixa a imagem menor que o painel. Limite: até ≈1,5× o cover, para o clipe 1080p não perder nitidez. Se nem assim o assunto sobe, troque o trecho ou o clipe por outro em que ele esteja mais alto no quadro.
- O mesmo recorte tira do quadro texto embutido (avisos, legendas do vídeo original) e selos de emissora (BBC etc.).
- Conferência: nos stills, todo plano top com o assunto inteiro acima de y≈1500 e a emenda em y=1035.

### 3.13 Regra principal: imagem = fala
- No tempo: entra na palavra (±0,2 s), sai quando muda o assunto.
- No conteúdo: modelo, ano, versão, cor, marca, pessoa, lugar e ação exatos. "Parecido" é erro.
- Coerência com o roteiro todo; nenhuma imagem contradiz dado falado.
- Genérica só quando a fala é genérica.
- Sem imagem validada: falante em full e avisar. Não repetir imagem (3.12).

## 4. Ritmo
≈35 cortes/min (plano médio ≈1,7 s, de 0,7 a 3,5 s). Layout muda com o assunto.
- **Abertura rápida (regra da pessoa, 09/11/2026):** do primeiro quadro até a chamada para seguir, a imagem do painel troca a cada **1 a 2 s** (nenhum plano de abertura passa de 2 s). Sem chamada para seguir no bruto, vale para os primeiros ≈10 s. Cada troca continua sendo imagem = fala (3.13): se faltar imagem literal para trocar, divida a mesma frase em detalhes do mesmo assunto (o carro de frente, a roda, o painel), nunca repita tomada.
- Depois da abertura, o ritmo volta aos 0,7–3,5 s. Full de 1 a 4,5 s onde o falante tem força. Elementos entram na fala e saem com o plano. Troca de layout e entrada de elemento são cortes secos, sem som e sem transição.

## 5. Imagens: obter e validar
- Prioridade: arquivos da pasta do projeto; depois busca automática (YouTube, Instagram, TikTok, X, Vimeo, imprensa, galerias oficiais, Wikimedia). A pessoa assume o risco de copyright.
- Uma busca por trecho, com os termos exatos (pt e en). Preferir oficial > imprensa especializada > canais grandes > perfis pequenos. Baixar só o trecho. Se não der para baixar, passar link + minutos.
- No plano, por trecho: frase e tempo; o que a imagem PRECISA mostrar; o que NÃO pode aparecer.
- Validação (8 itens, todos obrigatórios): ver quadros de início/meio/fim; identidade; ação; se é real (não render/game/IA); contradições; qualidade (≥720p, sem legenda embutida, sem marca d'água grande, sem interface, sem outro criador); enquadramento no painel; registro (link, minuto, o que mostra, por que bate).
- Fotos ≥1280 px de largura; clipes ≈1080×920, 2–3 s.

## 6. Som
- Voz: highpass 75 Hz, redução de ruído leve, EQ de presença, compressor; −14 LUFS, true peak ≤ −1,5 dBTP (a pedido, até −12 LUFS / −1 dBTP).
- **Só a voz.** Sem música e **sem efeito sonoro nenhum** (nada de whoosh, pop ou boom), pedido da pessoa em 27/10/2026.
- Confira o pico no arquivo final, depois da codificação AAC: no 008 ele subiu de −1,5 para −1,1 dBTP. Se passar, refaça só a trilha de áudio com um limitador, sem renderizar o vídeo de novo.

## 7. Cortes no bruto
- Saem retakes e gaguejadas (fica a ÚLTIMA versão correta). Dado errado não corrigido: avisar antes.
- **Pausas entre frases: ≈0,05–0,15 s.** Na prática, o corte deixa ~70 ms de silêncio antes e ~100 ms depois de cada bloco de fala, e buracos menores que 0,12 s ficam. Micropausas dramáticas (0,3–0,5 s) só onde constroem expectativa e se forem silêncio limpo.
- Retranscrever o final; conferir números, datas, nomes nas fontes. Nunca corrigir a fala escondido.
- Ferramentas: `scripts/decupagem/` ([decupagem.md](decupagem.md)). O bruto fica intacto; sai `public/video/master.mp4`.
- **Sempre tirar respirações, suspiros e ruídos entre frases** com `scripts/decupagem/respiros.py` (passo 4b de [decupagem.md](decupagem.md)), depois do `cortar.py`. Só o corte de silêncio deixa respiro audível (pedido da pessoa em 27/10/2026, projeto 008). O corte olha a voz de verdade (vozeamento), não o volume nem o Whisper: no 008 o Whisper marcou 1,26 s de ruído do microfone como a palavra "ele".
- **Cuidado com o "s" (e "f", "x", "ch") no fim das palavras:** o "s" final não tem voz e é fácil de ser comido junto com a respiração. Ele fica acima de −40 dB; a respiração do Alberto fica entre −43 e −48 dB. O `respiros.py` mantém até 400 ms de fricativa colada na palavra. Ao conferir, ouça os finais com "s" ("Mercedes", "anos", "1902") e veja se o `bordas.py` acusou som na emenda; se acusou, devolva aquele buraco em vez de cortar no meio do som.

## 8. Conferência e entrega
- 1080×1920, 30 fps, H.264, AAC, −14 LUFS sem clipping; folha de quadros a cada 3 s; retranscrição igual à legenda; todo elemento com motivo.
- Antes de entregar, conferir os stills contra as correções de [correcoes.md](correcoes.md) e `python <skill>/scripts/conferir_reel.py "<mp4>"` sem nenhum quadro PRETO.
- Folha fala × imagem: um quadro por plano com a frase; nota "bate", "fraco" ou "errado". Troca todo "errado" antes de renderizar.
- Entrega: mp4; lista do que foi cortado; tabela das imagens (tempo, frase, o que mostra, link e minuto); checagem de fatos com links; pendências.

## Anexo: exemplo de aplicação (não é modelo)
Vídeo de 81 s sobre carro a hidrogênio: banner + top na abertura com cortes rápidos; chama com flash e boom no "hidrogênio"; mapa para um deserto pouco conhecido; números gigantes para as velocidades; barras para dois recordes; etiquetas para carro rival, piloto e museu; full nas frases de ênfase e nas chamadas para seguir e comentar.
