import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas, tela cheia; manuais do Cofre dentro de um celular) → tarjas → legenda palavra a palavra.
// Só a voz tratada (−14 LUFS): nada de efeito sonoro nem música (identidade 8).
// Plano aprovado: projetos/023. Juh 6067/plano.md (vlog fora da copy).

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/023. Juh 6067/frames/rosto.json),
// união das caixas do corte com folga para o cabelo (35% acima) e o queixo (15% abaixo).
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2110}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  eu: w('eu', 4.08),
  hoje: w('hoje', 8.08),
  barbearia: w('barbearia', 10.66),
  clinica: w('clínica', 11.38),
  escovaria: w('escovaria', 12.3),
  esmalteria: w('esmalteria', 13.0),
  se: w('se', 13.84),
  saiba: w('saiba', 15.68),
  com1888: w('com', 18.88),
  com2440: w('com', 24.4),
  e2704: w('e', 27.04),
  quanto: w('quanto', 27.72),
  como: w('como', 30.58),
  um3326: w('um', 33.26),
  e3496: w('e', 34.96),
  e3672: w('e', 36.72),
  mesmo: w('mesmo', 39.02),
  ferramentas: w('ferramentas', 41.78),
  aceleradores: w('aceleradores', 43.34),
  combinados: w('combinados', 44.28),
  manual: w('manual', 45.28),
  um4786: w('um', 47.86),
  e5138: w('e', 51.38),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.eu, zoom: 1, rosto: Z(388, 120, 1560, 1874)},
  {de: T.eu, ate: T.hoje, zoom: 1.25, rosto: Z(448, 183, 1640, 1812)},
  {de: T.hoje, ate: T.se, zoom: 1, rosto: GERAL}, // atrás da lista de negócios
  {de: T.se, ate: T.saiba, zoom: 1, rosto: Z(512, 236, 1576, 1736)},
  {de: T.saiba, ate: T.com1888, zoom: 1.4, rosto: Z(512, 171, 1564, 1745)},
  {de: T.com1888, ate: T.com2440, zoom: 1, rosto: Z(488, 182, 1712, 1803)},
  {de: T.com2440, ate: T.e2704, zoom: 1.25, rosto: Z(488, 193, 1664, 1730)},
  {de: T.e2704, ate: T.como, zoom: 1, rosto: Z(376, 205, 1660, 1870)},
  {de: T.como, ate: T.um3326, zoom: 1.25, rosto: Z(516, 206, 1548, 1796)},
  {de: T.um3326, ate: T.e3672, zoom: 1, rosto: GERAL}, // atrás do salão e da equipe
  {de: T.e3672, ate: T.mesmo, zoom: 1.4, rosto: Z(428, 27, 1636, 1860)},
  {de: T.mesmo, ate: T.ferramentas, zoom: 1, rosto: Z(448, 59, 1572, 1774)},
  {de: T.ferramentas, ate: T.um4786, zoom: 1, rosto: GERAL}, // atrás das ferramentas
  {de: T.um4786, ate: T.e5138, zoom: 1.25, rosto: Z(584, 213, 1600, 1733)},
  {de: T.e5138, ate: DURACAO, zoom: 1, rosto: Z(456, 137, 1704, 1824)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramenta ≥ 1,3×, menos o "ferramentas novas");
// `celular` = gravação de tela, mostrada dentro de um aparelho (tela clara: a legenda ganha fundo escuro).
type Imagem = {de: number; ate: number; clipe: string; vel?: number; celular?: boolean};
const IMAGENS: Imagem[] = [
  // Os negócios da beleza: o salão dela, depois uma imagem por palavra da lista
  {de: T.hoje, ate: T.barbearia, clipe: 'broll/salao-c1308.mp4'},
  {de: T.barbearia, ate: T.clinica, clipe: 'broll/corte-7775.mp4'},
  {de: T.clinica, ate: T.escovaria, clipe: 'broll/estetica-3776.mp4'},
  {de: T.escovaria, ate: T.esmalteria, clipe: 'broll/escova-9651.mp4'},
  {de: T.esmalteria, ate: T.se, clipe: 'broll/manicure-8113.mp4'},
  // O salão que funciona sem ela e a equipe
  {de: T.um3326, ate: T.e3496, clipe: 'broll/salao-cheio-5816.mp4'},
  {de: T.e3496, ate: T.e3672, clipe: 'broll/equipe-5821.mp4'},
  // Ferramentas
  {de: T.ferramentas, ate: T.aceleradores, clipe: 'broll/ferramentas.mp4'},
  {de: T.aceleradores, ate: T.manual, clipe: 'broll/manual-cofre.mp4', vel: 1.3, celular: true},
  {de: T.manual, ate: T.um4786, clipe: 'broll/manual-convivencia.mp4', vel: 1.3, celular: true},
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

// Tela cheia; gravação de tela do celular entra dentro de um aparelho centrado, sobre fundo escuro chapado.
const CEL_W = 700;
const CEL_H = Math.round((CEL_W * 2338) / 1080);
const Imagem: React.FC<{i: Imagem}> = ({i}) => (
  <AbsoluteFill style={{background: i.celular ? 'radial-gradient(circle at 50% 40%, #3a0e0e 0%, #120606 70%)' : '#000'}}>
    {i.celular ? (
      <div
        style={{
          position: 'absolute',
          left: (W - CEL_W) / 2 - 18,
          top: 60,
          width: CEL_W,
          height: CEL_H,
          border: '18px solid #141414',
          borderRadius: 86,
          overflow: 'hidden',
          boxShadow: '0 0 0 3px #3b3b3b, 0 30px 70px rgba(0,0,0,.6)',
          background: '#fff',
        }}
      >
        <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
    ) : (
      <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: W, height: H, objectFit: 'cover'}} />
    )}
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
  const tela = IMAGENS.some((i) => i.celular && t >= i.de && t < i.ate);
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

export const Juh6067: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    {/* Abertura pedida pela pessoa; meio e final CRIADAS pela fala (plano aprovado). */}
    <Cena de={0} ate={T.hoje}>
      <TarjaDupla em={0} branca="Dona de salão," preta={[['preste ', {d: 'atenção'}]]} />
    </Cena>
    <Cena de={T.quanto} ate={T.como}>
      <TarjaMeio em={T.quanto} linhas={[['quanto mais oferta,'], [{d: 'menos lucro'}]]} />
    </Cena>
    <Cena de={T.ferramentas} ate={T.combinados}>
      <TarjaMeio em={T.ferramentas} linhas={[['ferramentas • contratos •'], ['aceleradores']]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique no link" preta={[['dia ', {d: '9/11'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
