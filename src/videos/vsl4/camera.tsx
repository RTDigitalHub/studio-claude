import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate} from 'remotion';
import {enquadrarRostoVertical, type ZonaRosto} from '../../_shared/synchronized-split';
import {COR, FONTE, H, SEGURO, TROCA, W, arq, clamp, suave, useT} from './base';
import {EMENDAS, PALAVRAS} from './dados';

// ---------- Layouts (plano.md, "Layouts verticais") ----------

// Zona do rosto medida em 1 quadro/s do master A inteiro (frames/sheet_rosto.jpg, frames/extremos_rosto.jpg),
// com cabelo, orelhas e queixo. O master A contém todo o master B.
const ROSTO: ZonaRosto = {x0: 845, y0: 215, x1: 1110, y1: 500};

export type Layout = 'A' | 'A+' | 'B' | 'C';
type Quadro = {s: number; x: number; y: number};

const ABERTO = enquadrarRostoVertical(ROSTO, {escala: 2.0, rostoBase: 900});
const FECHADO = enquadrarRostoVertical(ROSTO, {escala: 2.4, rostoBase: 948});
const DIVIDIDA = enquadrarRostoVertical(ROSTO, {escala: 1.25, rostoBase: SEGURO.cabeca, cobrir: false});
const quadro = (q: {scale: number; x: number; y: number}): Quadro => ({s: q.scale, x: q.x, y: q.y});

// Base do painel preto que cobre a câmera por cima: 0 (escondido), tela dividida, tela cheia.
const PAINEL = {A: 0, B: 700, C: H + 120};
// Topo da legenda em cada layout.
const LEGENDA_TOPO = {A: 1130, B: 566, C: 1230};
const TRANSICAO = 0.9;

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Linha do tempo de layouts: [início, layout]. Preenchida pelas cenas.
export type Trilha = [number, Layout][];

const familia = (l: Layout) => (l === 'A+' ? 'A' : l);

// Nas câmeras cheias, alterna aberto ↔ fechado nas emendas do corte (pelo menos 2 s entre trocas).
const trocasDeZoom = (trilha: Trilha) => {
  const trocas: [number, boolean][] = []; // [tempo, fechado?]
  for (let i = 0; i < trilha.length; i++) {
    const [ini, lay] = trilha[i];
    if (familia(lay) !== 'A') continue;
    const fim = i + 1 < trilha.length ? trilha[i + 1][0] : Infinity;
    let fechado = lay === 'A+';
    let ultima = ini;
    trocas.push([ini, fechado]);
    for (const e of EMENDAS) {
      if (e <= ini + 0.5 || e >= fim - 0.5) continue;
      if (e - ultima >= 2) {
        fechado = !fechado;
        ultima = e;
        trocas.push([e, fechado]);
      }
    }
  }
  return trocas;
};

const estadoA = (t: number, trocas: [number, boolean][]): Quadro => {
  let fechado = false;
  let desde = 0;
  for (const [em, f] of trocas) {
    if (em > t) break;
    fechado = f;
    desde = em;
  }
  // push-in lento de 0 a 3% enquanto o enquadramento não muda
  const push = 1 + 0.03 * Math.min(1, (t - desde) / 6);
  const base = fechado ? FECHADO : ABERTO;
  return quadro(enquadrarRostoVertical(ROSTO, {escala: base.scale * push, rostoBase: fechado ? 948 : 900}));
};

const quadroDe = (l: Layout, t: number, trocas: [number, boolean][]): Quadro =>
  familia(l) === 'A' ? estadoA(t, trocas) : quadro(DIVIDIDA);

export const criarEstado = (trilha: Trilha) => {
  const trocas = trocasDeZoom(trilha);
  return (t: number) => {
    let i = 0;
    while (i + 1 < trilha.length && trilha[i + 1][0] <= t) i++;
    const [ini, lay] = trilha[i];
    const ant = i > 0 ? trilha[i - 1][1] : lay;
    const p = suave(Math.min(1, Math.max(0, (t - ini) / TRANSICAO)));
    const de = quadroDe(ant, ini, trocas);
    const para = quadroDe(lay, t, trocas);
    const fa = familia(ant);
    const fl = familia(lay);
    return {
      layout: lay,
      p,
      cam: {s: lerp(de.s, para.s, p), x: lerp(de.x, para.x, p), y: lerp(de.y, para.y, p)},
      painel: lerp(PAINEL[fa], PAINEL[fl], p),
      legenda: lerp(LEGENDA_TOPO[fa], LEGENDA_TOPO[fl], p),
      // quanto do layout atual é "tela dividida" (para o degradê da base da câmera)
      dividida: lerp(fa === 'B' ? 1 : 0, fl === 'B' ? 1 : 0, p),
    };
  };
};
export type Estado = ReturnType<ReturnType<typeof criarEstado>>;

// ---------- Câmera: uma única instância do master; só o contêiner se move ----------

// Na Nova lead (só A) o painel e o fundo são azul-marinho (Meeting); depois, preto.
const AZUL = '#091828';

export const Camera: React.FC<{estado: Estado}> = ({estado}) => {
  const {cam, painel, dividida} = estado;
  const meeting = useT() < TROCA;
  const fundo = meeting ? AZUL : COR.fundo;
  return (
    <AbsoluteFill style={{background: fundo}}>
      <div style={{position: 'absolute', left: cam.x, top: cam.y, width: 1920 * cam.s, height: 1080 * cam.s}}>
        <OffthreadVideo src={arq('video/master-a.mp4')} style={{width: '100%', height: '100%'}} />
      </div>
      {/* base da câmera na tela dividida: o vídeo termina antes de 1920, o preto fecha embaixo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1480,
          bottom: 0,
          opacity: dividida,
          background: `linear-gradient(transparent, ${fundo} 55%)`,
        }}
      />
      {/* painel preto que desce sobre a câmera */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(0, painel), overflow: 'hidden', background: fundo}}>
        <Fundo meeting={meeting} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: painel - 2,
          height: 90,
          opacity: interpolate(painel, [0, 120], [0, 1], clamp),
          background: `linear-gradient(${fundo}, ${meeting ? 'rgba(9,24,40,0)' : 'rgba(11,11,12,0)'})`,
        }}
      />
    </AbsoluteFill>
  );
};

// Fundo das telas de animação: preto com vinheta e um brilho quente difuso (referências).
// Meeting: gradiente azul #0f2440 → #091828 com vinheta #050e19 (identidade da marca).
export const FUNDO_ESCURO = {
  entrevista: `radial-gradient(ellipse 70% 40% at 50% 30%, rgba(247,182,18,.10), transparent 70%), radial-gradient(ellipse 120% 80% at 50% 45%, #1a1a1c 0%, ${COR.fundo} 65%, #000000 100%)`,
  meeting: `radial-gradient(ellipse 70% 40% at 50% 30%, rgba(247,182,18,.10), transparent 70%), radial-gradient(ellipse 120% 80% at 50% 45%, #0f2440 0%, ${AZUL} 65%, #050e19 100%)`,
};

export const Fundo: React.FC<{meeting?: boolean}> = ({meeting}) => (
  <AbsoluteFill style={{width: W, height: H, background: FUNDO_ESCURO[meeting ? 'meeting' : 'entrevista']}} />
);

// ---------- Legendas ----------

type Bloco = {ini: number; fim: number; palavras: [string, number, number][]};

const BLOCOS: Bloco[] = (() => {
  const blocos: Bloco[] = [];
  let atual: [string, number, number][] = [];
  const fecha = () => {
    if (atual.length) blocos.push({ini: atual[0][1], fim: atual[atual.length - 1][2], palavras: atual});
    atual = [];
  };
  PALAVRAS.forEach((p, i) => {
    const prox = PALAVRAS[i + 1];
    atual.push(p);
    const chars = atual.reduce((n, q) => n + q[0].length + 1, 0);
    const pausa = prox ? prox[1] - p[2] : 9;
    const fimFrase = /[.?!,:;…]$/.test(p[0]);
    // pedido: no máximo 3 palavras por vez
    if (atual.length >= 3 || chars > 20 || pausa > 0.35 || fimFrase) fecha();
  });
  fecha();
  // cada bloco fica até o próximo começar (no máximo 0,8 s depois do fim);
  // nenhum bloco da Nova lead passa da troca, onde a versão B começa
  return blocos.map((b, i) => {
    const fim = Math.min(blocos[i + 1]?.ini ?? b.fim + 0.8, b.fim + 0.8);
    return {...b, fim: b.ini < TROCA ? Math.min(fim, TROCA) : fim};
  });
})();

// Bloco inteiro aparece de uma vez (não vai completando palavra a palavra); a palavra falada fica em destaque.
// `claro`: tela cheia de fundo branco → texto preto e destaque com marcador amarelo.
export const Legenda: React.FC<{estado: Estado; oculta: [number, number][]; claro: number}> = ({estado, oculta, claro}) => {
  const t = useT();
  if (oculta.some(([a, b]) => t >= a && t < b)) return null;
  const bloco = BLOCOS.find((b) => t >= b.ini && t < b.fim);
  if (!bloco) return null;
  const naDividida = estado.layout === 'B' && estado.p > 0.5;
  const tamanho = naDividida ? 50 : 58;
  const branco = claro > 0.5;
  const escuro = t < TROCA ? AZUL : COR.fundo;
  const corTexto = branco ? escuro : COR.branco;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: estado.legenda,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 16px',
        fontFamily: FONTE,
        fontSize: tamanho,
        lineHeight: 1.15,
        color: corTexto,
        textAlign: 'center',
        textShadow: branco ? 'none' : '0 4px 16px rgba(0,0,0,.8), 0 2px 4px rgba(0,0,0,.6)',
      }}
    >
      {bloco.palavras.map(([texto, s, e]) => {
        const falando = t >= s && t < Math.max(e, s + 0.12);
        return (
          <span
            key={s}
            style={{
              display: 'inline-block',
              color: falando ? (branco ? escuro : COR.amarelo) : corTexto,
              background: falando && branco ? COR.amarelo : 'transparent',
              borderRadius: 8,
              padding: branco ? '0 8px' : 0,
            }}
          >
            {texto}
          </span>
        );
      })}
    </div>
  );
};
