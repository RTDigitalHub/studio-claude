import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fontes, H, SFPRO, W, arq} from './base';
import {LEGENDAS} from './legendas';

// Bruto horizontal (1920x1080) recortado para caber nos 1080x960 de cima, mantendo o rosto
// da Venicia livre. O ponto focal (rosto, medido em frames/f10.jpg e f60.jpg, camera fixa o
// video todo) fica ancorado numa fracao fixa do painel; so a escala muda (zoom base + pulsos
// de enfase), entao o enquadramento nunca "pula" o rosto para fora da tela.
const PAINEL_H = 960;
const FOCO_X_ORIGINAL = 860;
const FOCO_Y_ORIGINAL = 560; // altura dos olhos, no quadro 1920x1080
const FRACAO_X = 0.5; // rosto centralizado na largura do painel
const FRACAO_Y = 0.3; // rosto a 30% do topo do painel (sobra peito/colar abaixo p/ legenda)

// Zoom base: perto o suficiente para ela nao ficar pequena, sem cortar a cabeca nem os ombros.
const ZOOM_BASE = 1.5;

// Zooms de enfase: pequenos "punch-ins" suaves nos momentos de destaque da fala (marca, oferta,
// prova e CTA). Ajustar os tempos a cada novo anuncio (olhar a legendas.ts para achar o ponto).
const ENFASES: {t: number; forca?: number; duracao?: number}[] = [
  {t: 26.4, forca: 0.08}, // "Il massaggio delle star nasce da 30 anni..."
  {t: 35.3, forca: 0.1}, // "Un protocollo professionale..."
  {t: 93.6, forca: 0.08}, // "...e il protocollo must have..."
  {t: 108.1, forca: 0.12}, // CTA final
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

// Legenda: no topo, dentro do painel da Venicia, na altura do peito/colar dela. Ate 3 palavras,
// sem progressao, sem nenhuma animacao (corte seco no tempo exato da palavra), igual ao 042/044.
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
