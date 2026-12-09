import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas, tela cheia) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de
// efeito sonoro nem música (identidade 8). Plano aprovado: projetos/020. Juh 6064/plano.md (vlog fora da copy,
// todas as tarjas criadas pela fala).

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/020. Juh 6064/frames/rosto.json),
// com folga para o cabelo (35% acima) e o queixo (15% abaixo).
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 2110}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  eu148: w('eu', 1.48),
  mas: w('mas', 3.62),
  no: w('no', 7.82),
  eu1014: w('eu', 10.14),
  um1268: w('um', 12.68),
  com1512: w('com', 15.12),
  e1714: w('e', 17.14),
  e1936: w('e', 19.36),
  um2186: w('um', 21.86),
  seja: w('seja', 23.2),
  voce2590: w('você', 25.9),
  contrato2988: w('contrato', 29.88),
  calculadoras: w('calculadoras', 31.14),
  simuladores: w('simuladores', 33.3),
  contrato3654: w('contrato', 36.54),
  contrato3794: w('contrato', 37.94),
  voce3940: w('você', 39.4),
  tudo: w('tudo', 42.66),
  como: w('como', 47.26),
  e5084: w('e', 50.84),
  pra5458: w('pra', 54.58),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  // 1,25 e não 1,40: com 1,40 a tarja de abertura encostava no queixo (prévia de 06/11/2026; identidade 6).
  {de: 0, ate: T.eu148, zoom: 1.25, rosto: Z(496, 283, 1516, 1805)},
  {de: T.eu148, ate: T.mas, zoom: 1, rosto: Z(560, 372, 1512, 1820)},
  {de: T.mas, ate: T.no, zoom: 1.25, rosto: Z(488, 419, 1508, 1868)},
  {de: T.no, ate: T.eu1014, zoom: 1, rosto: Z(496, 382, 1432, 1822)},
  {de: T.eu1014, ate: T.e1936, zoom: 1, rosto: GERAL}, // atrás da 1ª sequência de imagens
  {de: T.e1936, ate: T.um2186, zoom: 1, rosto: Z(504, 300, 1448, 1827)},
  {de: T.um2186, ate: T.seja, zoom: 1.4, rosto: Z(504, 327, 1432, 1809)},
  {de: T.seja, ate: T.voce2590, zoom: 1, rosto: Z(376, 291, 1600, 1804)},
  {de: T.voce2590, ate: T.contrato2988, zoom: 1.25, rosto: Z(488, 332, 1436, 1800)},
  {de: T.contrato2988, ate: T.tudo, zoom: 1, rosto: GERAL}, // atrás da 2ª sequência de imagens
  {de: T.tudo, ate: T.como, zoom: 1, rosto: Z(428, 304, 1612, 1837)},
  {de: T.como, ate: T.e5084, zoom: 1.25, rosto: Z(332, 361, 1588, 1888)},
  {de: T.e5084, ate: T.pra5458, zoom: 1, rosto: Z(424, 298, 1572, 1777)},
  {de: T.pra5458, ate: DURACAO, zoom: 1.4, rosto: Z(492, 344, 1572, 1763)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramenta ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // O salão dela: estrutura → faturamento → equipe → liberdade
  {de: T.eu1014, ate: T.um1268, clipe: 'broll/salao-c1261.mp4'},
  {de: T.um1268, ate: T.com1512, clipe: 'broll/salao-1785.mp4'},
  {de: T.com1512, ate: T.e1714, clipe: 'broll/equipe-1447.mp4'},
  {de: T.e1714, ate: T.e1936, clipe: 'broll/roma-2949.mp4'},
  // O que você recebe: contratos → calculadoras → simuladores → dia de noiva → profissionais → encontros ao vivo
  {de: T.contrato2988, ate: T.calculadoras, clipe: 'broll/contrato-equipe.mp4', vel: 1.3},
  {de: T.calculadoras, ate: T.simuladores, clipe: 'broll/calculadora.mp4', vel: 1.3},
  {de: T.simuladores, ate: T.contrato3654, clipe: 'broll/ferramentas.mp4'},
  {de: T.contrato3654, ate: T.contrato3794, clipe: 'broll/noiva-7223.mp4'},
  {de: T.contrato3794, ate: T.voce3940, clipe: 'broll/reuniao-9614.mp4'},
  {de: T.voce3940, ate: T.tudo, clipe: 'broll/workshop2.mp4'},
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
const TarjaDupla: React.FC<{em: number; branca: string[]; preta: Trecho[][]}> = ({em, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - TARJA_BASE, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 60, lineHeight: 1.08, padding: '20px 32px 16px', textTransform: 'uppercase', textAlign: 'center'}}>
        {branca.map((l, k) => (
          <div key={k}>{l}</div>
        ))}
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
        // Sombra e contorno reforçados: a legenda passa sobre fundos brancos (formulários, mesa do workshop).
        textShadow: '0 0 3px rgba(0,0,0,.95), 0 0 8px rgba(0,0,0,.85), 0 3px 16px rgba(0,0,0,.8)',
        WebkitTextStroke: '7px rgba(0,0,0,.9)',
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

export const Juh6064: React.FC = () => (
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
    <Cena de={0} ate={T.no}>
      <TarjaDupla em={0} branca={['Prepara seu cartão', 'de crédito']} preta={[['segunda, ', {d: '9/11'}, ', ', {d: '10h'}]]} />
    </Cena>
    <Cena de={T.contrato2988} ate={T.simuladores}>
      <TarjaMeio em={T.contrato2988} linhas={[['contratos • calculadoras •'], ['simuladores']]} />
    </Cena>
    <Cena de={T.voce3940} ate={T.tudo}>
      <TarjaMeio em={T.voce3940} linhas={[[{d: '1 ano'}, ' de encontros'], ['ao vivo']]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca={['Clique em Saiba Mais']} preta={[['inscrição ', {d: 'gratuita'}, ' •'], [{d: '9/11, 10h'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
