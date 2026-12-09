import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8). Plano aprovado: projetos/029. Juh 1781/plano.md.
//
// A Juh está deitada no lavatório, filmando de cima: o rosto fica no terço de cima (queixo em y ≈ 1000
// no quadro 1080×1920). Tarjas na posição padrão, base em y 1300 logo acima da legenda (identidade 6).

// Zona do rosto por corte: união das caixas medidas a cada 0,5 s no master (projetos/029. Juh 1781/frames/rosto.json),
// com folga de 55% da altura do rosto acima (cabelo) e ≈ 5% abaixo (queixo).
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  um: w('um', 6.86),
  milhoes: w('com', 8.92), // headline sai no fim de "milhões" (8,72 s); a palavra seguinte começa em 8,92
  pra: w('pra', 10.32),
  contratos: w('contratos', 12.18),
  manuais: w('manuais', 13.66),
  um1548: w('um', 15.48),
  tenho: w('tenho', 16.62),
  e1856: w('e', 18.56),
  simplesmente: w('simplesmente', 21.08),
  tudo: w('tudo', 23.34),
  final: DURACAO - 5,
};

// `queixo`: y máximo da base da zona do rosto no quadro (abaixo dele ficam tarja e legenda).
type Corte = {de: number; ate: number; zoom: number; rosto?: ZonaRosto; queixo?: number};
const JUH: Corte[] = [
  {de: 0, ate: T.um, zoom: 1},
  {de: T.um, ate: T.pra, zoom: 1.25, rosto: Z(576, 890, 1284, 2030), queixo: 1110}, // headline ainda na tela até 8,72 s
  {de: T.pra, ate: T.tudo, zoom: 1}, // atrás da sequência de imagens
  {de: T.tudo, ate: T.final, zoom: 1.4, rosto: Z(440, 827, 1620, 2220), queixo: 1280}, // impacto: o pedido de ação, sem tarja
  {de: T.final, ate: DURACAO, zoom: 1},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramentas ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number; tela?: boolean}; // tela = documento claro com texto miúdo
const IMAGENS: Imagem[] = [
  {de: T.pra, ate: T.contratos, clipe: 'broll/ferramentas.mp4'},
  {de: T.contratos, ate: T.manuais, clipe: 'broll/implementacao.mp4', vel: 1.3, tela: true},
  {de: T.manuais, ate: T.um1548, clipe: 'broll/boa-convivencia.mp4', vel: 1.3, tela: true},
  {de: T.um1548, ate: T.tenho, clipe: 'broll/calculadora.mp4', vel: 1.3, tela: true},
  {de: T.tenho, ate: T.e1856, clipe: 'broll/equipe-6893.mp4'},
  {de: T.e1856, ate: T.simplesmente, clipe: 'broll/salao-1216.mp4'},
  {de: T.simplesmente, ate: T.tudo, clipe: 'broll/equipe-8516.mp4'},
];

// ---------- Juh ----------

// Escala fixa no corte inteiro. Em 1,00 o master cobre o quadro exatamente. No zoom, centraliza o rosto
// na horizontal e põe a base da zona do rosto no limite `queixo`; o cabelo nunca passa da borda de cima.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.zoom === 1 || !c.rosto) return {s, x: 0, y: 0};
  const r = c.rosto;
  const cx = (r.x0 + r.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = Math.min(0, Math.max(H - MASTER.h * s, (c.queixo ?? LEGENDA_Y - 60) - r.y1 * s));
  if (x + r.x0 * s < 0 || x + r.x1 * s > W) throw new Error(`Rosto cortado na lateral no corte ${c.de.toFixed(2)}s.`);
  if (y + r.y0 * s < 0) throw new Error(`Cabelo cortado no topo no corte ${c.de.toFixed(2)}s.`);
  if (y + r.y1 * s > LEGENDA_Y - 60) throw new Error(`Rosto encosta na legenda no corte ${c.de.toFixed(2)}s.`);
  return {s, x, y};
};

const Camera: React.FC = () => {
  const t = useT();
  const c = JUH.find((k) => t >= k.de && t < k.ate) ?? JUH[JUH.length - 1];
  const q = enquadrar(c);
  return (
    <div style={{position: 'absolute', left: q.x, top: q.y, width: MASTER.w * q.s, height: MASTER.h * q.s}}>
      <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
    </div>
  );
};

const Imagem: React.FC<{i: Imagem}> = ({i}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: W, height: H, objectFit: 'cover'}} />
  </AbsoluteFill>
);

// ---------- Tarjas ----------

const entrada = (t: number, em: number) => ({
  opacity: interpolate(t, [em, em + 0.12], [0, 1], clamp),
  translate: `0 ${interpolate(t, [em, em + 0.15], [14, 0], clamp)}px`,
});

type Trecho = string | {d: string}; // {d} = palavra-chave em dourado

const Linha: React.FC<{partes: Trecho[]}> = ({partes}) => (
  <>
    {partes.map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} style={{color: COR.dourado}}>{p.d}</span>))}
  </>
);

// Headline/CTA: caixa branca (texto preto) + caixa preta com borda vinho (texto branco, destaque dourado),
// com a base logo acima da legenda.
const TarjaDupla: React.FC<{em: number; branca: string; tamBranca?: number; preta: Trecho[]}> = ({em, branca, tamBranca = 52, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 50, right: 50, bottom: H - TARJA_BASE, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: tamBranca, lineHeight: 1, padding: '18px 28px 14px', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
        {branca}
      </div>
      <div
        style={{
          background: COR.preto,
          color: COR.branco,
          border: `4px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.1,
          padding: '12px 30px 10px',
          textAlign: 'center',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        <Linha partes={preta} />
      </div>
    </div>
  );
};

// ---------- Legenda palavra a palavra ----------

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s abre grupo novo. Sem pontuação final (dados.ts).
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
  // sobre documento claro, faixa escura translúcida atrás da legenda
  const tela = IMAGENS.some((i) => i.tela && t >= i.de && t < i.ate);
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: LEGENDA_Y - 35,
        height: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: SFPRO,
        fontWeight: 700,
        fontSize: 49,
        color: COR.branco,
        textShadow: '0 2px 12px rgba(0,0,0,.7), 0 0 4px rgba(0,0,0,.6)',
        WebkitTextStroke: '5px rgba(0,0,0,.85)',
        paintOrder: 'stroke fill',
      }}
    >
      <div style={{display: 'flex', gap: 13, padding: tela ? '6px 22px 8px' : 0, borderRadius: 14, background: tela ? 'rgba(0,0,0,.55)' : 'transparent'}}>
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
    </div>
  );
};

export const Juh1781: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    {/* Tarjas criadas (vlog fora da copy), escolhidas pela pessoa em 06/11/2026 */}
    <Cena de={0} ate={T.milhoes}>
      <TarjaDupla em={0} branca="Dona de salão, isso é pra você:" tamBranca={46} preta={[{d: '9/11, ao vivo'}]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique em saiba mais •" preta={[{d: '9/11, ao vivo'}]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
