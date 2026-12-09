import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas, tela cheia) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de
// efeito sonoro nem música (identidade 8). Plano aprovado: projetos/022. Juh 6066/plano.md (vlog fora da copy,
// todas as tarjas criadas pela fala).

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/022. Juh 6066/frames/rosto.json),
// com folga para o cabelo (55% da altura acima: com 35% o topo do cabelo encostava na borda nos cortes com zoom)
// e o queixo (15% abaixo). No corte de 1,40 ("dezembro") a folga do cabelo é menor para o queixo não descer até a tarja. Caixas falsas (24,0 e 25,5 s) fora.
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2110}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  ele: w('ele', 1.52),
  entao: w('então', 3.32),
  e736: w('e', 7.36),
  no854: w('no', 8.54),
  onde: w('onde', 9.88),
  um1384: w('um', 13.84),
  e1526: w('e', 15.26),
  la1814: w('lá', 18.14),
  mas2020: w('mas', 20.2),
  la2140: w('lá', 21.4),
  e2398: w('é', 23.98),
  basicamente: w('basicamente', 25.08),
  porque2700: w('porque', 27.0),
  e2902: w('e', 29.02),
  e3104: w('e', 31.04),
  todos: w('todos', 31.2),
  obviamente: w('obviamente', 32.94),
  que3442: w('que', 34.42),
  que3598: w('que', 35.98),
  pra3870: w('pra', 38.7),
  por4208: w('por', 42.08),
  e4446: w('e', 44.46),
  voce4596: w('você', 45.96),
  dia4788: w('dia', 47.88),
  entao5076: w('então', 50.76),
  clica: w('clica', 52.06),
  final: DURACAO - 5,
};

// Zoom 1,40 só onde a tarja não encosta no queixo: na abertura (tarja de duas linhas) e no fim (tarja final)
// a escala menor entra no lugar (identidade 6: "diminua o zoom do corte antes de subir a tarja").
type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.ele, zoom: 1, rosto: Z(128, 0, 1468, 1669)},
  {de: T.ele, ate: T.entao, zoom: 1.25, rosto: Z(348, 0, 1560, 1719)},
  {de: T.entao, ate: T.e736, zoom: 1, rosto: Z(540, 42, 1576, 1791)},
  {de: T.e736, ate: T.onde, zoom: 1.25, rosto: Z(468, 72, 1484, 1752)},
  {de: T.onde, ate: T.basicamente, zoom: 1, rosto: GERAL}, // atrás da 1ª sequência de imagens
  {de: T.basicamente, ate: T.porque2700, zoom: 1, rosto: Z(444, 169, 1492, 1685)},
  {de: T.porque2700, ate: T.e2902, zoom: 1.25, rosto: Z(528, 145, 1440, 1577)},
  {de: T.e2902, ate: T.e3104, zoom: 1, rosto: Z(484, 0, 1476, 1742)},
  {de: T.e3104, ate: T.obviamente, zoom: 1.4, rosto: Z(464, 175, 1496, 1841)},
  {de: T.obviamente, ate: T.que3442, zoom: 1, rosto: Z(464, 45, 1544, 1726)},
  {de: T.que3442, ate: T.e4446, zoom: 1, rosto: GERAL}, // atrás da 2ª sequência de imagens
  {de: T.e4446, ate: T.voce4596, zoom: 1.25, rosto: Z(416, 23, 1412, 1725)},
  {de: T.voce4596, ate: T.entao5076, zoom: 1, rosto: Z(444, 0, 1668, 1945)},
  {de: T.entao5076, ate: T.clica, zoom: 1.25, rosto: Z(292, 0, 1636, 1750)},
  {de: T.clica, ate: DURACAO, zoom: 1, rosto: Z(172, 0, 1456, 1871)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramenta ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // O salão dela: ferramentas → salão milionário → funciona sem ela → equipe que bate meta → o estúdio
  {de: T.onde, ate: T.um1384, clipe: 'broll/ferramentas.mp4'},
  {de: T.um1384, ate: T.e1526, clipe: 'broll/salao-c1267.mp4'},
  {de: T.e1526, ate: T.la1814, clipe: 'broll/roma-2949.mp4'},
  {de: T.la1814, ate: T.mas2020, clipe: 'broll/equipe-0819.mp4'},
  {de: T.mas2020, ate: T.la2140, clipe: 'broll/cachos-1218.mp4'},
  {de: T.la2140, ate: T.e2398, clipe: 'broll/recepcao-c1304.mp4'},
  {de: T.e2398, ate: T.basicamente, clipe: 'broll/espelho-c1310.mp4'},
  // O que ela usa: contratos → simuladores → agenda livre → os 10 anos atendendo
  {de: T.que3442, ate: T.que3598, clipe: 'broll/reuniao-9615.mp4'},
  {de: T.que3598, ate: T.pra3870, clipe: 'broll/calculadora.mp4', vel: 1.3},
  {de: T.pra3870, ate: T.por4208, clipe: 'broll/cafe-5538.mp4'},
  {de: T.por4208, ate: T.e4446, clipe: 'broll/maquiando-6255.mp4'},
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

export const Juh6066: React.FC = () => (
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
    <Cena de={0} ate={T.no854}>
      <TarjaDupla em={0} branca="Isso aqui é um anúncio" preta={[['e não vai aparecer'], [{d: 'duas vezes'}]]} />
    </Cena>
    <Cena de={T.todos} ate={T.que3442}>
      <TarjaMeio em={T.todos} linhas={[['todo mês é ', {d: 'dezembro'}]]} />
    </Cena>
    <Cena de={T.dia4788} ate={T.entao5076}>
      <TarjaMeio em={T.dia4788} linhas={[['segunda, ', {d: '9/11, 10h'}, ' • ao vivo']]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique no link" preta={[[{d: '9/11, 10h'}, ' • ao vivo']]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
