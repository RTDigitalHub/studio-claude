# Juh Araújo: anúncios com a Juh falando

> **Rascunho de 06/11/2026.** As seções marcadas como **(pendente)** ainda não foram decididas. A seção 10 lista o que falta.

**Uso exclusivo:** anúncios em vídeo da **Juh Araújo**, mentora de gestão para donas de salão. Nada desta pasta vai para vídeos de outros clientes: fonte, cores, tarjas, imagens e padrões.

**Que vídeos são esses:** vlogs da rotina da Juh (cozinhando, mostrando a marmita, se maquiando...). No meio da fala, o vídeo vira anúncio da **Black do Salão Milionário**. A própria cena do dia a dia dela é o conteúdo. Não é um defeito a esconder.

**Origem:** estas regras partem da skill `editar-reels-juh`, feita para anúncios só com imagens do salão em outro ambiente de trabalho. Aqui valem as ferramentas do estúdio: Remotion, `palavras.json` e `tools/decupagem/`. Onde as duas divergem, esta página manda.

## O que tem nesta pasta

| Pasta | Conteúdo |
|---|---|
| `fonte/` | SF Pro Display (Bold, Medium, Regular) da legenda; (pendente) Liberation Serif das tarjas |
| `tarjas/` | (pendente) arquivos 401, 402 e 403 do evento |
| banco de imagens | **fora do estúdio, em `D:\BANCO DE IMAGENS JUH`** (16 GB, não mover): `EQUIPE TRABALHANDO` (89 arquivos), `IMAGENS DO STUDIO PROFISSIONAIS` (22), `JUH DE FRENTE AS CAMERAS` (117), `VIDEOS FERRAMENTAS - MOCKUP` (9), `depoimentos` (4 PNGs). Vídeos MOV/MP4 e fotos JPG/HEIC/PNG. Catálogo arquivo por arquivo em [banco-catalogo.md](banco-catalogo.md) |
| `referencias/` | (pendente) |

## Ao começar um projeto desta marca

1. Registre `Marca: Juh Araújo` no `orientacoes.md` do projeto.
2. Copie a fonte, as tarjas e as imagens de apoio usadas para a pasta do projeto. O Remotion só enxerga `projetos/`.
3. O pedido da pessoa vem por cima: quando ela pedir outra coisa, siga e registre no plano.

## 1. Formato

- **Formato:** vertical 1080×1920, 30 fps, H.264, AAC 48 kHz, voz em −14 LUFS.
- **Brutos:** iPhone 4K, 60 fps, HEVC, gravados deitados com rotação de 90°. Confira a rotação com `ffprobe` (`display_matrix`) antes de qualquer coisa.

## 2. Decupagem (padrão dos demais clientes)

A gravação é decupada, como nos reels do Alberto: o bruto fica intacto em `video/` e o corte vira `video/master.mp4`, sobre o qual a edição é feita.

- **O que sai:** engasgos, retakes (fica a **última** versão correta), falas erradas corrigidas logo em seguida, pausas longas e **respirações**.
- **Ferramentas:** `tools/decupagem/`, nesta ordem: transcrever, envelope, seleção, `cortar.py` (`--pausa 0.30`) e depois `respiros.py`. O passo a passo está no `LEIA-ME.md` da pasta.
- **Pausas que ficam** entre frases: ≈0,05 a 0,15 s.
- **Cuidado com os finais de palavra:** preserve o "s", "f", "x" e "ch". Confira as emendas com `bordas.py`.
- **Início:** sem travada. O vídeo começa na primeira palavra, sem sobra que vire pulo.
- **Final:** nunca cortado. Leia a transcrição até o fim, porque pode haver frase depois do que parecia ser o fim. A última legenda termina ≈ na duração do vídeo.
- **Limite do corte:** só corte mecânico (silêncio, respiro, retake, engasgo). Nunca decida por narrativa qual conteúdo fica. Dado errado e não corrigido na fala: avise antes.
- **Dúvidas:** frase que não dá para entender ou corte suspeito vai para a lista numerada da seção 9. Nunca resolva no chute.

## 3. Layouts

### 3.1 Tela cheia

A Juh em tela cheia, enquadrada a partir da zona do rosto (`enquadrarRosto`, `src/_shared/enquadramento.ts`). É o layout base do vlog.

### 3.2 Tela dividida

- **Posição:** a **Juh sempre embaixo** e a **imagem sempre em cima**. É o contrário do Alberto, e nunca se inverte.
- **Ferramenta:** `src/_shared/synchronized-split.tsx`.
- **Juh embaixo:** rosto bem enquadrado, sem cortar cabeça, queixo, boca ou outras partes importantes.
  - Meça a cabeça **por plano**: detecte o rosto a cada 0,5 s e some uma margem acima (cabelo) e abaixo (queixo).
  - Centralize a cabeça na área **útil** dela, que não é a metade de baixo inteira (correção da pessoa no 030, em 06/11/2026: a Juh ficou baixa demais, com o rosto atrás da interface do Reels e só teto acima da cabeça).
    - **Embaixo**, do y ≈ 1500 até 1920, o Reels cobre o vídeo com o botão do anúncio, o nome do perfil e o texto do post. Nenhuma parte do rosto (testa, olhos, boca, queixo) fica abaixo de y ≈ 1500.
    - **Em cima**, a legenda ocupa ≈ y 1000 a 1065. A testa fica logo abaixo dela.
    - Área útil do rosto: **≈ y 1070 a 1500**. Suba o vídeo até o queixo do plano (o mais baixo do trecho inteiro) ficar perto de y 1490. O cabelo pode encostar na legenda; o teto e o fundo vazio acima da cabeça é que devem sair.
    - O detector de rosto (haar) termina a caixa na boca ou no queixo: some ≈ 10–20% da altura do rosto abaixo antes de calcular.
    - O código trava o render se o queixo passar de y 1500 ou se a testa subir para a faixa da legenda.
  - Ela se mexe muito nos vlogs (cozinha, mãos, objetos). Por isso, confira o plano inteiro, não um quadro só.
- **Imagem em cima:** objetos e elementos centralizados e bem posicionados no quadro. Nada importante encostado na emenda ou cortado na borda.
- **Análise de cada take:** o que aparece em cima precisa fazer sentido com o que ela diz naquele segundo e ser visualmente adequado. Imagem fora de contexto ou enquadramento que atrapalhe a compreensão é trocada.
- **Divisão ao meio** (50/50): imagem de y 0 a 960, Juh de y 960 a 1920.
- **Imagem de cima e Juh de baixo começam e terminam juntas** (correção da pessoa em 06/11/2026). Já aconteceu: a imagem de cima acabou antes e a metade de cima ficou preta com a Juh ainda embaixo; depois a Juh voltou para a tela cheia por ≈ 1 s, no meio da frase, e logo veio outro corte.
  - **Um bloco só:** cada trecho de tela dividida é um bloco com início e fim únicos, e a câmera da Juh e as imagens de cima saem da **mesma lista** de blocos. Nunca calcule o fim da imagem e o fim do layout separadamente.
  - **A imagem cobre o bloco inteiro:** o clipe convertido dura pelo menos o bloco × `playbackRate`, com folga de ≈ 0,5 s. Clipe curto não pode acabar antes: troque a janela, junte outro clipe do mesmo assunto ou escolha outro arquivo. O código trava o render se algum clipe for menor que o trecho dele.
  - **O layout só muda quando ela termina a frase:** a troca (dividida → cheia, cheia → dividida, troca de enquadramento da Juh) cai numa pausa entre frases, nunca no meio de uma frase. Enquanto ela fala a mesma frase, a Juh fica na mesma posição e a imagem de cima também.
  - **Sem "volta relâmpago":** entre dois blocos de tela dividida do mesmo assunto, a tela continua dividida e só a imagem de cima troca. Voltar para a tela cheia só vale se a Juh ficar ali pelo mínimo da seção 7 (≥ 5 s de fala). Nenhum plano da Juh dura menos que uma frase.
- **Nenhum quadro preto na troca de layout** (piscou preto aos 18,37 s no 030, na volta da tela dividida para a tela cheia).
  - **Causa:** as imagens de cima são `Sequence` em quadros inteiros, mas a câmera da Juh decidia o layout pelo tempo em segundos. Num quadro, a imagem de cima já tinha saído e a Juh ainda estava na tela dividida: a metade de cima ficou vazia (preta).
  - **Regra:** todo tempo de corte (troca de imagem, de layout, de zoom, tarja final) é arredondado para um quadro inteiro (`Math.round(s × fps) / fps`) **antes** de ser usado. Imagem e câmera viram no mesmo quadro.
  - **Conferência:** o `blackdetect` do ffmpeg olha o quadro inteiro e não pega metade preta. Meça o brilho da **metade de cima e da de baixo separadamente** em todos os quadros do MP4 e investigue qualquer queda brusca nas emendas.
- **Legenda na tela dividida:** no **topo da metade da Juh**, colada na extremidade de cima da tela dela (logo abaixo da emenda, ≈ y 1000 a 1060). Nunca sobre o rosto: o enquadramento da Juh deixa a cabeça abaixo da faixa da legenda.

## 4. Zoom: sempre por corte seco

- **Como entra:** o zoom entra e sai por **corte seco**, acompanhando falas importantes ou de maior impacto.
- **Escala fixa:** cada corte tem **uma única escala do começo ao fim**. Um take de 4 s com zoom fica na mesma proporção durante os 4 s.
- **Proibido:** zoom dinâmico, crescente ou decrescente, animação de escala, zoom de entrada e qualquer transição gradual de zoom.
- **Proporções:**
  - **Zoom padrão:** ≈ **+25%** na imagem da Juh (escala 1,25).
  - **Zoom de impacto:** ≈ **+40%** (escala 1,40), só em falas especialmente importantes ou impactantes.
  - **Sem zoom:** escala 1,0 (enquadramento base).
- **Enquadramento:** todo zoom é calculado a partir da zona do rosto daquele trecho. Se a escala cortar cabeça ou boca, desloque o enquadramento. Se mesmo assim não couber, use a escala menor.
- **Sem deslocamento sem zoom** (correção da pessoa em 06/11/2026): no corte, a imagem da Juh **não pode subir, descer ou andar para o lado** só porque houve corte.
  - Corte em escala 1,0 (sem zoom) usa sempre o **mesmo enquadramento base**, sem nenhum deslocamento em Y ou X. Dois cortes seguidos em 1,0 ficam idênticos em posição.
  - Deslocamento só existe **junto com zoom** (1,25 ou 1,40) e só quando for **necessário** para a cabeça caber nas margens de segurança: testa abaixo do topo útil, queixo acima da tarja ou da legenda e longe da interface do Reels. Fora disso, o zoom é centrado no rosto, sem deslocamento extra.
  - Cortes com a mesma escala usam o **mesmo deslocamento**, a não ser que a cabeça do trecho exija outro. Nesse caso, registre no plano o motivo de cada deslocamento.
  - Na tela dividida, a posição da Juh embaixo é uma só do começo ao fim do bloco (seção 3.2).
  - O código trava o render se um corte em 1,0 tiver deslocamento.
- **Mudança em relação à skill antiga:** o "punch" (1,0 → 1,06) e o zoom de entrada do b-roll (1,08 → 1,0) **não existem mais**.
- **(pendente)** Se as imagens de apoio também ficam paradas (sem movimento de câmera). Assumido: sim, também paradas.

## 5. Legenda

- **Animação:** palavra a palavra, a partir do `palavras.json` do `master.mp4`. A palavra nunca aparece antes de ser dita.
- **Fonte: SF Pro Display** (`fonte/`; Bold assumido até a pessoa dizer outro peso). A Cal Sans da skill antiga não vale mais.
- **Visual:** 49 px, branca, sombra suave, minúsculas, até 3 palavras e 24 caracteres por grupo, animação visual de entrada curta (sem som).
- **Posição:** em tela cheia, centro em x = 540, y = 1365. Na tela dividida, no topo da metade da Juh (seção 3.2).
- **Pontuação:** sem pontuação final. Mantém "?" e "!".
- **O que não entra:** hesitação solta ("a.", "é", "hã") e sinais soltos ("-").
- **Conferência:** a legenda segue o que foi dito, não o roteiro. Compare com a retranscrição do vídeo final.
- **Erros conhecidos de transcrição neste nicho:** "Saiba Mais", "Black do Salão Milionário" (o Whisper escreve "Black Salon Bionária"), MEI, "minha agenda", "sublocar", "bata meta"/"batem meta", "comissionar corretamente", "sem a minha presença", "Toda dona de salão", "se inscreve", "esteja comigo".

## 6. Tarjas

> **Os textos das tarjas vêm da copy e são seguidos fielmente** ([copy-anuncios.md](copy-anuncios.md)): "TELA (abertura)", cada "TELA:" do meio, as etiquetas e a "TARJA FINAL" dos últimos 5 s. Não se reescreve, não se encurta e não se cria tarja que não esteja na copy. O passo a passo de como achar o anúncio e ancorar cada tarja na fala está no começo daquele arquivo. Os estilos abaixo dizem **como** a tarja aparece, não **o que** ela diz.
>
> - TELA (abertura) → estilo "tarja de abertura".
> - TELA do meio e etiquetas → estilo "tarja de meio".
> - TARJA FINAL → (pendente) estilo e relação com as tarjas fixas 401/402/403.
>
> **Emojis são proibidos** em tarja, legenda ou qualquer texto na tela, mesmo quando aparecem na copy.
>
> **Sem tarja na copy** (vídeo que não bate com nenhum anúncio, tarja incompleta, trecho sem tarja): crie uma tarja que faça sentido com a fala, no tom e no formato das tarjas da copy. As regras estão em `copy-anuncios.md`, passo 6. Toda tarja criada vem marcada no plano para aprovação.

- **Tarjas criadas (vídeo sem copy que bata)** (decisão de 06/11/2026, projeto 029): entram só a **headline** (abertura) e o **CTA** (últimos 5 s).
  - Sempre falando com **dona de salão (de beleza)** ou **empresária da beleza**, em tom de **urgência**.
  - Inspiradas nos roteiros do `copy com os anúnios.docx` (ex.: "Dona de salão: seu salão depende de você pra TUDO?", "Empresária da beleza, chega de gestão de cabeça", "Inscrições abertas • Clique em Saiba Mais").
  - Curtas: quem bate o olho decide assistir. Nada que ela não tenha dito (data, hora, produto).
- **Tarja de abertura:** caixa branca (linha 1, texto preto, caixa alta) + caixa preta (linha 2, texto branco, borda vinho, palavras-chave em dourado).
  - Posição: **logo acima da legenda** (regra de posição abaixo). A posição antiga no topo (y 221–431) não vale mais.
  - Texto longo vai em duas linhas, dentro das margens.
  - Fica do início até ≈ 7 a 9,5 s.
  - O texto sai da fala, sem ofender quem assiste.
- **Tarjas fixas do evento (401, 402 e 403): não entram mais** (decisão de 06/11/2026; a TARJA FINAL da copy as substitui). Especificação antiga, só para referência:
  - 401 no topo: escala 0,97, centro x 540, topo y 212.
  - 402 e 403 empilhadas acima da legenda: 402 com escala 0,76 e topo y 1142; 403 com escala 0,60 e topo y 1228.
  - Entram quando começa a chamada final e ficam até o fim. A 402 e a 403 entram ≈ 2,6 s depois da 401.
  - Não levam som.
- **Tarja de meio:** as que a copy trouxer. Branca com destaque vinho, ≈ 1,9 s (ou enquanto durar o trecho da fala), **logo acima da legenda**.
- **Posição de todas as tarjas (abertura, meio e final): um pouco acima da legenda** (decisão de 06/11/2026; antes ficavam altas demais, no topo ou em y 1010).
  - A **base** da tarja fica ≈ 30 px acima do topo da legenda: em tela cheia, base em y ≈ 1300 (legenda centrada em y 1365).
  - Duas tarjas ao mesmo tempo (ex.: abertura + data): a que já está na tela fica parada logo acima da legenda e a nova entra empilhada **acima** dela, com ≈ 20 px de vão. Nenhuma tarja muda de lugar enquanto está na tela.
  - Nunca na zona da legenda e nunca sobre olhos, boca ou queixo: confira o queixo do plano na zona do rosto. Se não couber, diminua o zoom do corte antes de subir a tarja.
  - Na tela dividida, a legenda fica logo abaixo da emenda (seção 3.2); a tarja fica logo acima dela, na base da imagem de cima, sem tocar a emenda.
- **Cores:** dourado (255,232,112), vinho (151,7,7), branco e preto puros. Fonte das tarjas: Liberation Serif.
- **Margens:** texto abaixo de y ≈ 200 e acima do rodapé do Reels (y ≈ 1400).
- **Sem logo**, emoji ou marca d'água.

## 7. Imagens de apoio, prints e alegações

- **Quando entram:** a imagem prova ou ilustra o que a Juh diz, na palavra a que se refere (±0,2 s), e sai quando a fala muda de assunto.
- **Fala específica pede imagem literal:** noivas, fachada do salão, lavatório/secador/produtos, planilha/metas, equipe.
- **Fala genérica:** aceita imagem ilustrativa de salão, equipe, atendimento ou gestão.
- **Fora:** crianças (salvo autorização), festa com bebida, vídeos com texto gravado, microfone aparente, tela com dado pessoal.
- **Sem repetição:** nenhuma imagem se repete no mesmo anúncio. Entre anúncios, evite repetir e avise quando repetir.
- **Prints:** só os que a pessoa mandar, nunca criados ou editados. O valor no print bate com o que a Juh diz. Telefone e dados pessoais são borrados.
- **Alegações de resultado** ("3 milhões por ano", "mais de 20 profissionais", "salão que funciona sem a minha presença"): só as que a Juh fala. Liste no relatório para conferência contra as regras de anúncio da Meta.
- **Banco:** `D:\BANCO DE IMAGENS JUH`, só leitura. Nunca mover, renomear ou apagar nada lá.
  - Antes de usar, valide cada arquivo numa tira de quadros: o que mostra, a janela útil e qualquer problema (texto gravado, criança, dado pessoal, microfone, desfoque).
  - O que for usado é **convertido** (1080 de largura, 30 fps, H.264, sem áudio, rotação aplicada) para `projetos/<NNN>/broll/`. O Remotion só enxerga `projetos/`.
  - Há arquivos duplicados ("(1)", "Cópia de"): conte como o mesmo arquivo para a regra de não repetir.
  - Vídeos do banco entram **sempre no mudo**.
  - `JUH DE FRENTE AS CAMERAS` é material dela que pode ser usado como imagem de apoio quando combinar com a fala. Isso substitui a proibição da skill antiga.
- **Vídeo antes de foto:** use sempre vídeo. Foto estática só quando não houver nenhum vídeo que combine com a fala, e avise no relatório.
- **Mapa do banco (subpasta → quando usar):**

| Pasta | Vídeos / fotos | Use quando a Juh fala de... |
|---|---|---|
| `EQUIPE TRABALHANDO` | 88 / 1 | equipe atendendo, profissionais trabalhando, salão cheio, metas da equipe |
| `IMAGENS DO STUDIO PROFISSIONAIS` | 21 / 1 | o salão/studio em si: espaço, estrutura, ambiente, produtos |
| `JUH DE FRENTE AS CAMERAS/dando aula` | 14 / 3 | mentoria, aula, ensinar, Black, conteúdo, método. **`workshop ao vivo.MOV` e `workshop ao vivo 2.MOV` são imagens muito importantes:** em alguns anúncios o vídeo pode **abrir** com elas, porque chamam atenção para o fato de ser um workshop online ao vivo |
| `JUH DE FRENTE AS CAMERAS/IMAGENS DA PLATAFORMA` | 6 / 0 | a plataforma, O COFRE por dentro, conteúdo online, "você vai acessar" |
| `VIDEOS FERRAMENTAS - MOCKUP` (raiz) | 1 / 0 | **`ferramentas novas - gravando o celular.MOV`: vídeo muito bom**, preferido quando a fala cita as ferramentas ou os aceleradores em geral (sem precisar usar só ele) |
| `VIDEOS FERRAMENTAS - MOCKUP/celular - O Cofre` | 4 / 0 | O COFRE |
| ↳ **velocidade** | | **Todo vídeo de ferramenta entra acelerado, no mínimo 1,3×** (`playbackRate` ≥ 1,3 no Remotion; a janela útil do arquivo precisa cobrir 1,3 × a duração do plano). **Exceção:** `ferramentas novas - gravando o celular.MOV` fica na velocidade normal (1,0×). A aceleração vale só para as imagens de apoio, que são mudas; a fala da Juh nunca é acelerada |
| `VIDEOS FERRAMENTAS - MOCKUP/calculadora - Beleza em Numeros` | 1 / 0 | Beleza em Números, comissão certa, lucro real, calculadoras, simuladores |
| `VIDEOS FERRAMENTAS - MOCKUP/Canva - Manual de Boa Convivencia` | 3 / 0 | Manual de Boa Convivência, regras da equipe por escrito |
| `JUH DE FRENTE AS CAMERAS/reunião com equipe` | 18 / 0 | reunião, combinados, contratos, alinhamento, gestão da equipe |
| `JUH DE FRENTE AS CAMERAS/no salão` | 14 / 13 | a Juh no salão dela, presença, rotina de dona |
| `depoimentos` | 0 / 4 | resultado de aluna, prova social, faturamento, "minhas alunas", antes e depois. PNGs de WhatsApp com fundo transparente: entram como sobreposição. Alegações de resultado dos prints vão para a conferência da Meta |
| `JUH DE FRENTE AS CAMERAS/liberdade` | 21 / 2 | liberdade, tempo livre, viagens, salão que funciona sem ela |
| `JUH DE FRENTE AS CAMERAS/quando a juh ainda atendia` | 6 / 6 | o passado: quando maquiava/atendia, agenda cheia, era a profissional que mais atendia |
| `JUH DE FRENTE AS CAMERAS/juh acima do peso` | 2 / 6 | **só** quando ela mesma falar do corpo, do peso ou do antes. Material sensível: nunca como imagem ilustrativa genérica |
| `JUH DE FRENTE AS CAMERAS` (raiz, 6 fotos) | 0 / 6 | sem tema definido: perguntar antes de usar |

  O mapa é ponto de partida: a imagem precisa bater com a frase exata. A pasta não garante isso sozinha, por isso cada arquivo é validado antes.
- **Relação direta com o assunto:** toda imagem ou vídeo do banco tem ligação direta com o que a Juh fala naquele momento.
- **Sequência contínua:** as imagens de um mesmo assunto entram juntas, em sequência lógica. É proibido alternar imagem → Juh → imagem → Juh enquanto ela fala do mesmo assunto.
- **Volta para a Juh:** quando a sequência de imagens termina, a Juh fica na tela por **no mínimo 5 s de fala** antes de qualquer nova imagem ou vídeo. Conte pelo `palavras.json` do `master.mp4`.
- **Objetivo:** edição fluida e coerente, sem interrupções visuais desnecessárias.
- A antiga regra "no máximo 10 s só com a Juh" **não vale** nestes anúncios.

## 8. Som

- **EFEITOS SONOROS SÃO TERMINANTEMENTE PROIBIDOS** nos vídeos da Juh: nada de whoosh, pop, impacto, clique, nada. Decisão da pessoa em 06/11/2026. Isso substitui a tabela de efeitos da skill antiga.
- **Sem música de fundo.**
- **Só a voz da Juh**, uma vez, sem nenhum outro som. Os vídeos do banco entram no mudo.
- **Voz:** tratada sem compressão forte, com redução de ruído e gate, para o fundo da casa ou do salão não vir para a frente. Final em −14 LUFS, pico ≤ −1,5 dBTP.

## 9. Conferência antes de entregar

Nenhum vídeo é entregue sem:

- legenda inteira comparada com a retranscrição do MP4 final;
- final da fala inteiro e início sem pulo;
- folha de quadros fala × imagem;
- na tela dividida, a Juh com cabeça e boca inteiras em todos os planos e a legenda no topo da metade dela, sem tocar o rosto;
- na tela dividida, o rosto inteiro **acima de y ≈ 1500** (fora da interface do Reels) e sem teto vazio sobrando acima da cabeça (seção 3.2);
- nenhum quadro preto, nem metade preta, nas trocas de imagem e de layout: brilho medido quadro a quadro em cada metade (seção 3.2);
- em cada bloco de tela dividida, a imagem de cima e a Juh de baixo entram e saem no mesmo quadro; nenhuma troca de layout no meio de uma frase e nenhuma volta à tela cheia por menos de 5 s de fala (seção 3.2);
- toda imagem ligada ao assunto do momento, sem alternar imagem e Juh no mesmo assunto, e ≥ 5 s de fala da Juh entre duas sequências de imagens;
- todo zoom fixo do começo ao fim do corte (nenhuma escala mudando dentro de um plano);
- nenhum deslocamento de posição em corte sem zoom; deslocamento só com zoom e só para manter a cabeça nas margens de segurança (seção 4);
- anúncio identificado na copy e registrado no `orientacoes.md`;
- cada tarja com o texto **idêntico** ao da copy (comparar letra por letra), no momento certo da fala, dentro das margens; tarja final nos últimos 5 s;
- **nenhum efeito sonoro e nenhuma música** no MP4: só a voz;
- vídeos de ferramenta a ≥ 1,3× (menos o `ferramentas novas - gravando o celular`, a 1,0×);
- áudio medido (−14 LUFS) e duração do áudio igual à do vídeo.

Qualquer dúvida vira uma **lista numerada** (vídeo, tempo, o que aparece, o que precisa decidir), enviada à pessoa antes.

## 10. Pendências

1. Fonte das tarjas (Liberation Serif) não está no PC. (Resolvido em 06/11/2026: as tarjas fixas 401/402/403 **não entram**; a TARJA FINAL da copy as substitui.)
2. (resolvido: emoji proibido, o ⏰ do anúncio 01 sai)
3. Anúncio 03: nome, cidade e frase da aluna. Sem esses dados, a tarja da aluna é criada só com o que a fala disser, sem inventar dados.
4. Imagens de apoio também paradas (sem movimento)? Assumido: sim.
5. O que fazer com os vídeos curtos (010, 014 e 019, de 5 a 9 s) e com os de ≈2 min (024 e 025). Saberemos melhor depois de cruzar a transcrição com a copy.
6. Peso da SF Pro Display na legenda (assumido Bold).

Resolvido: gancho de abertura = TELA (abertura) da copy desde a primeira palavra; em alguns anúncios, abrir com `workshop ao vivo`.
