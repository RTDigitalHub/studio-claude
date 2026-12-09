import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8).

// Zona do rosto por plano, medida a cada 0,5 s no master (projetos/009. Juh 6053/frames/rosto.json).
const PLANO_A: ZonaRosto = {x0: 508, y0: 280, x1: 1592, y1: 1376}; // 0–7 s, perto da câmera
const PLANO_B: ZonaRosto = {x0: 300, y0: 232, x1: 1540, y1: 1404}; // 7–45 s, servindo a comida
const PLANO_C: ZonaRosto = {x0: 352, y0: 60, x1: 1792, y1: 1348}; // 45–52 s, perto de novo
const uniao = (...z: ZonaRosto[]): ZonaRosto => ({
  x0: Math.min(...z.map((r) => r.x0)),
  y0: Math.min(...z.map((r) => r.y0)),
  x1: Math.max(...z.map((r) => r.x1)),
  y1: Math.max(...z.map((r) => r.y1)),
});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
// Tarjas: base ≈ 30 px acima do topo da legenda (identidade 6, decisão de 06/11/2026). Tarja nova empilha acima da que já está.
const TARJA_BASE = 1300;
const ALTURA_ABERTURA = 210; // caixa branca 110 + vão 4 + caixa preta de 1 linha 96
const VAO = 20;

// ---------- Linha do tempo (plano.md) ----------

const T = {
  aoVivo: w('ao', 9.08),
  minha: w('minha', 11.62) - 0.34, // "a minha oferta": a troca de imagem fica no "a"
  que1332: w('que', 13.32),
  tudo: w('tudo', 15.96),
  pagando: w('pagando', 20.0),
  tendo: w('tendo', 22.46),
  queGosta: w('que', 24.18),
  profissionais: w('profissionais', 25.82),
  um: w('um', 28.54),
  voce: w('você', 31.58),
  a3552: w('a', 35.52) - 0.22, // "acesso a todo o meu método": as imagens entram no "a" (35,30)
  ferramentas: w('ferramentas', 36.44),
  treinamento: w('treinamento', 39.0),
  manual: w('manual', 40.26),
  pra4144: w('pra', 41.44),
  a4402: w('a', 44.02),
  no4796: w('no', 47.96),
  segundaDe: w('9', 3.34),
  segundaAte: w('é', 6.64),
  abertAte: w('estiver', 8.7),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.aoVivo, zoom: 1, rosto: uniao(PLANO_A, PLANO_B)},
  {de: T.que1332, ate: T.tudo, zoom: 1, rosto: PLANO_B},
  {de: T.tudo, ate: T.pagando, zoom: 1.25, rosto: PLANO_B},
  {de: T.um, ate: T.voce, zoom: 1, rosto: PLANO_B},
  {de: T.voce, ate: T.a3552, zoom: 1.4, rosto: PLANO_B},
  {de: T.pra4144, ate: T.a4402, zoom: 1.25, rosto: PLANO_B},
  {de: T.a4402, ate: T.no4796, zoom: 1, rosto: uniao(PLANO_B, PLANO_C)},
  {de: T.no4796, ate: DURACAO, zoom: 1.25, rosto: PLANO_C},
];

type Imagem = {de: number; ate: number; clipe: string; vel?: number; pos?: string};
const IMAGENS: Imagem[] = [
  {de: T.aoVivo, ate: T.minha, clipe: 'broll/workshop2.mp4'},
  {de: T.minha, ate: T.que1332, clipe: 'broll/workshop1.mp4'},
  {de: T.pagando, ate: T.tendo, clipe: 'broll/calculadora.mp4', vel: 1.3, pos: '50% 100%'}, // sobe a tela: o valor sai de trás da legenda,
  {de: T.tendo, ate: T.queGosta, clipe: 'broll/equipe-atendendo.mp4'},
  {de: T.queGosta, ate: T.profissionais, clipe: 'broll/equipe-0591.mp4'},
  {de: T.profissionais, ate: T.um, clipe: 'broll/equipe-5289.mp4'},
  {de: T.a3552, ate: T.ferramentas, clipe: 'broll/aula-0833.mp4'},
  {de: T.ferramentas, ate: T.treinamento, clipe: 'broll/ferramentas.mp4'},
  {de: T.treinamento, ate: T.manual, clipe: 'broll/aula-1155.mp4'},
  {de: T.manual, ate: T.pra4144, clipe: 'broll/manual.mp4', vel: 1.3},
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
  // se o zoom em torno do centro empurra a testa (ou um lado) para fora, desloca o enquadramento até caber
  if (y + c.rosto.y0 * s < MARGEM) y = Math.min(0, MARGEM - c.rosto.y0 * s);
  if (x + c.rosto.x0 * s < MARGEM) x = Math.min(0, MARGEM - c.rosto.x0 * s);
  if (x + c.rosto.x1 * s > W - MARGEM) x = Math.max(W - MASTER.w * s, W - MARGEM - c.rosto.x1 * s);
  const fora = x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W || y + c.rosto.y0 * s < 0;
  if (fora) throw new Error(`Rosto cortado no corte ${c.de.toFixed(2)}s com zoom ${c.zoom}.`);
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
    <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: W, height: H, objectFit: 'cover', objectPosition: i.pos ?? '50% 50%'}} />
  </AbsoluteFill>
);

// ---------- Tarjas ----------

// Entrada curta e sem som; nada de animação de escala na Juh.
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
// Posição pela base: logo acima da legenda.
const TarjaDupla: React.FC<{em: number; base: number; branca: string; preta: Trecho[][]}> = ({em, base, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 66, lineHeight: 1, padding: '24px 34px 20px', textTransform: 'uppercase'}}>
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

// Tarja de meio: branca com destaque vinho, posicionada pela base.
const TarjaMeio: React.FC<{em: number; base: number; linhas: Trecho[][]}> = ({em, base, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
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

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s abre grupo novo. Sem pontuação (dados.ts).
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
        // sombra suave, mas escura o bastante para ler sobre imagem clara (calculadora, Manual, salão branco)
        textShadow: '0 2px 6px rgba(0,0,0,.9), 0 0 16px rgba(0,0,0,.75), 0 0 32px rgba(0,0,0,.45)',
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

export const Juh6053: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.abertAte}>
      <TarjaDupla em={0} base={TARJA_BASE} branca="Chefe," preta={[['pega o ', {d: 'celular'}, ' agora']]} />
    </Cena>
    <Cena de={T.segundaDe} ate={T.segundaAte}>
      <TarjaMeio em={T.segundaDe} base={TARJA_BASE - ALTURA_ABERTURA - VAO} linhas={[['segunda, ', {d: '9/11, 10H'}]]} />
    </Cena>
    <Cena de={T.a3552} ate={T.treinamento}>
      <TarjaMeio em={T.a3552} base={TARJA_BASE} linhas={[['método + ferramentas'], ['+ ', {d: 'aceleradores'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} base={TARJA_BASE} branca="Clique em" preta={[[{d: 'saiba mais'}, ' e garanta'], ['sua vaga gratuita']]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
