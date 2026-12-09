import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fontes, H, SFPRO, W, arq} from './base';
import {LEGENDAS} from './legendas';

// Bruto horizontal (1920x1080) recortado para caber no painel de cima, mantendo o rosto da Venicia
// livre. O ponto focal (rosto) fica ancorado numa fracao fixa do painel; a escala muda (zoom base +
// pulsos de enfase + cobertura da abertura em tela cheia), mas o enquadramento nunca "pula" o rosto.
const PAINEL_H_FINAL = 960;
const FOCO_X_ORIGINAL = 1005;
const FOCO_Y_ORIGINAL = 385; // altura dos olhos, medida no C0314 (quadro 1920x1080)
const PEITO_OFFSET_ORIGINAL = 261; // dos olhos ate o peito/colar, mesma escala do video original
const FRACAO_X = 0.5; // rosto centralizado na largura do painel
const FRACAO_Y = 0.3; // rosto a 30% do topo do painel (sobra peito/colar abaixo p/ legenda)

// Abertura em tela cheia: a Venicia ocupa a tela toda por FULLSCREEN_T segundos, depois o painel
// encolhe ate a altura final em TRANSICAO segundos (ease-in-out). A escala do zoom e o deslocamento
// sao recalculados quadro a quadro para SEMPRE cobrir a altura ATUAL do painel (nunca um valor fixo
// calculado so para a altura final) e o offset e travado (clamp) para nunca sobrar fundo preto.
const FULLSCREEN_T = 2.5;
const TRANSICAO = 1.0;
const MARGEM_COBERTURA = 1.02; // sobra de 2% pra nunca deixar friso na borda por erro de arredondamento

// Zoom base: perto o suficiente para ela nao ficar pequena, sem cortar a cabeca nem os ombros.
const ZOOM_BASE = 1.5;

// Zooms de enfase: punch-ins bem perceptiveis (forca 0.18-0.30) nos momentos de destaque da fala
// (marca, oferta, prova social, CTA). Ajustados por anuncio a partir do transcript do master cortado.
const ENFASES: {t: number; forca?: number; duracao?: number}[] = [
  {t: 37.4, forca: 0.22}, // Il massaggio delle star e un protocollo
  {t: 100.3, forca: 0.24}, // Il massaggio delle star e il protocollo que devi avere
  {t: 106.8, forca: 0.2}, // Vuoi conoscere il protocollo
  {t: 110.8, forca: 0.26}, // Clicca qui sotto CTA final
];

function painelAtual(t: number): number {
  if (t < FULLSCREEN_T) return H;
  if (t < FULLSCREEN_T + TRANSICAO) {
    const p = (t - FULLSCREEN_T) / TRANSICAO;
    const eased = Easing.inOut(Easing.quad)(p);
    return H + (PAINEL_H_FINAL - H) * eased;
  }
  return PAINEL_H_FINAL;
}

function zoomDeEnfase(t: number): number {
  let extra = 0;
  for (const e of ENFASES) {
    const duracao = e.duracao ?? 2.0;
    const forca = e.forca ?? 0.22;
    const metade = duracao / 2;
    const d = Math.abs(t - e.t);
    if (d < metade) {
      const p = 1 - d / metade;
      extra = Math.max(extra, forca * Easing.inOut(Easing.quad)(p));
    }
  }
  return extra;
}

// Legenda: na altura do peito/colar dela, SEMPRE (mesmo na abertura em tela cheia, onde a escala
// e o painel sao bem maiores) — acompanha os olhos (ancorados em painel*FRACAO_Y) mais o deslocamento
// do peito na escala atual, nunca uma posicao fixa em tela. Ate 3 palavras, sem progressao, sem
// nenhuma animacao (corte seco no tempo exato da palavra).
const LEGENDA_LARGURA = 900;

const Legendas: React.FC<{painel: number; escala: number}> = ({painel, escala}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const atual = LEGENDAS.find(([, inicio, fim]) => t >= inicio && t < fim);
  if (!atual) return null;
  const legendaY = painel * FRACAO_Y + PEITO_OFFSET_ORIGINAL * escala;
  return (
    <div
      style={{
        position: 'absolute',
        top: legendaY,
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
  const painel = painelAtual(t);

  // escala minima pra cobrir a largura toda (W) e a altura ATUAL do painel, nunca so a final
  const escalaCobrir = Math.max(painel / 1080, W / 1920) * MARGEM_COBERTURA;
  const escala = Math.max(ZOOM_BASE * (1 + zoomDeEnfase(t)), escalaCobrir);

  const largura = 1920 * escala;
  const altura = 1080 * escala;

  const offsetXAlvo = FOCO_X_ORIGINAL * escala - W * FRACAO_X;
  const offsetYAlvo = FOCO_Y_ORIGINAL * escala - painel * FRACAO_Y;
  // clamp: a borda do video nunca pode descolar da borda do painel, mesmo que isso desloque
  // o rosto um pouco da fracao "ideal" (inevitavel quando o painel fica muito alto na abertura)
  const offsetX = Math.min(Math.max(offsetXAlvo, 0), Math.max(0, largura - W));
  const offsetY = Math.min(Math.max(offsetYAlvo, 0), Math.max(0, altura - painel));

  return (
    <AbsoluteFill style={{height: painel, overflow: 'hidden'}}>
      <OffthreadVideo
        src={arq('video/master.mp4')}
        style={{
          position: 'absolute',
          top: -offsetY,
          left: -offsetX,
          width: largura,
          height: altura,
        }}
      />
      <Legendas painel={painel} escala={escala} />
    </AbsoluteFill>
  );
};

export const Venicia: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const painel = painelAtual(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fontes />
      <PainelVenicia />
      <AbsoluteFill
        style={{
          top: painel,
          height: Math.max(0, H - painel),
          overflow: 'hidden',
          background: '#000',
        }}
      >
        <OffthreadVideo
          src={arq('video/broll.mp4')}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
