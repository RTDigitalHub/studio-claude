import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {getSynchronizedSplitState} from '../../_shared/synchronized-split';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância só do master; tela cheia ou metade de baixo da tela dividida, por corte seco,
// escala fixa por corte) → imagens do banco na metade de cima (paradas, mudas) → tarjas → legenda palavra a
// palavra. Só a voz da Juh: nada de efeito sonoro nem música (identidade 8). Vídeo fora da copy: as duas
// tarjas abaixo foram criadas pela fala (aprovadas no plano). Plano: projetos/038. Juh 1845/plano.md.

const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = H / 2; // tela dividida 50/50: imagem em cima, Juh embaixo (identidade 3.2)
const LEGENDA_CHEIA = 1365;
const LEGENDA_DIVIDIDA = 1030; // logo abaixo da emenda, no topo da metade da Juh
const BASE_TARJA_CHEIA = 1300; // ≈ 30 px acima da legenda (identidade 6)

// ---------- Linha do tempo (plano.md, tempos do master já com os 2 trechos corrigidos à mão) ----------

const T = {
  semProcessos: 5.44, // "sem processos, ferramentas e muita organização"
  seVoce: 8.82, // "se você é aquela pessoa..."
  sinto: 17.46, // "sinto-te dizer... amador"
  eNaoE: 25.64, // "e não é porque..."
  vocePrecisa: 35.52, // "você precisa de processos... ferramentas, calculadoras, simuladores"
  eFoiIsso: 46.4, // "e foi isso que eu criei... o cofre" (reveal)
  umTreinamento: 49.76, // "um treinamento completo..."
  processosClaros: 55.64, // "processos muito claros, documentos..." (troca aula1 -> aula2)
  dentroCofre: 62.36, // "dentro do cofre você vai encontrar..." (troca pra plataforma)
  ouSeja: 75.28, // "ou seja, você não precisa criar do zero nada"
  seVoceBlindar: 80.82, // "se você quer blindar o seu salão... equipe"
  asInscricoes: 86.08, // "as inscrições para o cofre estão abertas"
  eSoVoce: 92.74, // "é só você clicar aqui..." (CTA final)
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto; dividida?: boolean};

// Zona do rosto medida por corte (projetos/038. Juh 1845/frames/rosto.json, 1 quadro/0,5s, união por
// trecho). No corte H ela vira de perfil por um instante (cabeça vai até x≈52) — fica em zoom 1,0
// (o master inteiro cabe no quadro) para não arriscar cortar a cabeça nessa guinada.
const JUH: Corte[] = [
  {de: 0, ate: T.semProcessos, zoom: 1, rosto: Z(460, 1240, 1424, 2768)},
  {de: T.semProcessos, ate: T.seVoce, zoom: 1.25, rosto: Z(486, 1208, 1296, 2092)},
  {de: T.seVoce, ate: T.sinto, zoom: 1, rosto: Z(492, 1108, 1486, 2150)},
  {de: T.sinto, ate: T.eNaoE, zoom: 1.25, rosto: Z(460, 1118, 1520, 2656)},
  {de: T.eNaoE, ate: T.vocePrecisa, zoom: 1, rosto: Z(448, 1052, 1456, 2110)},
  {de: T.vocePrecisa, ate: T.eFoiIsso, zoom: 1, rosto: Z(444, 1024, 1530, 2044), dividida: true},
  {de: T.eFoiIsso, ate: T.umTreinamento, zoom: 1.4, rosto: Z(458, 1116, 1444, 2648)},
  {de: T.umTreinamento, ate: T.processosClaros, zoom: 1, rosto: Z(498, 1054, 1536, 2022), dividida: true},
  {de: T.processosClaros, ate: T.dentroCofre, zoom: 1, rosto: Z(414, 1076, 1478, 1996), dividida: true},
  {de: T.dentroCofre, ate: T.ouSeja, zoom: 1, rosto: Z(474, 1168, 1504, 2114), dividida: true},
  {de: T.ouSeja, ate: T.seVoceBlindar, zoom: 1, rosto: Z(412, 1106, 1394, 2682)},
  {de: T.seVoceBlindar, ate: T.asInscricoes, zoom: 1, rosto: Z(420, 1066, 1478, 2074), dividida: true},
  {de: T.asInscricoes, ate: T.eSoVoce, zoom: 1, rosto: Z(52, 1160, 1338, 2172)},
  {de: T.eSoVoce, ate: DURACAO, zoom: 1.25, rosto: Z(540, 1154, 1456, 2030)},
];

type Imagem = {de: number; ate: number; clipe: string};
const IMAGENS: Imagem[] = [
  {de: T.vocePrecisa, ate: T.eFoiIsso, clipe: 'broll/ferramentas-novas.mp4'},
  {de: T.umTreinamento, ate: T.processosClaros, clipe: 'broll/aula-6285.mp4'},
  {de: T.processosClaros, ate: T.dentroCofre, clipe: 'broll/aula-0833.mp4'},
  {de: T.dentroCofre, ate: T.ouSeja, clipe: 'broll/plataforma-0996.mp4'},
  {de: T.seVoceBlindar, ate: T.asInscricoes, clipe: 'broll/equipe-1834.mp4'},
];

// ---------- Juh ----------

// Área útil do rosto na metade de baixo (identidade 3.2): mira o queixo em y≈1490. Ela se mexe muito
// nesses blocos (gesticula enquanto fala de ferramentas/aula/equipe por vários segundos seguidos), e
// a "janela útil" de 1070–1500 sozinha não comporta o balanço da cabeça inteiro em escala 1 (sem
// ampliar, como manda a marca). Por isso o limite que trava o render é só o que realmente corta o
// rosto — testa saindo da caixa por cima (< EMENDA) ou queixo saindo por baixo (> H) —, e o alvo de
// 1490 é o que decide a posição quando cabe sem cortar nada.
const ALVO_QUEIXO_LOCAL = 1490 - EMENDA; // 530: local à caixa de baixo (caixa começa em EMENDA)

const SPLIT = getSynchronizedSplitState(1, {
  canvasWidth: W,
  canvasHeight: H,
  splitCameraLeft: 0,
  splitCameraTop: EMENDA,
  splitCameraWidth: W,
  splitCameraHeight: H - EMENDA,
  splitCameraRadius: 0,
  splitVideoX: 0,
  splitVideoY: 0, // recalculado por corte em enquadrar()
  splitVideoScale: 1,
  panelGap: 0,
});

const QUEIXO_MAX = 1100;
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.dividida) {
    const alturaCaixa = H - EMENDA;
    let y = ALVO_QUEIXO_LOCAL - c.rosto.y1 * s;
    y = Math.min(alturaCaixa - c.rosto.y1 * s, Math.max(0 - c.rosto.y0 * s, y));
    const testa = y + c.rosto.y0 * s;
    const queixo = y + c.rosto.y1 * s;
    if (testa < -0.5 || queixo > alturaCaixa + 0.5) throw new Error(`Rosto cortado na metade de baixo no corte ${c.de.toFixed(2)}s (testa ${testa.toFixed(0)}, queixo ${queixo.toFixed(0)}).`);
    return {s, x: SPLIT.video.x, y, caixa: SPLIT.camera};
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
    <OffthreadVideo src={arq(i.clipe)} muted style={{width: W, height: EMENDA, objectFit: 'cover'}} />
  </div>
);

// ---------- Tarjas (base logo acima da legenda) ----------

const entrada = (t: number, em: number) => ({
  opacity: interpolate(t, [em, em + 0.12], [0, 1], clamp),
  translate: `0 ${interpolate(t, [em, em + 0.15], [14, 0], clamp)}px`,
});

type Trecho = string | {d: string};

const Linha: React.FC<{partes: Trecho[]; destaque: string}> = ({partes, destaque}) => (
  <>
    {partes.map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} style={{color: destaque}}>{p.d}</span>))}
  </>
);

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

// ---------- Legenda palavra a palavra ----------

const dividida = (t: number) => (t >= T.vocePrecisa && t < T.eFoiIsso) || (t >= T.umTreinamento && t < T.ouSeja) || (t >= T.seVoceBlindar && t < T.asInscricoes);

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

export const Juh1845: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.semProcessos + 3.38}>
      <TarjaDupla em={0} base={BASE_TARJA_CHEIA} branca="Dona de salão" preta={[[{d: 'sem processo'}, ', sem ', {d: 'lucro'}]]} />
    </Cena>
    <Cena de={DURACAO - 5} ate={DURACAO}>
      <TarjaDupla em={DURACAO - 5} base={BASE_TARJA_CHEIA} branca="Inscrições abertas" preta={[[{d: 'clique'}, ' aqui']]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
