import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas, tela cheia) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de
// efeito sonoro nem música (identidade 8). Plano aprovado: projetos/018. Juh 6062/plano.md (vlog fora da copy,
// todas as tarjas criadas pela fala).

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/018. Juh 6062/frames/rosto.json),
// com folga para o cabelo (35% acima) e o queixo (15% abaixo). As caixas falsas de 26,0 e 26,5 s (peito) ficam fora.
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2110}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  porque: w('porque', 5.28),
  ansiedade: w('ansiedade', 8.08),
  como: w('como', 12.04),
  estando: w('estando', 13.9),
  dia: w('dia', 14.72),
  to: w('tô', 18.0),
  mas: w('mas', 20.44),
  extremamente: w('extremamente', 23.6),
  contratos: w('contratos', 28.7),
  simuladores: w('simuladores', 30.14),
  comissionamento: w('comissionamento', 31.62),
  um: w('um', 33.24),
  que3544: w('que', 35.44),
  pra3742: w('pra', 37.42),
  pra4094: w('pra', 40.94),
  e4514: w('e', 45.14),
  e4872: w('é', 48.72),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.porque, zoom: 1, rosto: Z(376, 188, 1580, 1786)},
  {de: T.porque, ate: T.como, zoom: 1.25, rosto: Z(436, 143, 1600, 1798)},
  {de: T.como, ate: T.estando, zoom: 1, rosto: Z(400, 239, 1428, 1834)},
  {de: T.estando, ate: T.to, zoom: 1, rosto: GERAL}, // atrás do workshop
  {de: T.to, ate: T.mas, zoom: 1, rosto: Z(476, 265, 1480, 1741)},
  {de: T.mas, ate: T.extremamente, zoom: 1.25, rosto: Z(400, 204, 1420, 1791)},
  {de: T.extremamente, ate: T.contratos, zoom: 1.4, rosto: Z(400, 256, 1568, 1791)},
  {de: T.contratos, ate: T.pra4094, zoom: 1, rosto: GERAL}, // atrás da sequência de imagens
  {de: T.pra4094, ate: T.e4514, zoom: 1, rosto: Z(328, 126, 1536, 1778)},
  {de: T.e4514, ate: T.e4872, zoom: 1.25, rosto: Z(364, 188, 1484, 1778)},
  {de: T.e4872, ate: DURACAO, zoom: 1, rosto: Z(548, 332, 1492, 1717)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramenta ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // Ao vivo
  {de: T.estando, ate: T.to, clipe: 'broll/workshop2.mp4'},
  // O que você recebe: contratos e ferramentas → salão blindado → equipe → salão cheio
  {de: T.contratos, ate: T.simuladores, clipe: 'broll/manual-cofre.mp4', vel: 1.3},
  {de: T.simuladores, ate: T.um, clipe: 'broll/ferramentas.mp4'},
  {de: T.um, ate: T.que3544, clipe: 'broll/juh-equipe.mp4'},
  {de: T.que3544, ate: T.pra3742, clipe: 'broll/mechas-6056.mp4'},
  {de: T.pra3742, ate: T.pra4094, clipe: 'broll/salao-2023.mp4'},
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

export const Juh6062: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    {/* Todas as tarjas foram CRIADAS pela fala (plano aprovado). */}
    <Cena de={0} ate={T.ansiedade}>
      <TarjaDupla em={0} branca="Nunca foi tão simples" preta={[['negócio da beleza'], [{d: 'lucrativo'}, ' e com ', {d: 'paz'}]]} />
    </Cena>
    <Cena de={T.dia} ate={T.to}>
      <TarjaMeio em={T.dia} linhas={[['segunda, ', {d: '9/11, 10h'}, ' • ao vivo']]} />
    </Cena>
    <Cena de={T.contratos} ate={T.comissionamento}>
      <TarjaMeio em={T.contratos} linhas={[['contratos • ferramentas •'], ['simuladores']]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique no link" preta={[['inscrição ', {d: 'gratuita'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
