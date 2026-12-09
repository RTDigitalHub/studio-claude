import React, {createContext, useContext, useEffect, useState} from 'react';
import {Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import palavrasJson from './palavras.json';
import reelJson from './reel.json';

// Tudo o que muda de um vídeo para outro mora em src/reel.json (planos, banner, cabeça) e src/palavras.json
// (legenda). Este código não muda. O formato dos dois está em references/remotion.md da skill.

export const W = 1080;
export const H = 1920;

// ---------- Layout fixo (references/estilo.md 3.2) ----------
export const EMENDA = 1035; // linha da tela dividida: Alberto 0–1035, painel 1035–1920, sempre
export const BANNER_TOPO = 944;
export const ELEMENTO_TOPO = 1215; // etiqueta, logo e selo: topo do painel, logo abaixo da emenda
export const ZONA_SEGURA = 1500; // nada de texto abaixo disso: o Instagram cobre com nome, legenda e comentários
export const LEGENDA_Y = {topBanner: 850, top: 950, full: 1335};

export const COR = {
  marinho: 'rgb(35,47,101)',
  amarelo: 'rgb(255,194,14)',
  barraAmarela: 'rgb(254,188,6)',
  barraCinza: 'rgb(187,195,209)',
  branco: '#ffffff',
};
export const OUTFIT = "'Outfit', Arial, sans-serif";
export const MONTSERRAT = "'Montserrat', Arial, sans-serif";

// ---------- Tipos do reel.json ----------
// Tempo: segundos do master, ou [palavra, segundos perto de onde ela é dita]. Prefira a palavra: o gatilho
// fica preso à fala exata (palavras.json).
export type Tempo = number | [string, number];

export type PlanoJson = {
  n: string;
  de: Tempo;
  ate: Tempo;
  lay: 'top' | 'full';
  clipe?: string; // top: public/painel/NN.mp4, já recortado em 1080×886 (scripts/recortar_painel.py)
  banner?: boolean;
  etiqueta?: {texto: string; em: Tempo};
  numero?: {valor: string; unidade?: string; selo?: string; em: Tempo};
  logo?: {arquivo: string; em: Tempo; largura?: number};
  barras?: {
    em: Tempo;
    itens: {rotulo: string; valor: number; texto: string; destaque?: boolean}[];
    frase?: string;
  };
  // Mapa no painel (estilo 3.9): pino no lugar falado, país destacado em vermelho. Toma o painel inteiro.
  mapa?: {
    em: Tempo;
    pino: [number, number]; // [longitude, latitude] do lugar
    rotulo: string; // curto, sai em caixa alta: "Deserto do Atacama · Chile"
    destaque?: string; // nome do país em inglês, como no world-atlas ("Chile", "Brazil", "United States of America")
    largura?: number; // graus de longitude visíveis na largura do painel. Padrão 30 (país médio); cidade ≈ 4
  };
  impacto?: Tempo;
  zoom?: number; // full: zoom sobre o cover (1 = cobre o quadro). Padrão 1,25
  zoom2?: {em: Tempo; valor: number}; // full: troca seca de zoom no meio do plano
};

export type ReelJson = {
  fps: number;
  quadros: number;
  master: {w: number; h: number};
  cabeca: {x0: number; y0: number; x1: number; y1: number};
  banner?: {linha1: string; linha2: string};
  planos: PlanoJson[];
};

export const REEL = reelJson as unknown as ReelJson;
// [palavra como aparece na legenda, início, fim] em segundos do master.
export const PALAVRAS = palavrasJson as unknown as [string, number, number][];
export const DURACAO = REEL.quadros / REEL.fps;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9/ ]/g, '');

// Início exato da palavra falada mais perto de `perto` segundos. Todo gatilho passa por aqui.
export const tempo = (t: Tempo): number => {
  if (typeof t === 'number') return t;
  const [texto, perto] = t;
  const alvo = norm(texto);
  let melhor = -1;
  let dist = Infinity;
  PALAVRAS.forEach(([p, s], i) => {
    if (norm(p) === alvo && Math.abs(s - perto) < dist) {
      dist = Math.abs(s - perto);
      melhor = i;
    }
  });
  if (melhor < 0 || dist > 3) throw new Error(`Palavra "${texto}" não encontrada perto de ${perto} s em palavras.json.`);
  return PALAVRAS[melhor][1];
};

export type Plano = Omit<PlanoJson, 'de' | 'ate'> & {de: number; ate: number};
export const PLANOS: Plano[] = REEL.planos.map((p) => ({...p, de: tempo(p.de), ate: tempo(p.ate)}));

// Compara em quadros, arredondados como na <Cena>.
const q = (s: number) => Math.round(s * REEL.fps);
export const planoEm = (t: number) => {
  const f = Math.round(t * REEL.fps);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};

// Os planos precisam cobrir o vídeo inteiro, sem buraco e sem sobreposição: buraco = painel preto.
const conferirPlanos = () => {
  let fim = 0;
  PLANOS.forEach((p) => {
    if (q(p.de) !== fim) throw new Error(`Plano ${p.n} começa no quadro ${q(p.de)}, mas o anterior termina no ${fim}.`);
    if (q(p.ate) <= q(p.de)) throw new Error(`Plano ${p.n} sem duração.`);
    if (p.lay !== 'full') throw new Error(`Plano ${p.n} não é full: a versão limpa não tem tela dividida nem imagem.`);
    if (p.clipe || p.numero || p.barras || p.mapa || p.etiqueta || p.logo || p.banner)
      throw new Error(`Plano ${p.n} tem imagem, banner ou elemento de texto: a versão limpa não usa nenhum.`);
    if (p.lay === 'top' && !p.clipe && !p.barras && !p.mapa) throw new Error(`Plano ${p.n} é top e não tem clipe: o painel ficaria preto.`);
    // número, barras e mapa moram no painel: em câmera cheia o número cairia em cima da legenda (y 1335)
    if (p.lay === 'full' && (p.numero || p.barras || p.mapa))
      throw new Error(`Plano ${p.n} é full e tem número, barras ou mapa: esses elementos só existem na tela dividida (top).`);
    if (p.barras && p.mapa) throw new Error(`Plano ${p.n} tem barras e mapa: os dois tomam o painel inteiro, escolha um.`);
    fim = q(p.ate);
  });
  if (fim !== REEL.quadros) throw new Error(`Os planos terminam no quadro ${fim}, mas o vídeo tem ${REEL.quadros}.`);
};
conferirPlanos();

export const arq = (p: string) => staticFile(p);

// ---------- Fontes estáticas (a variável sai fina em ferramentas que não escolhem o peso) ----------
const FONTES: [string, string, string][] = [
  ['Outfit', 'fonte/outfit-700.ttf', '700'],
  ['Outfit', 'fonte/outfit-800.ttf', '800'],
  ['Montserrat', 'fonte/montserrat-700.ttf', '700'],
  ['Montserrat', 'fonte/montserrat-800.ttf', '800'],
];

export const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('Fontes Outfit/Montserrat'));
  useEffect(() => {
    Promise.all(
      FONTES.map(([familia, arquivo, peso]) =>
        new FontFace(familia, `url('${arq(arquivo)}')`, {weight: peso}).load().then((f) => {
          (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
        }),
      ),
    )
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};

// ---------- Tempo dentro das cenas ----------
const DeslocCtx = createContext(0);

// `de` e `ate` são sempre tempos do master. Início e fim são arredondados cada um no seu quadro:
// arredondar a duração deixava 1 quadro preto entre cenas vizinhas.
export const Cena: React.FC<{de: number; ate: number; children: React.ReactNode}> = ({de, ate, children}) => {
  const {fps} = useVideoConfig();
  const pai = useContext(DeslocCtx);
  return (
    <Sequence
      from={Math.round(de * fps) - Math.round(pai * fps)}
      durationInFrames={Math.max(1, Math.round(ate * fps) - Math.round(de * fps))}
      premountFor={fps}
    >
      <DeslocCtx.Provider value={Math.round(de * fps) / fps}>{children}</DeslocCtx.Provider>
    </Sequence>
  );
};

export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps + useContext(DeslocCtx);
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
