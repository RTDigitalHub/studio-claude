# Alberto Rocha: identidade visual

> **Atualização 27/11/2026:** o passo a passo da edição virou [passo-a-passo-reels.md](passo-a-passo-reels.md), que manda por cima desta página e do briefing. Ele traz as duas versões do vídeo (com o Alberto ou só imagens), o uso da pasta `imagens/` do projeto, o gancho de abertura e os números dinâmicos.

> **Atualização 27/10/2026:** para reels, vale o [briefing-reels.md](briefing-reels.md), que manda por cima desta página onde as duas divergem. Principais mudanças: fontes **Outfit** (legenda, números) e **Montserrat** (banner, etiquetas) no lugar da Cal Sans; tela dividida **sempre com o Alberto em cima e a imagem embaixo**, mais a câmera cheia em frases de ênfase; decupagem do bruto (retakes, pausas de 0,05–0,15 s e **respirações**, sempre, preservando o "s" final) com `tools/decupagem/` + `respiros.py`; **sem efeito sonoro**, só a voz em −14 LUFS.

**Uso exclusivo:** vídeos de **Alberto Rocha**, nicho automotivo (casos de carros, novidades e histórias do mundo automotivo). Nada desta pasta vai para vídeos de outros clientes: fonte, cores, referências e padrões visuais.

Vídeo de referência (alta visualização, puxada pelo gancho de explosão de carro na abertura): `referencias/ROTEIRO 07 (1).mp4`.

## O que tem nesta pasta

| Pasta | Conteúdo |
|---|---|
| `fonte/` | Cal Sans (`CalSans-Regular.ttf`), usada em títulos, legendas e rótulos |
| `logo/` | vazia — Alberto ainda não passou uma logo/marca d'água própria |
| `referencias/` | `ROTEIRO 07 (1).mp4`, vídeo de alta visualização do canal |

## Ao começar um projeto desta marca

1. **Copie para a pasta do projeto** (`projetos/NNN. nome/`) a `fonte/` (e a `logo/`, se um dia houver).
   - O Remotion só enxerga arquivos dentro de `projetos/` (`staticFile`).
2. **Registre no `orientacoes.md` do projeto:** `Marca: Alberto Rocha`.
3. Siga esta página. O pedido da pessoa vem por cima: quando ela pedir outra coisa, siga o pedido e registre no plano.

## 1. Formato e margens

- Vertical **1080×1920**, 30 fps — formato de Reels/TikTok/Shorts, igual à referência (gravada em 720×1280).
- Meça a zona do rosto de cada vídeo (1 quadro por segundo) e calcule todo enquadramento com `enquadrarRosto`/`enquadrarRostoVertical` (`src/_shared/enquadramento.ts`). Nunca recorte a câmera com escala e deslocamento fixos.

## 2. Layout: tela dividida é o padrão

Ao contrário de um estilo "câmera primeiro", o vídeo do Alberto **vive na tela dividida**:

- **Metade de cima: Alberto** (câmera cheia, fechada no rosto/ombros, plano único).
- **Metade de baixo: o carro** — vídeo ou imagem (cenas de carro, oficina, estrada, painel, motor), trocando ao longo da fala.
- A divisão é **sempre** Alberto em cima / conteúdo visual embaixo — nunca o contrário.
- **Câmera cheia** (sem divisão) aparece em dois momentos: a virada/CTA perto do final, quando Alberto fala direto para quem assiste, e pode aparecer também em frases de impacto ao longo do vídeo.
- Use `src/_shared/synchronized-split.tsx` para a tela dividida, como nos outros vídeos do estúdio.

## 3. O gancho de abertura

- Os primeiros segundos mostram uma cena forte do carro (explosão, falha, fumaça, acidente) **antes ou junto da primeira frase**, para prender a atenção — é o gancho que gerou a alta visualização da referência.
- Uma **faixa-título** fixa (ver seção 4) resume o gancho em texto e fica na tela durante toda a abertura.
- Peça a Alberto o print ou vídeo exato do gancho (explosão, momento do defeito, etc.) em `prints/` do projeto se ele não estiver nas `referencias/` da marca.

## 4. Faixa-título (headline)

- Barra sólida **azul-marinho escuro**, texto branco, bold, caixa alta, duas linhas (uma frase dividida em "o que aconteceu" / "o detalhe que choca"), ex.: "ESSES 3 CARROS FORAM LIGADOS / SEM ÓLEO NO MOTOR".
- Fica **encostada no topo da metade de baixo** (logo abaixo da linha que separa Alberto do carro).
- Aparece na **abertura do vídeo** (gancho) e some conforme a explicação avança — não fica o vídeo inteiro.
- Cal Sans, bold, bem legível mesmo em tela pequena.

## 5. Legendas

- Cal Sans, branca, bold, **sem caixa de fundo**, com sombra para contraste.
- **Uma palavra por vez** (estilo "palavra atual"), centralizada na metade de baixo, abaixo da faixa-título quando ela estiver visível.
- Todo gatilho vem do tempo exato da palavra (`palavras.json`) — a legenda nunca aparece antes de ser dita.

## 6. Selos e overlays sobre o carro

- **Logo da marca do carro** (Ford, Peugeot, etc.) aparece como selo sobre a cena no momento em que o carro/marca é citado — usa o logo real daquele fabricante, não um ícone genérico.
- **Contadores numéricos** (ex.: "47 segundos", velocímetro, "19x" de velocidade) aparecem como overlay limpo, branco, sobre a cena, quando a fala menciona tempo, velocidade ou progressão.
- Esses elementos são pontuais, não ficam o vídeo inteiro — entram e saem conforme o que está sendo dito.

## 7. Cores

| Uso | Cor |
|---|---|
| Faixa-título | azul-marinho escuro (próximo de `#13284a`) |
| Texto sobre a faixa e legendas | branco `#ffffff` |
| Overlays e contadores | branco com sombra, sem caixa de fundo |

Sem paleta de fundo própria (o fundo é sempre a cena real do carro ou a câmera do Alberto) — a cor de marca mora na faixa-título e nos textos.

## 8. Tipografia

- **Cal Sans** em tudo: faixa-título, legendas, contadores, rótulos.
- Faixa-título em caixa alta; legendas seguem a pontuação da fala.

## 9. Direção

- Público: donos e entusiastas de carro, gente que gosta de caso real e "pegadinha mecânica".
- Tom: direto, didático, com indignação/surpresa genuína (Alberto aponta o dedo, gesticula).
- **Mais imagem de carro, menos tela de Alberto sozinho** — a tela dividida é o estado natural; a câmera cheia é reservada para os momentos de maior impacto (abertura do gancho, viradas, CTA).
- Se a fala cita um carro, marca, oficina ou dado específico e não há vídeo/imagem/print correspondente em `prints/`, diga exatamente o que falta.

## 10. Pendências

- **Logo do canal**: Alberto ainda não passou uma marca d'água/logo própria. Perguntar antes de cravar uma logo fixa no vídeo.
- **Paleta oficial**: a cor azul-marinho acima foi lida da referência; se Alberto tiver uma cor de marca definida, ajustar aqui.
