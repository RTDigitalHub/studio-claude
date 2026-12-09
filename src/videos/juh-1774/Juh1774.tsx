import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8). Plano aprovado: projetos/026. Juh 1774/plano.md.
//
// Neste vídeo o rosto está muito perto (queixo em y ≈ 1170–1260): as tarjas sobem para cima da cabeça,
// sobre a touca e o vapor (plano.md, decisão 3, aprovada em 06/11/2026). Zoom máximo 1,25.

// Zona do rosto por corte: união das caixas medidas a cada 0,5 s no master (projetos/026. Juh 1774/frames/rosto.json).
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const QUEIXO_MAX = 1320; // no zoom, a base da zona do rosto fica acima da legenda

// ---------- Linha do tempo (plano.md) ----------

const T = {
  vai: w('vai', 8.48),
  so1222: w('só', 12.22),
  nao: w('não', 14.08),
  todas: w('todas', 15.4),
  contratos: w('contratos', 17.04),
  simuladores: w('simuladores', 18.42),
  pra: w('pra', 19.06),
  que2134: w('que', 21.34),
  so2270: w('só', 22.7),
  no2578: w('no', 25.78),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.so1222, zoom: 1, rosto: Z(96, 362, 2127, 2761)},
  {de: T.so1222, ate: T.nao, zoom: 1.25, rosto: Z(235, 529, 1696, 2717)},
  {de: T.nao, ate: T.so2270, zoom: 1, rosto: Z(96, 362, 2127, 2761)}, // atrás da sequência de imagens
  {de: T.so2270, ate: T.no2578, zoom: 1.25, rosto: Z(201, 475, 1678, 2584)},
  {de: T.no2578, ate: DURACAO, zoom: 1, rosto: Z(236, 449, 1755, 2616)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramentas ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number; tela?: boolean}; // tela = documento claro com texto miúdo
const IMAGENS: Imagem[] = [
  {de: T.nao, ate: T.todas, clipe: 'broll/cofre-logo.mp4', vel: 1.3},
  {de: T.todas, ate: T.contratos, clipe: 'broll/ferramentas.mp4', tela: true},
  {de: T.contratos, ate: T.simuladores, clipe: 'broll/manual-disc.mp4', vel: 1.3, tela: true},
  {de: T.simuladores, ate: T.pra, clipe: 'broll/calculadora.mp4', vel: 1.3, tela: true},
  {de: T.pra, ate: T.que2134, clipe: 'broll/salao-amplo.mp4'},
  {de: T.que2134, ate: T.so2270, clipe: 'broll/equipe-5818.mp4'},
];

// ---------- Juh ----------

// Escala fixa no corte inteiro. Em 1,00 o master cobre o quadro exatamente. No zoom, centraliza o rosto
// na horizontal e põe a base da zona do rosto acima da legenda; a touca pode passar da borda de cima.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.zoom === 1) return {s, x: 0, y: 0};
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = Math.min(0, Math.max(H - MASTER.h * s, QUEIXO_MAX - c.rosto.y1 * s));
  if (x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W) throw new Error(`Rosto cortado na lateral no corte ${c.de.toFixed(2)}s.`);
  if (y + c.rosto.y1 * s > LEGENDA_Y - 40) throw new Error(`Rosto encosta na legenda no corte ${c.de.toFixed(2)}s.`);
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

// ---------- Tarjas (todas no topo, sobre a touca) ----------

const TOPO = 200;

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

// Abertura/final: caixa branca (texto preto) + caixa preta com borda vinho (texto branco, destaque dourado).
const TarjaDupla: React.FC<{em: number; branca: string; preta: Trecho[][]}> = ({em, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: TOPO, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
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

// Tarja de meio: branca com destaque vinho.
const TarjaMeio: React.FC<{em: number; linhas: Trecho[][]}> = ({em, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: TOPO, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
      <div
        style={{
          background: COR.branco,
          color: COR.preto,
          borderLeft: `10px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 50,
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

export const Juh1774: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.vai}>
      <TarjaDupla em={0} branca="Juh, vai ter oferta" preta={[['do ', {d: 'cofre'}, ' na ', {d: 'black'}, '?']]} />
    </Cena>
    <Cena de={T.vai} ate={T.so1222}>
      <TarjaMeio em={T.vai} linhas={[['segunda, ', {d: '9/11, 10H'}, ' • ao vivo']]} />
    </Cena>
    <Cena de={T.nao} ate={T.contratos}>
      <TarjaMeio em={T.nao} linhas={[['não só o ', {d: 'cofre'}, ' •'], ['todas as ', {d: 'ferramentas'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique em saiba mais •" preta={[['inscrição ', {d: 'gratuita'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
