# Fluxos que já estão no GitHub (para análise)

Levantamento feito em 04/12/2026 direto do GitHub (o que está em `main`, não o que está só na máquina).
Objetivo: dar a quem for analisar uma visão da **estrutura** de como o fluxo de criação de posts foi montado.

Conta: **RTDigitalHub** (privada). São **dois repositórios**, e só eles:

| Repositório | Pasta local | Último commit |
|---|---|---|
| [fluxo-posts-clientes](https://github.com/RTDigitalHub/fluxo-posts-clientes) | `D:\CLAUDE DESIGN CLIENTES` | 04/12/2026 |
| [skills-fluxo-posts](https://github.com/RTDigitalHub/skills-fluxo-posts) | `%USERPROFILE%\.claude\skills` (só 2 skills entram) | 01/12/2026 |

O que **não** está no GitHub: o Studio de vídeo (`D:\STUDIO CLAUDE`), as skills de reels, os anúncios, o Mundo Dev (saiu do GitHub em 30/11, fica só na máquina) e os posts prontos (vão para o Drive).

---

## 1. Ideia geral

O GitHub guarda **só o processo** (regras, manuais, referências, fontes, geradores, skills), para que outros funcionários da agência gerem posts no mesmo padrão em outras máquinas. A produção (prévias, fotos de lote, copy, posts finais) fica fora pelo `.gitignore`.

Arquitetura em três camadas:

```
1. Regras globais (raiz do repo)      valem para todo cliente, acima de tudo
2. Skills globais (2)                 método: decidir a estética → produzir
3. Pasta do cliente                   identidade, matriz de decisão, gerador próprio
```

Caminho de um pedido:

```
Rita manda a copy + cliente
  → skill direcao-arte-posts   (lê cliente, analisa copy, escolhe estética, mostra BRIEF, espera ok)
  → skill de produção          (posts-clientes-design, ou carrosseis-euber no Euber)
      → gerador Python do cliente gera em previas\<lote>\
      → conferir_copy.py compara o texto da arte com a copy, letra a letra
      → revisão visual (checagem automática + cada PNG em tamanho real)
      → Rita aprova → finalizar_lote.py copia para posts\MM-AA\ e manda previas\ para a Lixeira
  → entrega no Drive
```

---

## 2. Repositório `fluxo-posts-clientes`

### Arquivos da raiz (regras globais)

| Arquivo | Papel |
|---|---|
| `README.md` | Mapa: tabela "Clientes no fluxo" (pasta, manual, skill de produção), o que um cliente precisa ter antes do 1º post, estrutura de pastas |
| `CLAUDE.md` | Regras para o Claude na pasta: entrada pela `direcao-arte-posts`; procedimento de GitHub (anotar primeiro, subir só quando a Rita liberar, `git add` só dos arquivos da tarefa, conta RTDigitalHub) |
| `REGRA_DA_COPY.md` | Regra número 1, acima de manual e skill: sem copy sem post; texto nunca muda; conferência por script antes de entregar |
| `REVISAO_VISUAL.md` | Checklist visual obrigatório (desde 02/12): checagem automática do gerador + abrir cada PNG; desde 04/12, "a foto ainda conta a história com o layout por cima" |
| `COMO_PEDIR_POSTS.md` | Guia para quem pede: o que mandar, como pedir, o que sai para cada cliente |
| `INSTALACAO.md` | Instalar numa máquina nova (git, gh, python, playwright, clonar os 2 repos) |
| `GITHUB.md` | Só a conta RTDigitalHub sobe; proibido pela conta do Matheus; travas |
| `instalar_trava_github.ps1` + `ferramentas/pre-push` | Gancho que bloqueia push de outra conta |
| `instalar_atualizacao_semanal.ps1` + `ferramentas/atualizar_fluxo.ps1` | Tarefa do Windows que dá `git pull` toda segunda 08:00 nas máquinas da equipe |

### Padrão de cada pasta de cliente

Ordem de leitura fixa: `CLAUDE.md` → `DIRECAO_ARTE.md` → `MANUAL.md` → manual completo.

| Arquivo | Papel |
|---|---|
| `CLAUDE.md` | Regra de consulta obrigatória do cliente (curta) |
| `DIRECAO_ARTE.md` | Decisões da agência por cima do manual: matriz copy → estética, banco de imagens no Drive, regras de entrega |
| `MANUAL.md` | Resumo do manual de identidade + "Regras de produção" (valem acima do manual) |
| Manual completo (`.md`, `.pdf`, ou link do Claude Design) | Fonte oficial de medidas, cores e fontes |
| `ANOTACOES.md` | Discussão em aberto de marca/fluxo novo; só vira regra quando a Rita fecha |
| `gerador/*.py` | Script que desenha os cards (Pillow / Playwright) a partir de um `roteiro.json` |
| `FONTES/` | Todas as fontes da marca dentro da pasta (senão não funciona em outra máquina) |

Pastas barradas no `.gitignore`: `posts\`, `previas\`, `fotos\`, `gerador\lote*\`, `_tmp\`.

### Clientes no repositório

| Cliente | Produção | Estado |
|---|---|---|
| **Dr. Gustavo Alvarenga** | `posts-clientes-design` + `gerador/gustavo_cards.py` | Manual completo em `.md` + PDF; 6 estéticas escolhidas pela forma da copy (Cartoon → só prompts; Editorial Creme; Tweet Branco; Infográfico; Frase sobre Foto; Capa de Reels); PDFs de referência |
| **Ashley's Aesthetic Clinic** (Carol) | `posts-clientes-design` + `gerador/` (cards, capas, capas lote 2, estáticos, texturas) | Cliente-modelo do fluxo; identidade nova em 02/12 (imagens por prompt com `guia-estetico-ashley.md`); nova estrutura em discussão em `ANOTACOES.md` |
| **Euber Lisboa** (perfil) | Skill própria dentro da pasta: `.claude/skills/carrosseis-euber/` (SKILL.md, references, scripts `render.py`, `modelos.py`, `icones.py`, `conferir.py`) | Manual medido nos carrosséis aprovados, em `README.md` |
| **Euber Lisboa** (anúncio: Meeting Propaganda Consultiva) | a definir | Identidade em construção; o pedido do Euber pergunta antes "perfil ou anúncio?" |

### Histórico de commits (resumo)

- 30/11: estado inicial; regras de GitHub (conta, só o fluxo, posts no Drive); fontes do Gustavo na pasta; atualização semanal; Mundo Dev entra e sai; Euber pergunta perfil × anúncio.
- 01/12: identidade dos anúncios da Meeting; regra "anotar antes de subir".
- 02/12: Ashley lote 2 (modelos novos, capas no estilo das referências); identidade nova da Ashley, imagens por prompt, revisão visual obrigatória.
- 04/12: Ashley texto sobre foto em duas fontes vira padrão; revisão visual confere se a foto ainda conta a história.

---

## 3. Repositório `skills-fluxo-posts`

O `.gitignore` deixa entrar só duas skills (as outras da pasta de skills ficam fora).

| Skill | Papel |
|---|---|
| `direcao-arte-posts/SKILL.md` | **Ponto de entrada.** Etapas: identificar o cliente (e perfil × anúncio) → ler a pasta na ordem fixa (manual por partes, não inteiro) → banco de imagens do Drive (só leitura, listar de novo a cada post, banco antes do prompt) → analisar a copy e escolher a estética com justificativa → brief para aprovação → encaminhar produção ou entregar prompts |
| `posts-clientes-design/SKILL.md` | **Produção.** Passo 0 (brief já aprovado?) → ler cliente e conferir fontes em `FONTES\` → pedir copy e salvar intacta em `copy.txt` → perguntar fotos (enviadas ou prompt) → gerar prévias → conferir → finalizar |
| `posts-clientes-design/scripts/conferir_copy.py` | Compara o texto do `roteiro.json` com `copy.txt`, letra a letra |
| `posts-clientes-design/scripts/finalizar_lote.py` | Copia para `posts\MM-AA\`, confere arquivo por arquivo e só então manda `previas\` para a Lixeira |

Princípio de separação: **a skill traz só o método; as regras de cada cliente ficam na pasta dele** (`DIRECAO_ARTE.md`).

---

## 4. Princípios que atravessam tudo

1. **Copy intocável.** Sem copy, sem post. Nenhuma palavra muda; erro de escrita só se informa no brief. Conferência por script antes de mostrar.
2. **Aprovação antes de gerar.** Brief de direção de arte → ok → produção → prévias → ok → finalizar.
3. **Identidade exclusiva.** Nada de um cliente entra no post de outro.
4. **Revisão visual com excelência** antes de qualquer entrega, dizendo o que foi ajustado.
5. **Banco de imagens do Drive é só leitura.**
6. **Portabilidade.** Tudo o que o fluxo usa (fontes, imagens de marca) fica dentro da pasta, para funcionar após `git clone`.
7. **Mudança de regra em duas fases.** Discute-se em `ANOTACOES.md`; aplica-se ao processo inteiro quando a Rita fecha; sobe só com "pode subir".
8. **Segurança do repositório.** Só a conta RTDigitalHub; gancho pre-push; nunca token em arquivo ou conversa.

---

## 5. Inconsistências encontradas (pontos para a análise)

- **Regra da copy desatualizada em vários arquivos.** `REGRA_DA_COPY.md` (02/12) diz que **nem o português se corrige**, só se informa. Mas `README.md`, `COMO_PEDIR_POSTS.md`, `Euber Lisboa/README.md`, o `README.md` das skills e as duas `SKILL.md` ainda dizem que **o português pode ser corrigido**. As skills não recebem commit desde 01/12.
- **`REVISAO_VISUAL.md` cita o Mundo Dev**, que saiu do GitHub em 30/11.
- **Meeting Propaganda Consultiva** está no repo com skill de produção "a definir" e identidade em construção.
- **Ashley tem `ANOTACOES.md` aberto** ("nova estrutura em discussão"): parte do processo dela pode mudar.
- O caminho `D:\CLAUDE DESIGN CLIENTES` é fixo nos manuais e skills; a instalação exige exatamente essa pasta.
- A atualização semanal existe, mas não está instalada na máquina da Rita.

---

## 6. Sugestão de pedido ao Claude que for analisar

> Leia este documento e os dois repositórios (RTDigitalHub/fluxo-posts-clientes e RTDigitalHub/skills-fluxo-posts). Avalie a estrutura do fluxo: separação entre regras globais, skills e pasta do cliente; pontos de aprovação; o que pode quebrar numa máquina nova; regras duplicadas ou contraditórias; e o que padronizar para entrar um cliente novo mais rápido. Não altere nada: entregue um diagnóstico e uma lista de melhorias por prioridade.
