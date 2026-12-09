import React from 'react';
import {AbsoluteFill, OffthreadVideo, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fontes, H, SFPRO, W, arq} from './base';
import {LEGENDAS} from './legendas';

// Legenda: altura do peito (y=900 de 1920), ate 3 palavras, sem progressao, sem nenhuma animacao
// (corte seco no tempo exato da palavra). Posicao medida nos quadros do master: acima da
// tarja/botao que ja existe no video (comeca em y~1000) e abaixo do pingente/crache dela (termina y~750).
const LEGENDA_Y = 900;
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
        fontSize: 54,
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

export const Venicia: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fontes />
      <OffthreadVideo src={arq('video/03 V.mp4')} style={{width: W, height: H, objectFit: 'cover'}} />
      <Legendas />
    </AbsoluteFill>
  );
};
