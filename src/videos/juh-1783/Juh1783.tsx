import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {getSynchronizedSplitState} from '../../_shared/synchronized-split';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância só do master; tela cheia ou metade de baixo da tela dividida, por corte seco,
// escala fixa por corte) → imagens do banco na metade de cima (paradas, mudas) → tarjas → legenda palavra a
// palavra. Só a voz tratada (−14 LUFS, redução do ruído do secador): nada de efeito sonoro nem música
// (identidade 8). Plano aprovado em 06/11/2026: projetos/031. Juh 1783/plano.md.

// Zona do rosto por corte: união das caixas medidas a cada 1/6 s no master (projetos/031. Juh 1783/frames/rosto.json).
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = H / 2; // tela dividida 50/50: imagem em cima, Juh embaixo (identidade 3.2)
const LEGENDA_CHEIA = 1365;
const LEGENDA_DIVIDIDA = 1030; // logo abaixo da emenda, no topo da metade da Juh
const BASE_TARJA_CHEIA = 1300; // ≈ 30 px acima da legenda (identidade 6)
const BASE_TARJA_DIVIDIDA = 940; // na base da imagem de cima, sem tocar a emenda

// Início do corte: meio da pausa antes da palavra (a imagem entra ≤ 0,1 s antes da fala).
const antes = (texto: string, perto: number) => {
  const s = w(texto, perto);
  const i = PALAVRAS.findIndex((p) => p[1] === s);
  return i > 0 ? (PALAVRAS[i - 1][2] + s) / 2 : s;
};

// ---------- Linha do tempo (plano.md) ----------

const T = {
  nesse: antes('nesse', 6.26),
  porque: antes('porque', 8.02),
  com: antes('com', 10.72),
  cofre: antes('o', 12.5),
  simuladores: antes('simuladores', 14.18),
  tudo: antes('tudo', 14.9),
  e: antes('e', 18.1),
  e2: antes('é', 19.98),
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto; dividida?: boolean};
const JUH: Corte[] = [
  {de: 0, ate: T.nesse, zoom: 1, rosto: Z(388, 404, 1752, 2180)},
  {de: T.nesse, ate: T.e, zoom: 1, rosto: Z(220, 652, 1824, 2140), dividida: true},
  {de: T.e, ate: T.e2, zoom: 1, rosto: Z(212, 668, 1808, 2256)},
  {de: T.e2, ate: DURACAO, zoom: 1.25, rosto: Z(172, 576, 1760, 2152)},
];

// Clipes já recortados em 1080×960 na janela útil (broll/); `vel` = playbackRate (ferramentas ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  {de: T.nesse, ate: T.porque, clipe: 'broll/aula-6301.mp4'},
  {de: T.porque, ate: T.com, clipe: 'broll/aula-0833.mp4'},
  {de: T.com, ate: T.cofre, clipe: 'broll/aula-1155.mp4'},
  {de: T.cofre, ate: T.simuladores, clipe: 'broll/cofre-scripts.mp4', vel: 1.3},
  {de: T.simuladores, ate: T.tudo, clipe: 'broll/calculadora.mp4', vel: 1.3},
  {de: T.tudo, ate: T.e, clipe: 'broll/ferramentas.mp4'},
];

// ---------- Juh ----------

// Tela dividida: escala 0,5 (cobre a largura). O queixo assenta 5 px acima da base do quadro e a testa
// fica abaixo da faixa da legenda.
const RECORTE_Y = EMENDA - 5 - 2140 * COBRE; // −115 (dentro da metade de baixo)
const SPLIT = getSynchronizedSplitState(1, {
  canvasWidth: W,
  canvasHeight: H,
  splitCameraLeft: 0,
  splitCameraTop: EMENDA,
  splitCameraWidth: W,
  splitCameraHeight: H - EMENDA,
  splitCameraRadius: 0,
  splitVideoX: 0,
  splitVideoY: RECORTE_Y,
  splitVideoScale: 1,
  panelGap: 0,
});

// Tela cheia, escala fixa no corte inteiro. Em 1,00 o master cobre o quadro exatamente. No zoom,
// centraliza o rosto na horizontal e põe o queixo acima da tarja final.
const QUEIXO_MAX = 1100;
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.dividida) {
    const testa = SPLIT.video.y + c.rosto.y0 * s;
    const queixo = SPLIT.video.y + c.rosto.y1 * s;
    if (testa < LEGENDA_DIVIDIDA + 40 - EMENDA || queixo > H - EMENDA) throw new Error('Rosto fora da metade de baixo.');
    return {s, x: SPLIT.video.x, y: SPLIT.video.y, caixa: SPLIT.camera};
  }
  const caixa = {left: 0, top: 0, width: W, height: H};
  if (c.zoom === 1) return {s, x: 0, y: 0, caixa};
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = Math.min(0, Math.max(H - MASTER.h * s, QUEIXO_MAX - c.rosto.y1 * s));
  if (x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W) throw new Error(`Rosto cortado na lateral no corte ${c.de.toFixed(2)}s.`);
  if (y + c.rosto.y0 * s < 0) throw new Error(`Rosto cortado em cima no corte ${c.de.toFixed(2)}s.`);
  return {s, x, y, caixa};
};

const Camera: React.FC = () => {
  const t = useT();
  const c = JUH.find((k) => t >= k.de && t < k.ate) ?? JUH[JUH.length - 1];
  const q = enquadrar(c);
  return (
    <div style={{position: 'absolute', left: q.caixa.left, top: q.caixa.top, width: q.caixa.width, height: q.caixa.height, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: q.x, top: q.y, width: MASTER.w * q.s, height: MASTER.h * q.s}}>
        <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

const Imagem: React.FC<{i: Imagem}> = ({i}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: EMENDA, overflow: 'hidden', background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: W, height: EMENDA, objectFit: 'cover'}} />
  </div>
);

// ---------- Tarjas (base logo acima da legenda) ----------

const entrada = (t: number, em: number) => ({
  opacity: interpolate(t, [em, em + 0.12], [0, 1], clamp),
  translate: `0 ${interpolate(t, [em, em + 0.15], [14, 0], clamp)}px`,
});

type Trecho = string | {d: string}; // {d} = palavra-chave em dourado (caixa preta) ou vinho (tarja de meio)

const Linha: React.FC<{partes: Trecho[]; destaque: string}> = ({partes, destaque}) => (
  <>
    {partes.map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} style={{color: destaque}}>{p.d}</span>))}
  </>
);

// Abertura/final: caixa branca (texto preto) + caixa preta com borda vinho (texto branco, destaque dourado).
const TarjaDupla: React.FC<{em: number; base: number; branca: string; preta: Trecho[][]}> = ({em, base, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 62, lineHeight: 1, padding: '22px 32px 18px', textTransform: 'uppercase'}}>
        {branca}
      </div>
      <div
        style={{
          background: COR.preto,
          color: COR.branco,
          border: `4px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.12,
          padding: '14px 30px 12px',
          textAlign: 'center',
          textTransform: 'uppercase',
          maxWidth: 900,
        }}
      >
        {preta.map((l, k) => (
          <div key={k}>
            <Linha partes={l} destaque={COR.dourado} />
          </div>
        ))}
      </div>
    </div>
  );
};

// Tarja de meio: branca com destaque vinho.
const TarjaMeio: React.FC<{em: number; base: number; linhas: Trecho[][]}> = ({em, base, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
      <div
        style={{
          background: COR.branco,
          color: COR.preto,
          borderLeft: `10px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.12,
          padding: '16px 30px 13px',
          textAlign: 'center',
          textTransform: 'uppercase',
          boxShadow: '0 6px 18px rgba(0,0,0,.25)',
        }}
      >
        {linhas.map((l, k) => (
          <div key={k}>
            <Linha partes={l} destaque={COR.vinho} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- Legenda palavra a palavra ----------

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s ou troca de layout abre grupo novo
// (a legenda nunca muda de lugar no meio de um grupo).
const dividida = (t: number) => t >= T.nesse && t < T.e;
const GRUPOS: number[][] = (() => {
  const g: number[][] = [];
  PALAVRAS.forEach(([p, s], i) => {
    const atual = g[g.length - 1];
    const texto = atual ? [...atual.map((k) => PALAVRAS[k][0]), p].join(' ') : '';
    const pausa = i > 0 ? s - PALAVRAS[i - 1][2] : 0;
    const troca = atual ? dividida(PALAVRAS[atual[0]][1]) !== dividida(s) : false;
    if (!atual || atual.length >= 3 || texto.length > 24 || pausa > 0.3 || troca) g.push([i]);
    else atual.push(i);
  });
  return g;
})();

const Legenda: React.FC = () => {
  const t = useT();
  const gi = GRUPOS.findIndex((g, k) => t >= PALAVRAS[g[0]][1] && t < (GRUPOS[k + 1] ? PALAVRAS[GRUPOS[k + 1][0]][1] : Infinity));
  if (gi < 0) return null;
  const g = GRUPOS[gi];
  const fim = PALAVRAS[g[g.length - 1]][2];
  if (t > fim + 0.6) return null;
  if (dividida(t) !== dividida(PALAVRAS[g[0]][1])) return null; // grupo de um layout não invade o outro
  const y = dividida(t) ? LEGENDA_DIVIDIDA : LEGENDA_CHEIA;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: y - 35,
        height: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 13,
        fontFamily: SFPRO,
        fontWeight: 700,
        fontSize: 49,
        color: COR.branco,
        textShadow: '0 2px 12px rgba(0,0,0,.7), 0 0 4px rgba(0,0,0,.6)',
        WebkitTextStroke: '5px rgba(0,0,0,.85)',
        paintOrder: 'stroke fill',
      }}
    >
      {g.map((k) => {
        const [p, s] = PALAVRAS[k];
        if (t < s) return null; // a palavra nunca aparece antes de ser dita
        return (
          <span key={k} style={{display: 'inline-block', opacity: interpolate(t, [s, s + 0.06], [0, 1], clamp), translate: `0 ${interpolate(t, [s, s + 0.1], [8, 0], clamp)}px`}}>
            {p}
          </span>
        );
      })}
    </div>
  );
};

export const Juh1783: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.nesse}>
      <TarjaDupla em={0} base={BASE_TARJA_CHEIA} branca="Quer começar 2027" preta={[['com ', {d: 'lucro'}, '? ', {d: '9/11, 10H'}]]} />
    </Cena>
    <Cena de={T.com} ate={T.simuladores}>
      <TarjaMeio em={T.com} base={BASE_TARJA_DIVIDIDA} linhas={[[{d: 'o cofre'}, ' + aceleradores'], ['em condição de ', {d: 'black'}]]} />
    </Cena>
    <Cena de={T.e} ate={DURACAO}>
      <TarjaDupla em={T.e} base={BASE_TARJA_CHEIA} branca="Clique e garanta" preta={[['seu ', {d: 'ingresso'}, ' • ', {d: 'segunda, 10H'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
