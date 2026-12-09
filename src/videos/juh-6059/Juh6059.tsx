import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8). Plano aprovado: projetos/015. Juh 6059/plano.md (Anúncio 03).
// Pendente: o print da aluna (abertura, sobre a Juh) e a tarja dela, quando a pessoa mandar.

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/015. Juh 6059/frames/rosto.json),
// com folga para o cabelo (35% acima) e o queixo (15% abaixo).
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2110}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  clinica: w('clínica', 6.46),
  escovaria: w('escovaria', 7.5),
  bronze: w('bronze', 8.32),
  pra960: w('pra', 9.6),
  a1244: w('a', 12.44),
  ter: w('ter', 13.94),
  contratos: w('contratos', 15.8),
  pra1824: w('pra', 18.24),
  uma2008: w('uma', 20.08),
  uma2134: w('uma', 21.34),
  e2376: w('e', 23.76),
  obviamente: w('obviamente', 26.42),
  no: w('no', 29.22),
  a3204: w('a', 32.04),
  fimDia: 34.78, // fim de "dia" (34,38–34,78): a imagem sai no silêncio antes de "coloca"
  coloca: w('coloca', 35.0),
  e3654: w('e', 36.54),
  voce: w('você', 39.38),
  um: w('um', 40.84),
  que4190: w('que', 41.9),
  so: w('só', 43.42),
  e4474: w('e', 44.74),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.clinica, zoom: 1, rosto: Z(364, 507, 1520, 2004)},
  {de: T.clinica, ate: T.bronze, zoom: 1, rosto: GERAL}, // atrás da sequência A
  {de: T.bronze, ate: T.pra960, zoom: 1, rosto: Z(500, 330, 1704, 1931)},
  {de: T.pra960, ate: T.a1244, zoom: 1.25, rosto: Z(248, 361, 1704, 2110)},
  {de: T.a1244, ate: T.ter, zoom: 1, rosto: Z(408, 691, 1556, 1890)},
  {de: T.ter, ate: T.e2376, zoom: 1, rosto: GERAL}, // atrás da sequência B
  {de: T.e2376, ate: T.obviamente, zoom: 1, rosto: Z(492, 572, 1564, 2017)},
  {de: T.obviamente, ate: T.no, zoom: 1.4, rosto: Z(576, 661, 1720, 1984)},
  {de: T.no, ate: T.a3204, zoom: 1, rosto: Z(432, 626, 1720, 1997)},
  {de: T.a3204, ate: T.fimDia, zoom: 1, rosto: GERAL}, // atrás da sequência C
  {de: T.fimDia, ate: T.e3654, zoom: 1.25, rosto: Z(416, 584, 1492, 1987)},
  {de: T.e3654, ate: T.voce, zoom: 1, rosto: Z(292, 553, 1584, 2046)},
  {de: T.voce, ate: T.um, zoom: 1.25, rosto: Z(584, 638, 1660, 1962)},
  {de: T.um, ate: T.e4474, zoom: 1, rosto: GERAL}, // atrás da sequência D
  {de: T.e4474, ate: DURACAO, zoom: 1, rosto: Z(444, 459, 1556, 1924)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramentas ≥ 1,3×, menos o "ferramentas novas";
// o workshop a 0,95× para caber só a grade de participantes, sem a planilha com dados).
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // A: os tipos de negócio
  {de: T.clinica, ate: T.escovaria, clipe: 'broll/estetica-3776.mp4'},
  {de: T.escovaria, ate: T.bronze, clipe: 'broll/escova-5292.mp4'},
  // B: a estrutura (ferramentas → salão com lucro → equipe)
  {de: T.ter, ate: T.contratos, clipe: 'broll/calculadora.mp4', vel: 1.3},
  {de: T.contratos, ate: T.pra1824, clipe: 'broll/ferramentas.mp4'},
  {de: T.pra1824, ate: T.uma2008, clipe: 'broll/salao-2184.mp4'},
  {de: T.uma2008, ate: T.uma2134, clipe: 'broll/equipe-juh.mp4'},
  {de: T.uma2134, ate: T.e2376, clipe: 'broll/manicure-5854.mp4'},
  // C: ao vivo
  {de: T.a3204, ate: T.fimDia, clipe: 'broll/workshop1.mp4', vel: 0.95},
  // D: salão milionário e equipe
  {de: T.um, ate: T.que4190, clipe: 'broll/salao-c1269.mp4'},
  {de: T.que4190, ate: T.so, clipe: 'broll/equipe-5210.mp4'},
  {de: T.so, ate: T.e4474, clipe: 'broll/equipe-7967.mp4'},
];

// ---------- Juh ----------

// Escala fixa no corte inteiro; o zoom fecha em torno do centro do rosto e nunca deixa borda.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const cy = (c.rosto.y0 + c.rosto.y1) / 2;
  const MARGEM = 20;
  let x = Math.min(0, Math.max(W - MASTER.w * s, cx * COBRE - cx * s));
  let y = Math.min(0, Math.max(H - MASTER.h * s, cy * COBRE - cy * s));
  if (y + c.rosto.y0 * s < MARGEM) y = Math.min(0, MARGEM - c.rosto.y0 * s);
  if (x + c.rosto.x0 * s < MARGEM) x = Math.min(0, MARGEM - c.rosto.x0 * s);
  if (x + c.rosto.x1 * s > W - MARGEM) x = Math.max(W - MASTER.w * s, W - MARGEM - c.rosto.x1 * s);
  const fora = x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W || y + c.rosto.y0 * s < 0;
  if (fora) throw new Error(`Rosto cortado no corte ${c.de.toFixed(2)}s com zoom ${c.zoom}.`);
  if (c.rosto !== GERAL && y + c.rosto.y1 * s > LEGENDA_Y - 60) throw new Error(`Rosto encosta na legenda no corte ${c.de.toFixed(2)}s.`);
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

type Trecho = string | {d: string}; // {d} = palavra-chave em dourado (caixa preta) ou vinho (tarja de meio)

const Linha: React.FC<{partes: Trecho[]; destaque: string}> = ({partes, destaque}) => (
  <>
    {partes.map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} style={{color: destaque}}>{p.d}</span>))}
  </>
);

// Abertura/final: caixa branca (texto preto) + caixa preta com borda vinho (texto branco, destaque dourado),
// com a base logo acima da legenda.
const TarjaDupla: React.FC<{em: number; branca: string; preta: Trecho[][]}> = ({em, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - TARJA_BASE, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 60, lineHeight: 1, padding: '22px 32px 18px', textTransform: 'uppercase', textAlign: 'center'}}>
        {branca}
      </div>
      <div
        style={{
          background: COR.preto,
          color: COR.branco,
          border: `4px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 52,
          lineHeight: 1.12,
          padding: '16px 30px 14px',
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

// Tarja de meio: branca com destaque vinho, base logo acima da legenda.
const TarjaMeio: React.FC<{em: number; linhas: Trecho[][]}> = ({em, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - TARJA_BASE, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
      <div
        style={{
          background: COR.branco,
          color: COR.preto,
          borderLeft: `10px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 48,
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

export const Juh6059: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    {/* Abertura: print e tarja da aluna entram quando a pessoa mandar (plano, aviso 2). */}
    <Cena de={T.no} ate={T.a3204}>
      <TarjaMeio em={T.no} linhas={[['black do salão milionário •'], [{d: '9/11, 10h'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique e garanta" preta={[['seu ingresso ', {d: 'gratuito'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
