import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8). Plano aprovado: projetos/013. Juh 6057/plano.md.
// A tela dividida da sequência C saiu: nesse trecho ela fala de perto e a cabeça (do topo do quadro até
// y ≈ 1900 do master) não cabe na metade de baixo sem a legenda cobrir o cabelo. Ficou em tela inteira.

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/013. Juh 6057/frames/rosto.json),
// com folga para o cabelo (35% acima) e o queixo (15% abaixo).
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2271}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  o620: w('o', 6.2),
  minha: w('minha', 9.02),
  e1146: w('e', 11.46),
  a1262: w('gente', 12.7), // o "a" saiu da legenda (dados.ts); o zoom entra em "gente"
  e1506: w('e', 15.06),
  com: w('com', 18.16),
  uma: w('uma', 22.42),
  que2426: w('que', 24.26),
  isso2666: w('isso', 26.66),
  e2906: w('e', 29.06),
  juh: w('juh', 31.12),
  melhor: w('melhor', 35.08),
  essa: w('essa', 39.38),
  e4146: w('e', 41.46),
  todas: w('todas', 42.46),
  materiais: w('materiais', 44.64),
  e4574: w('e', 45.74),
  obviamente: w('obviamente', 47.24),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.o620, zoom: 1, rosto: Z(194, 0, 1743, 1545)},
  {de: T.o620, ate: T.e1146, zoom: 1, rosto: GERAL}, // atrás da sequência A
  {de: T.e1146, ate: T.a1262, zoom: 1, rosto: Z(327, 0, 1655, 1643)},
  {de: T.a1262, ate: T.e1506, zoom: 1.25, rosto: Z(430, 0, 1700, 1661)},
  {de: T.e1506, ate: T.com, zoom: 1.4, rosto: Z(450, 0, 1850, 1728)},
  {de: T.com, ate: T.isso2666, zoom: 1, rosto: GERAL}, // atrás da sequência B
  {de: T.isso2666, ate: T.e2906, zoom: 1, rosto: Z(439, 128, 1569, 1497)},
  {de: T.e2906, ate: T.juh, zoom: 1.25, rosto: Z(450, 0, 1650, 1563)},
  {de: T.juh, ate: T.essa, zoom: 1, rosto: Z(72, 0, 2160, 2271)},
  {de: T.essa, ate: T.e4146, zoom: 1.25, rosto: Z(270, 175, 1600, 2051)},
  {de: T.e4146, ate: T.obviamente, zoom: 1, rosto: GERAL}, // atrás da sequência C
  {de: T.obviamente, ate: DURACAO, zoom: 1, rosto: Z(0, 1, 1770, 2010)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramentas ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // A: o salão funcionando sem ela
  {de: T.o620, ate: T.minha, clipe: 'broll/equipe-8232.mp4'}, // troca pedida pela pessoa (antes IMG_6893)
  {de: T.minha, ate: T.e1146, clipe: 'broll/equipe-9651.mp4'},
  // B: o que deixa o salão organizado
  {de: T.com, ate: T.uma, clipe: 'broll/calculadora.mp4', vel: 1.3},
  {de: T.uma, ate: T.que2426, clipe: 'broll/equipe-5825.mp4'},
  {de: T.que2426, ate: T.isso2666, clipe: 'broll/equipe-8310.mp4'},
  // C: o que vem na oferta
  {de: T.e4146, ate: T.materiais, clipe: 'broll/ferramentas.mp4'},
  {de: T.materiais, ate: T.e4574, clipe: 'broll/scripts.mp4', vel: 1.3},
  {de: T.e4574, ate: T.obviamente, clipe: 'broll/workshop2.mp4'},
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
    const fechou = i > 0 && /[?!]$/.test(PALAVRAS[i - 1][0]); // pergunta fecha o grupo
    if (!atual || atual.length >= 3 || texto.length > 24 || pausa > 0.3 || fechou) g.push([i]);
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

export const Juh6057: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.minha}>
      <TarjaDupla em={0} branca="Enquanto eu cozinho," preta={[['meu salão está ', {d: 'lotado'}]]} />
    </Cena>
    <Cena de={T.melhor} ate={T.essa}>
      <TarjaMeio em={T.melhor} linhas={[['9/11 • a melhor oferta'], ['de ', {d: 'black friday'}]]} />
    </Cena>
    <Cena de={T.todas} ate={T.obviamente}>
      <TarjaMeio em={T.todas} linhas={[['ferramentas • aceleradores'], [{d: '1 ano comigo'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique em" preta={[[{d: 'saiba mais'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
