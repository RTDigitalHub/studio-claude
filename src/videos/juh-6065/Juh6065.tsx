import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas, tela cheia) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de
// efeito sonoro nem música (identidade 8). Plano aprovado: projetos/021. Juh 6065/plano.md (vlog fora da copy,
// todas as tarjas criadas pela fala).

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/021. Juh 6065/frames/rosto.json),
// com folga para o cabelo (35% acima) e o queixo (15% abaixo). As caixas falsas de 52,0 e 56,0 s (mão/peito) ficam fora.
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2110}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  prepara2: w('prepara', 1.48),
  eu258: w('eu', 2.58),
  mas448: w('mas', 4.48),
  porque710: w('porque', 7.1),
  na898: w('na', 8.98),
  eu994: w('eu', 9.94),
  com1286: w('com', 12.86),
  por: w('por', 17.62),
  um1944: w('um', 19.44),
  que2074: w('que', 20.74),
  e2212: w('e', 22.12),
  com2454: w('com', 24.54),
  e2702: w('e', 27.02),
  e2962: w('e', 29.62),
  no3158: w('no', 31.58),
  dia3196: w('dia', 31.96),
  isso3412: w('isso', 34.12),
  clinica: w('clínica', 36.1),
  escovarias: w('escovarias', 38.84),
  servicos: w('serviços', 39.76),
  estudios: w('estúdios', 40.86),
  porque4184: w('porque', 41.84),
  tem: w('tem', 43.18),
  que4388: w('que', 43.88),
  e4468: w('e', 44.68),
  pra4786: w('pra', 47.86),
  esteja: w('esteja', 49.84),
  porque5216: w('porque', 52.16),
  mas5370: w('mas', 53.7),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.prepara2, zoom: 1, rosto: Z(376, 374, 1344, 1824)},
  {de: T.prepara2, ate: T.eu258, zoom: 1.25, rosto: Z(412, 357, 1364, 1776)},
  {de: T.eu258, ate: T.mas448, zoom: 1, rosto: Z(408, 382, 1364, 1820)},
  {de: T.mas448, ate: T.porque710, zoom: 1.4, rosto: Z(336, 338, 1332, 1793)},
  {de: T.porque710, ate: T.eu994, zoom: 1, rosto: Z(408, 387, 1348, 1911)},
  {de: T.eu994, ate: T.com1286, zoom: 1.25, rosto: Z(340, 263, 1372, 1811)},
  {de: T.com1286, ate: T.por, zoom: 1, rosto: Z(368, 284, 1464, 1751)},
  {de: T.por, ate: T.um1944, zoom: 1.25, rosto: Z(408, 301, 1396, 1684)},
  {de: T.um1944, ate: T.e2702, zoom: 1, rosto: GERAL}, // atrás da 1ª sequência de imagens
  {de: T.e2702, ate: T.e2962, zoom: 1, rosto: Z(360, 290, 1352, 1768)},
  {de: T.e2962, ate: T.no3158, zoom: 1.4, rosto: Z(320, 271, 1448, 1712)},
  {de: T.no3158, ate: T.isso3412, zoom: 1, rosto: Z(424, 298, 1376, 1834)},
  {de: T.isso3412, ate: T.clinica, zoom: 1.25, rosto: Z(416, 308, 1376, 1799)},
  {de: T.clinica, ate: T.pra4786, zoom: 1, rosto: GERAL}, // atrás da 2ª sequência de imagens
  {de: T.pra4786, ate: T.esteja, zoom: 1, rosto: Z(380, 333, 1396, 1748)},
  {de: T.esteja, ate: T.porque5216, zoom: 1.25, rosto: Z(380, 314, 1484, 1738)},
  {de: T.porque5216, ate: T.mas5370, zoom: 1.4, rosto: Z(416, 266, 1476, 1751)},
  {de: T.mas5370, ate: DURACAO, zoom: 1, rosto: Z(400, 269, 1456, 1798)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramenta ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // Prova: salão lucrativo → sem a minha presença → equipe comprometida → ferramentas
  {de: T.um1944, ate: T.que2074, clipe: 'broll/salao-c1261.mp4'},
  {de: T.que2074, ate: T.e2212, clipe: 'broll/liberdade-2040.mp4'},
  {de: T.e2212, ate: T.com2454, clipe: 'broll/ondas-7709.mp4'},
  {de: T.com2454, ate: T.e2702, clipe: 'broll/ferramentas.mp4'},
  // Negócios da beleza → equipe que bate meta → salão que funciona sem você
  {de: T.clinica, ate: T.escovarias, clipe: 'broll/estetica-3776.mp4'},
  {de: T.escovarias, ate: T.servicos, clipe: 'broll/escova-5822.mp4'},
  {de: T.servicos, ate: T.estudios, clipe: 'broll/manicure-8113.mp4'},
  {de: T.estudios, ate: T.tem, clipe: 'broll/estudio-c1308.mp4'},
  {de: T.tem, ate: T.e4468, clipe: 'broll/mechas-9726.mp4'},
  {de: T.e4468, ate: T.pra4786, clipe: 'broll/salao-5816.mp4'},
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

export const Juh6065: React.FC = () => (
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
    <Cena de={0} ate={T.na898}>
      <TarjaDupla em={0} branca="Prepara o cartão e o Pix" preta={[['pra quem trabalha na'], [{d: 'área da beleza'}]]} />
    </Cena>
    <Cena de={T.dia3196} ate={T.isso3412}>
      <TarjaMeio em={T.dia3196} linhas={[['segunda, ', {d: '9/11, 10h'}, ' • ao vivo']]} />
    </Cena>
    <Cena de={T.porque4184} ate={T.que4388}>
      <TarjaMeio em={T.porque4184} linhas={[['o método é ', {d: 'o mesmo'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique em Saiba Mais" preta={[[{d: '9/11, 10h'}, ' • ao vivo']]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
