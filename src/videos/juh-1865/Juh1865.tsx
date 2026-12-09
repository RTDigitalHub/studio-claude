import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {enquadrarRosto, getSynchronizedSplitState} from '../../_shared/synchronized-split';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SFPRO, W, arq, clamp, useT} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância só do master, horizontal, encaixada o vídeo inteiro na metade de baixo da
// tela dividida — ela gravou horizontal, não é forçada para vertical, pedido da pessoa em 10/11/2026) →
// imagens do banco na metade de cima (paradas, mudas) → legenda palavra a palavra. Sem tarjas (pedido da
// pessoa em 10/11/2026). Só a voz da Juh: nada de efeito sonoro nem música (identidade 8).
// Plano: projetos/040. Juh 1865/plano.md.

const EMENDA = H / 2; // tela dividida 50/50 o vídeo inteiro: imagem em cima, Juh embaixo (identidade 3.2)
const LEGENDA_DIVIDIDA = 1030; // logo abaixo da emenda, no topo da metade da Juh

// Zona do rosto, medida em 1 quadro/s do master inteiro (frames/sheet_final.jpg, união das caixas,
// aprovada no plano). Estável o vídeo inteiro — ela não vira o rosto em nenhum momento (o trecho em que
// cumprimentava outra pessoa foi removido da decupagem a pedido da pessoa).
const ROSTO: ZonaRosto = {x0: 780, y0: 0, x1: 3080, y1: 1800};
const CAIXA_BAIXO = {w: W, h: H - EMENDA};
const ENQ = enquadrarRosto(CAIXA_BAIXO, ROSTO, {canvasWidth: MASTER.w, canvasHeight: MASTER.h});

const SPLIT = getSynchronizedSplitState(1, {
  canvasWidth: W,
  canvasHeight: H,
  splitCameraLeft: 0,
  splitCameraTop: EMENDA,
  splitCameraWidth: W,
  splitCameraHeight: H - EMENDA,
  splitCameraRadius: 0,
  splitVideoX: 0,
  splitVideoY: 0,
  splitVideoScale: 1,
  panelGap: 0,
});

// ---------- Juh (embaixo, encaixada — enquadrarRosto nunca corta o rosto) ----------

const Camera: React.FC = () => (
  <div style={{position: 'absolute', left: SPLIT.camera.left, top: SPLIT.camera.top, width: SPLIT.camera.width, height: SPLIT.camera.height, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: ENQ.x, top: ENQ.y, width: MASTER.w * ENQ.scale, height: MASTER.h * ENQ.scale}}>
      <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
    </div>
  </div>
);

// ---------- Imagens (em cima) ----------

type Imagem = {de: number; ate: number; clipe: string};

const IMAGENS: Imagem[] = [
  {de: 0.14, ate: 5.64, clipe: 'broll/reuniao-presenting.mp4'},
  {de: 5.92, ate: 8.22, clipe: 'broll/equipe-8009.mp4'},
  {de: 8.9, ate: 11.26, clipe: 'broll/plataforma-2439.mp4'},
  {de: 11.38, ate: 14.32, clipe: 'broll/aula-workshopvivo.mp4'},
  {de: 14.46, ate: 17.92, clipe: 'broll/equipe-2014.mp4'},
  {de: 18.14, ate: 21.22, clipe: 'broll/reuniao-1444.mp4'},
  {de: 21.32, ate: 25.42, clipe: 'broll/reuniao-8386.mp4'},
  {de: 25.54, ate: 30.1, clipe: 'broll/ferramentas-novas.mp4'},
  {de: 30.1, ate: 34.68, clipe: 'broll/plataforma-0996.mp4'},
  {de: 34.74, ate: 36.98, clipe: 'broll/equipe-8232.mp4'},
  {de: 37.06, ate: DURACAO, clipe: 'broll/aula-0833.mp4'},
];

const ImagemPainel: React.FC<{i: Imagem}> = ({i}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: EMENDA, overflow: 'hidden', background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted style={{width: W, height: EMENDA, objectFit: 'cover'}} />
  </div>
);

// ---------- Legenda palavra a palavra (sempre no topo da metade da Juh — vídeo inteiro é dividida) ----------

const GRUPOS: number[][] = (() => {
  const g: number[][] = [];
  PALAVRAS.forEach(([p, s], i) => {
    const atual = g[g.length - 1];
    const texto = atual ? [...atual.map((k) => PALAVRAS[k][0]), p].join(' ') : '';
    const pausa = i > 0 ? s - PALAVRAS[i - 1][2] : 0;
    if (!atual || atual.length >= 3 || texto.length > 24 || pausa > 0.3) g.push([i]);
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
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: LEGENDA_DIVIDIDA - 35,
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
        if (t < s) return null;
        return (
          <span key={k} style={{display: 'inline-block', opacity: interpolate(t, [s, s + 0.06], [0, 1], clamp), translate: `0 ${interpolate(t, [s, s + 0.1], [8, 0], clamp)}px`}}>
            {p}
          </span>
        );
      })}
    </div>
  );
};

export const Juh1865: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <ImagemPainel i={i} />
      </Cena>
    ))}
    <Legenda />
  </AbsoluteFill>
);
