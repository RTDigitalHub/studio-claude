import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância do master; escala fixa por corte seco) → imagens do banco (mudas)
// → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): sem efeito sonoro e sem música.

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = 960; // tela dividida 50/50: imagem 0–960, Juh 960–1920

// ---------- Linha do tempo (plano.md) ----------

const T = {
  oferta: w('oferta', 3.2),
  manual: w('manual', 6.64),
  contratos: w('contratos', 18.06),
  simuladores: w('simuladores', 21.44),
  mais: w('mais', 28.18),
  vinte: w('20', 28.54),
  ouSeja: w('ou', 32.9),
  pra: w('pra', 36.16),
  dia: w('dia', 38.78),
  revelar: w('revelar', 41.68),
  praFim: w('pra', 44.62),
  so: w('só', 48.92),
  final: DURACAO - 5,
};

// Zona do rosto por corte: união das caixas (a cada 0,5 s) de frames/rosto_caixas.json.
type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const CHEIA: Corte[] = [
  {de: 0, ate: T.oferta, zoom: 1, rosto: {x0: 260, y0: 152, x1: 1512, y1: 1228}},
  {de: T.oferta, ate: T.manual, zoom: 1.25, rosto: {x0: 340, y0: 168, x1: 1432, y1: 1252}},
  {de: T.ouSeja, ate: T.pra, zoom: 1.25, rosto: {x0: 540, y0: 400, x1: 1584, y1: 1320}},
  {de: T.pra, ate: T.dia, zoom: 1, rosto: {x0: 660, y0: 140, x1: 1612, y1: 1264}},
  {de: T.dia, ate: T.revelar, zoom: 1.4, rosto: {x0: 624, y0: 192, x1: 1644, y1: 1160}},
  {de: T.praFim, ate: T.so, zoom: 1, rosto: {x0: 456, y0: 140, x1: 1568, y1: 1244}},
  {de: T.so, ate: DURACAO, zoom: 1.25, rosto: {x0: 672, y0: 140, x1: 1568, y1: 1124}},
];
const DIVIDIDA = {de: T.manual, ate: T.ouSeja};

type Imagem = {de: number; ate: number; clipe: string; vel?: number; pos?: string};
const TOPO: Imagem[] = [
  {de: T.manual, ate: T.contratos, clipe: 'broll/manual.mp4', vel: 1.3, pos: '50% 22%'},
  {de: T.contratos, ate: T.simuladores, clipe: 'broll/reuniao-7892.mp4', pos: '50% 30%'},
  {de: T.simuladores, ate: T.mais, clipe: 'broll/calculadora.mp4', vel: 1.3, pos: '50% 35%'},
  {de: T.mais, ate: T.ouSeja, clipe: 'broll/ferramentas.mp4', pos: '50% 50%'},
];
const WORKSHOP: Imagem = {de: T.revelar, ate: T.praFim, clipe: 'broll/workshop2.mp4'};

// ---------- Juh ----------

// Tela cheia: escala fixa no corte inteiro, ancorada no topo (o rosto já encosta no alto do quadro)
// e centrada no rosto na horizontal. Erro cedo se o rosto sair do quadro.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = 0;
  if (x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W || c.rosto.y1 * s > 1000) {
    throw new Error(`Rosto fora do quadro no corte ${c.de.toFixed(2)}s com zoom ${c.zoom}.`);
  }
  return {s, x, y};
};

const Master: React.FC<{s: number; x: number; y: number}> = ({s, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y, width: MASTER.w * s, height: MASTER.h * s}}>
    <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
  </div>
);

const emDividida = (t: number) => t >= DIVIDIDA.de && t < DIVIDIDA.ate;

const Juh: React.FC = () => {
  const t = useT();
  if (emDividida(t)) {
    // Embaixo, largura inteira do master (escala 0,5), topo do master na emenda: cabeça e boca inteiras.
    return (
      <div style={{position: 'absolute', left: 0, top: EMENDA, width: W, height: H - EMENDA, overflow: 'hidden'}}>
        <Master s={COBRE} x={0} y={0} />
      </div>
    );
  }
  const c = CHEIA.find((k) => t >= k.de && t < k.ate) ?? CHEIA[CHEIA.length - 1];
  return <Master {...enquadrar(c)} />;
};

const Clipe: React.FC<{i: Imagem; altura: number}> = ({i, altura}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: altura, overflow: 'hidden', background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: W, height: altura, objectFit: 'cover', objectPosition: i.pos ?? '50% 50%'}} />
  </div>
);

// ---------- Tarjas ----------

const entrada = (t: number, em: number) => ({
  opacity: interpolate(t, [em, em + 0.12], [0, 1], clamp),
  translate: `0 ${interpolate(t, [em, em + 0.15], [14, 0], clamp)}px`,
});

type Trecho = string | {d: string}; // {d} = destaque (dourado na caixa preta, vinho na tarja de meio)

const Linha: React.FC<{partes: Trecho[]; destaque: string}> = ({partes, destaque}) => (
  <>
    {partes.map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} style={{color: destaque}}>{p.d}</span>))}
  </>
);

// Abertura e final: caixa branca + caixa preta com borda vinho. Base ≈ 30 px acima da legenda (identidade 6, decisão de 06/11/2026).
const TARJA_BASE = 1300;
const TarjaDupla: React.FC<{em: number; base: number; branca: string; preta: Trecho[][]}> = ({em, base, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 62, lineHeight: 1, padding: '22px 34px 18px', textTransform: 'uppercase'}}>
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

// Etiqueta (tarja de meio): branca com destaque vinho, ≈1,9 s. Na tela dividida, na base da metade de cima.
const Etiqueta: React.FC<{em: number; topo: number; linhas: Trecho[][]}> = ({em, topo, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: topo, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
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
          boxShadow: '0 6px 18px rgba(0,0,0,.3)',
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

const ETIQUETA_TOPO = 840; // termina ≈ 920, acima da emenda (960)
const DUR_ETIQUETA = 1.9;

// ---------- Legenda palavra a palavra ----------

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s abre grupo novo.
const GRUPOS: number[][] = (() => {
  const g: number[][] = [];
  PALAVRAS.forEach(([p, s], i) => {
    const atual = g[g.length - 1];
    const texto = atual ? [...atual.map((k) => PALAVRAS[k][0]), p].join(' ') : '';
    const pausa = i > 0 ? s - PALAVRAS[i - 1][2] : 0;
    // a tela muda de layout: o grupo não atravessa a troca
    const troca = atual && emDividida(PALAVRAS[atual[0]][1]) !== emDividida(s);
    if (!atual || atual.length >= 3 || texto.length > 24 || pausa > 0.3 || troca) g.push([i]);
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
  // tela cheia: centro em y 1365; tela dividida: topo da metade da Juh (≈ 1000–1060)
  const centro = emDividida(t) ? 1030 : 1365;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: centro - 35,
        height: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 13,
        fontFamily: SFPRO,
        fontWeight: 700,
        fontSize: 49,
        color: COR.branco,
        textShadow: '0 2px 10px rgba(0,0,0,.55), 0 0 3px rgba(0,0,0,.35)',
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

export const Juh6052: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Juh />
    {TOPO.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Clipe i={i} altura={EMENDA} />
      </Cena>
    ))}
    <Cena de={WORKSHOP.de} ate={WORKSHOP.ate}>
      <Clipe i={WORKSHOP} altura={H} />
    </Cena>

    {/* abertura (copy): "9/11: TUDO NUMA CONDIÇÃO SÓ" */}
    <Cena de={0} ate={T.manual}>
      <TarjaDupla em={0} base={TARJA_BASE} branca="9/11:" preta={[['Tudo numa ', {d: 'condição só'}]]} />
    </Cena>
    {/* etiquetas (copy) + "+20 FERRAMENTAS" (criada, aprovada) */}
    <Cena de={T.manual} ate={T.manual + DUR_ETIQUETA}>
      <Etiqueta em={T.manual} topo={ETIQUETA_TOPO} linhas={[[{d: 'Manual'}, ' de boa convivência']]} />
    </Cena>
    <Cena de={T.contratos} ate={T.contratos + DUR_ETIQUETA}>
      <Etiqueta em={T.contratos} topo={ETIQUETA_TOPO} linhas={[['Contrato ', {d: 'Lei Salão Parceiro'}]]} />
    </Cena>
    <Cena de={T.simuladores} ate={T.simuladores + DUR_ETIQUETA}>
      <Etiqueta em={T.simuladores} topo={ETIQUETA_TOPO} linhas={[[{d: 'Beleza em Números'}]]} />
    </Cena>
    <Cena de={T.vinte} ate={T.vinte + DUR_ETIQUETA}>
      <Etiqueta em={T.vinte} topo={ETIQUETA_TOPO} linhas={[[{d: '+20'}, ' ferramentas']]} />
    </Cena>
    {/* final (copy), últimos 5 s: "CLIQUE EM SAIBA MAIS E VEJA A CONDIÇÃO • 9/11, 10H" */}
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} base={TARJA_BASE} branca="Clique em saiba mais" preta={[['e veja a condição'], ['• ', {d: '9/11, 10H'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
