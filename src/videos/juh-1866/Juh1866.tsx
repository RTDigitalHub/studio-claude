import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {getSynchronizedSplitState} from '../../_shared/synchronized-split';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância só do master; tela cheia ou metade de baixo da tela dividida, por corte seco,
// escala fixa por corte) → imagens do banco (paradas, mudas) → legenda palavra a palavra. Sem tarjas (este
// vídeo não corresponde a nenhum anúncio de copy-anuncios.md). Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8). Plano aprovado: projetos/041. Juh 1866/plano.md.

const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_CHEIA = 1365;
const LEGENDA_DIVIDIDA = 1030; // logo abaixo da emenda, no topo da metade da Juh

// ---------- Linha do tempo (plano.md) ----------

const T = {
  burraFim: w('se', 2.98), // fim de "burra"
  serioFim: 12.42, // fim de "...a sério." (pausa até "achou?")
  zoomA: w('é', 33.72), // "É burrice pegar modelo de contrato..."
  zoomB: w('o', 43.04), // "...o quanto a sua equipe quer ganhar por mês, tirar o número exatamente do sovaco."
  zoomFim: 46.72, // fim de "sovaco."
  naoOcupa: w('você', 52.56), // "Você simplesmente não ocupa a cadeira de dona..."
  porIsso: w('e', 61.27), // "E por isso que eu desenvolvi uma formação completa..."
  formacaoAberta: w('e', 81.81), // "E a formação está aberta."
  tchau: 92.6, // volta pra Juh no fechamento
};

type Corte = {de: number; ate: number; zoom: number; dividida?: boolean};
const JUH: Corte[] = [
  {de: 0, ate: T.burraFim, zoom: 1},
  {de: T.burraFim, ate: T.serioFim, zoom: 1, dividida: true},
  {de: T.serioFim, ate: T.zoomA, zoom: 1},
  {de: T.zoomA, ate: T.zoomB, zoom: 1.25},
  {de: T.zoomB, ate: T.zoomFim, zoom: 1.4},
  {de: T.zoomFim, ate: T.naoOcupa, zoom: 1},
  {de: T.naoOcupa, ate: T.porIsso, zoom: 1}, // atrás das imagens do bloco 4
  {de: T.porIsso, ate: T.formacaoAberta, zoom: 1},
  {de: T.formacaoAberta, ate: T.tchau, zoom: 1}, // atrás das imagens do bloco 6
  {de: T.tchau, ate: DURACAO, zoom: 1},
];

// Zona do rosto medida nos quadros do master (projetos/041. Juh 1866/frames/sheet_rosto2.jpg), em pixels do master.
// Caixa ampla (câmera cheia, zoom 1 — cobre toda a variação de pose) e caixas mais justas para os dois contextos
// com zoom (que precisam caber na largura do quadro depois de ampliar).
const ROSTO_ZOOM = Z(480, 500, 1630, 2350); // frontal, 33,72–46,72 s (projetos/041. Juh 1866/frames/sheet_zoom.jpg)
const ROSTO_SPLIT = Z(650, 1080, 1450, 1850); // frontal, 2,98–12,42 s (projetos/041. Juh 1866/frames/sheet_split.jpg)
const QUEIXO_Y = 2020; // queixo medido no master, 33,72–46,72 s
const QUEIXO_MAX = 1300; // teto do queixo com zoom, acima da legenda (LEGENDA_CHEIA - 35 = 1330)

// Tela dividida 50/50: imagem em cima, Juh embaixo (identidade 3.2). Mesma área útil do Reels dos demais
// projetos da Juh: rosto entre a legenda (topo da metade) e a interface do Reels (y ≈ 1500).
const EMENDA = H / 2;
const ZONA_SEGURA_REELS = 1500;
const AREA = {topo: LEGENDA_DIVIDIDA + 35 - EMENDA, base: ZONA_SEGURA_REELS - EMENDA};
const RECORTE_Y = Math.round(AREA.base - 10 - ROSTO_SPLIT.y1 * COBRE);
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

// Clipes já recortados na janela útil (broll/), convertidos para 1080×1920 (cheia) ou 1080×960 (topo da dividida).
type Imagem = {de: number; ate: number; clipe: string};

const dividir = (de: number, ate: number, clipes: string[]): Imagem[] => {
  const passo = (ate - de) / clipes.length;
  return clipes.map((clipe, i) => ({de: de + i * passo, ate: de + (i + 1) * passo, clipe}));
};

// Bloco 2 (tela dividida): reunião/contratos da equipe — "novas ferramentas, novos contratos, novos documentos".
const IMAGENS_TOPO = dividir(T.burraFim, T.serioFim, ['broll/reuniao-tablet1.mp4', 'broll/reuniao-tablet2.mp4', 'broll/reuniao-tablet3.mp4', 'broll/reuniao-tablet4.mp4']);

// Bloco 4 (tela cheia, sem Juh): "Você simplesmente não ocupa a cadeira de dona...".
const IMAGENS_CHEIA_4 = dividir(T.naoOcupa, T.porIsso, ['broll/apresentacao1.mp4', 'broll/equipe-mesa.mp4', 'broll/atendimento-salao.mp4']);

// Bloco 6 (tela cheia, sem Juh): "E a formação está aberta.".
const IMAGENS_CHEIA_6 = dividir(T.formacaoAberta, T.tchau, ['broll/workshop1.mp4', 'broll/plataforma-intro.mp4', 'broll/workshop2.mp4', 'broll/plataforma-cofre.mp4']);

// ---------- Juh ----------

const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.dividida) {
    const testa = SPLIT.video.y + ROSTO_SPLIT.y0 * s;
    const queixo = SPLIT.video.y + ROSTO_SPLIT.y1 * s;
    if (testa < AREA.topo || queixo > AREA.base) throw new Error('Rosto fora da área útil da metade de baixo (legenda ↔ interface do Reels).');
    return {s, x: SPLIT.video.x, y: SPLIT.video.y, caixa: SPLIT.camera};
  }
  const caixa = {left: 0, top: 0, width: W, height: H};
  if (c.zoom === 1) return {s, x: 0, y: 0, caixa};
  // Com zoom, o queixo sobe até QUEIXO_MAX (acima da legenda): quem sai do quadro é o topo do cabelo,
  // nunca o queixo (medido em 041. Juh 1866/frames/chin_grid_40.jpg: queixo ≈ y 2020 no master).
  const rosto = ROSTO_ZOOM;
  const cx = (rosto.x0 + rosto.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = Math.min(0, Math.max(H - MASTER.h * s, QUEIXO_MAX - QUEIXO_Y * s));
  if (x + rosto.x0 * s < 0 || x + rosto.x1 * s > W) throw new Error(`Rosto cortado na lateral no corte ${c.de.toFixed(2)}s (zoom ${c.zoom}).`);
  if (y + QUEIXO_Y * s > LEGENDA_CHEIA - 35) throw new Error(`Queixo encosta na legenda no corte ${c.de.toFixed(2)}s (zoom ${c.zoom}).`);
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

const ImagemTopo: React.FC<{i: Imagem}> = ({i}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: EMENDA, overflow: 'hidden', background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);

const ImagemCheia: React.FC<{i: Imagem}> = ({i}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted style={{width: W, height: H, objectFit: 'cover'}} />
  </AbsoluteFill>
);

// ---------- Legenda palavra a palavra ----------

const dividida = (t: number) => t >= T.burraFim && t < T.serioFim;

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

export const Juh1866: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS_TOPO.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <ImagemTopo i={i} />
      </Cena>
    ))}
    {[...IMAGENS_CHEIA_4, ...IMAGENS_CHEIA_6].map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <ImagemCheia i={i} />
      </Cena>
    ))}
    <Legenda />
  </AbsoluteFill>
);
