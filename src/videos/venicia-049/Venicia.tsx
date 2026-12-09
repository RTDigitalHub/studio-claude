import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fontes, H, SFPRO, W, arq} from './base';
import {LEGENDAS} from './legendas';

// Mesmo enquadramento do 045 (camera fixa o video todo, mesmo ponto focal).
const PAINEL_H = 960;
const FOCO_X_ORIGINAL = 860;
const FOCO_Y_ORIGINAL = 560;
const FRACAO_X = 0.5;
const FRACAO_Y = 0.3;
const ZOOM_BASE = 1.5;

const ENFASES: {t: number; forca?: number; duracao?: number}[] = [
  {t: 18.4, forca: 0.08},
  {t: 99.42, forca: 0.08},
  {t: 146.12, forca: 0.1},
  {t: 161.54, forca: 0.12}
];

function zoomDeEnfase(t: number): number {
  let extra = 0;
  for (const e of ENFASES) {
    const duracao = e.duracao ?? 1.6;
    const forca = e.forca ?? 0.08;
    const metade = duracao / 2;
    const d = Math.abs(t - e.t);
    if (d < metade) {
      const p = 1 - d / metade;
      extra = Math.max(extra, forca * Easing.inOut(Easing.quad)(p));
    }
  }
  return extra;
}

const LEGENDA_Y = 680;
const LEGENDA_LARGURA = 900;

const Legendas: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const atual = LEGENDAS.find(([, inicio, fim]) => t >= inicio && t < fim);
  if (!atual) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: LEGENDA_Y,
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: LEGENDA_LARGURA,
        textAlign: 'center',
        fontFamily: SFPRO,
        fontWeight: 700,
        fontSize: 58,
        lineHeight: 1.25,
        color: '#ffffff',
        WebkitTextStroke: '3px #000000',
        textShadow: '0 3px 8px rgba(0,0,0,0.7)',
        paintOrder: 'stroke fill',
      }}
    >
      {atual[0]}
    </div>
  );
};

const PainelVenicia: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const escala = ZOOM_BASE * (1 + zoomDeEnfase(t));
  const largura = 1920 * escala;
  const offsetX = FOCO_X_ORIGINAL * escala - W * FRACAO_X;
  const offsetY = FOCO_Y_ORIGINAL * escala - PAINEL_H * FRACAO_Y;
  return (
    <AbsoluteFill style={{height: PAINEL_H, overflow: 'hidden'}}>
      <OffthreadVideo
        src={arq('video/master.mp4')}
        style={{
          position: 'absolute',
          top: -offsetY,
          left: -offsetX,
          width: largura,
          height: 1080 * escala,
        }}
      />
      <Legendas />
    </AbsoluteFill>
  );
};

export const Venicia: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fontes />
      <PainelVenicia />
      <AbsoluteFill
        style={{
          top: PAINEL_H,
          height: H - PAINEL_H,
          background: '#1a1a1a',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontFamily: SFPRO,
            fontWeight: 700,
            fontSize: 32,
            color: '#555555',
            textAlign: 'center',
            padding: '0 60px',
          }}
        >
          espaço para o vídeo de massagem
          <br />
          (inserir manualmente)
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
