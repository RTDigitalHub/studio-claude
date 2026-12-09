import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {getSynchronizedSplitState} from '../../_shared/synchronized-split';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância só do master.mp4; tela cheia ou metade de baixo da tela dividida, por corte
// seco, escala fixa por corte) → imagens do banco na metade de cima (paradas, mudas) → legenda palavra a
// palavra. Só a voz tratada (−14 LUFS): nada de efeito sonoro nem música (identidade 8). Sem tarjas: a
// pessoa pediu para tirar (cobriam o rosto no zoom de ênfase) — só legenda, registrado no plano.md.

// Zona do rosto (frames/sheet_rosto4.jpg, 46 quadros, 1/s, vídeo inteiro): só a cabeça, sem as mãos.
const ROSTO: ZonaRosto = {x0: 280, y0: 800, x1: 1680, y1: 2160};

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = H / 2; // tela dividida 50/50: imagem em cima, Juh embaixo (identidade 3.2)
const LEGENDA_CHEIA = 1365;
const LEGENDA_DIVIDIDA = 1030; // logo abaixo da emenda, no topo da metade da Juh

// ---------- Linha do tempo (plano.md) ----------

const T = {
  pra: w('pra', 3.32),
  contratos: w('contratos', 4.92),
  agora: w('agora', 8.0),
  voce2: w('você', 14.78),
  sao: w('são', 17.34),
  contratos2: w('contratos', 19.7),
  organizado: w('pra', 22.06),
  lucrativo: w('lucrativo', 24.76),
  equipe: w('e', 25.48),
  eu: w('eu', 26.74),
  entao: w('então', 40.08),
  cta: w('precisa', 41.08),
};

type Corte = {de: number; ate: number; zoom: number; dividida?: boolean};
const JUH: Corte[] = [
  {de: 0, ate: T.pra, zoom: 1},
  {de: T.pra, ate: T.agora, zoom: 1, dividida: true},
  {de: T.agora, ate: T.voce2, zoom: 1},
  {de: T.voce2, ate: T.sao, zoom: 1.25},
  {de: T.sao, ate: T.eu, zoom: 1, dividida: true},
  {de: T.eu, ate: T.entao, zoom: 1},
  {de: T.entao, ate: DURACAO, zoom: 1.25},
];

// Clipes já recortados em 1080×960 na janela útil (broll/), sem áudio, mudos (identidade 8).
type Imagem = {de: number; ate: number; clipe: string};
const IMAGENS: Imagem[] = [
  {de: T.pra, ate: T.contratos, clipe: 'broll/do-zero.mp4'},
  {de: T.contratos, ate: T.agora, clipe: 'broll/contratos.mp4'},
  {de: T.sao, ate: T.contratos2, clipe: 'broll/ferramentas.mp4'},
  {de: T.contratos2, ate: T.organizado, clipe: 'broll/consultoria.mp4'},
  {de: T.organizado, ate: T.lucrativo, clipe: 'broll/plataforma.mp4'},
  {de: T.lucrativo, ate: T.equipe, clipe: 'broll/planilha.mp4'},
  {de: T.equipe, ate: T.eu, clipe: 'broll/equipe.mp4'},
];

// ---------- Juh ----------

// Tela dividida: a pessoa pediu para tirar o vão vazio entre o topo da cabeça e a legenda (identidade 3.2:
// "o cabelo pode encostar na legenda; o teto e o fundo vazio acima da cabeça é que devem sair"). Por isso a
// escala do vídeo aqui NÃO é a COBRE (0,5) da tela cheia: ela é calculada para a cabeça preencher a metade
// de baixo inteira, com uma margem pequena no topo (perto da legenda) e no queixo (perto da base).
const MARGEM_SPLIT = 10;
const SPLIT_SCALE = (EMENDA - 2 * MARGEM_SPLIT) / (ROSTO.y1 - ROSTO.y0);
const SPLIT_RECORTE_Y = EMENDA - MARGEM_SPLIT - ROSTO.y1 * SPLIT_SCALE;
const SPLIT_RECORTE_X = W / 2 - ((ROSTO.x0 + ROSTO.x1) / 2) * SPLIT_SCALE;
const SPLIT = getSynchronizedSplitState(1, {
  canvasWidth: W,
  canvasHeight: H,
  splitCameraLeft: 0,
  splitCameraTop: EMENDA,
  splitCameraWidth: W,
  splitCameraHeight: H - EMENDA,
  splitCameraRadius: 0,
  panelGap: 0,
});

// Tela cheia, escala fixa no corte inteiro (identidade 4: zoom só por corte seco, sem deslocamento em 1,0).
// No zoom, centraliza o rosto na horizontal e põe o queixo acima da legenda.
const QUEIXO_MAX = 1300; // ≈ 30 px acima do topo da legenda (1330)
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.dividida) {
    if (SPLIT_RECORTE_X + ROSTO.x0 * SPLIT_SCALE < 0 || SPLIT_RECORTE_X + ROSTO.x1 * SPLIT_SCALE > W) throw new Error('Rosto cortado na lateral na tela dividida.');
    return {s: SPLIT_SCALE, x: SPLIT_RECORTE_X, y: SPLIT_RECORTE_Y, caixa: SPLIT.camera};
  }
  const caixa = {left: 0, top: 0, width: W, height: H};
  if (c.zoom === 1) return {s, x: 0, y: 0, caixa};
  const cx = (ROSTO.x0 + ROSTO.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = Math.min(0, Math.max(H - MASTER.h * s, QUEIXO_MAX - ROSTO.y1 * s));
  if (x + ROSTO.x0 * s < 0 || x + ROSTO.x1 * s > W) throw new Error(`Rosto cortado na lateral no corte ${c.de.toFixed(2)}s.`);
  if (y + ROSTO.y0 * s < 0) throw new Error(`Rosto cortado em cima no corte ${c.de.toFixed(2)}s.`);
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
    <OffthreadVideo src={arq(i.clipe)} muted style={{width: W, height: EMENDA, objectFit: 'cover'}} />
  </div>
);

// ---------- Legenda palavra a palavra ----------

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s ou troca de layout abre grupo novo.
const dividida = (t: number) => (t >= T.pra && t < T.agora) || (t >= T.sao && t < T.eu);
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
  if (dividida(t) !== dividida(PALAVRAS[g[0]][1])) return null;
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

export const Juh1846: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i, k) => (
      <Cena key={k} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Legenda />
  </AbsoluteFill>
);
