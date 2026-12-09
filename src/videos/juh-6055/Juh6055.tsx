import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância do master; escala fixa por corte seco) → imagens do banco (mudas)
// → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): sem efeito sonoro e sem música.

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = 960; // tela dividida 50/50: imagem 0–960, Juh 960–1920
const LEGENDA_TOPO = 1330; // a legenda de tela cheia ocupa ≈ 1330–1400

// ---------- Linha do tempo (plano.md) ----------

const T = {
  equipe: w('com', 7.78),
  paga: w('com', 9.64),
  calc: w('mas', 12.16),
  calculadora: w('calculadora', 12.72),
  contrato: w('eu', 19.36),
  contratoPalavra: w('contrato', 20.22),
  risco: w('pra', 22.44),
  manual: w('vou', 25.42),
  manuais: w('manuais', 26.36),
  mais20: w('mais', 27.72),
  vinte: w('20', 28.28),
  tudo: w('tudo', 29.62),
  sem: w('sem', 32.86),
  entao: w('então', 35.36),
  qualidade: w('se', 39.88),
  salao: w('ter', 41.64),
  liberdade: w('mais', 43.42),
  voce: w('você', 45.28),
  participar: w('participar', 47.58),
  final: DURACAO - 5,
};

// Zona do rosto por corte: união das caixas (a cada 0,5 s) de projetos/011. Juh 6055/frames/rosto.json.
type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const CHEIA: Corte[] = [
  {de: 0, ate: T.equipe, zoom: 1, rosto: {x0: 268, y0: 0, x1: 1870, y1: 1549}},
  {de: T.tudo, ate: T.sem, zoom: 1.25, rosto: {x0: 304, y0: 0, x1: 1606, y1: 1503}},
  {de: T.sem, ate: T.entao, zoom: 1.4, rosto: {x0: 352, y0: 77, x1: 1476, y1: 1530}},
  {de: T.entao, ate: T.qualidade, zoom: 1, rosto: {x0: 262, y0: 3, x1: 1632, y1: 1588}},
  {de: T.voce, ate: T.participar, zoom: 1.25, rosto: {x0: 476, y0: 0, x1: 1860, y1: 1577}},
  {de: T.participar, ate: T.final, zoom: 1, rosto: {x0: 335, y0: 0, x1: 1759, y1: 1798}},
  {de: T.final, ate: DURACAO, zoom: 1, rosto: {x0: 296, y0: 0, x1: 1834, y1: 1792}},
];
const DIVIDIDA = {de: T.equipe, ate: T.tudo};

type Imagem = {de: number; ate: number; clipe: string; vel?: number; pos?: string};
const TOPO: Imagem[] = [
  {de: T.equipe, ate: T.paga, clipe: 'broll/equipe-atendendo.mp4', pos: '50% 55%'},
  {de: T.paga, ate: T.calc, clipe: 'broll/equipe-5819.mp4', pos: '50% 45%'},
  {de: T.calc, ate: T.contrato, clipe: 'broll/calculadora.mp4', vel: 1.3, pos: '50% 30%'},
  {de: T.contrato, ate: T.risco, clipe: 'broll/reuniao-5669.mp4', pos: '50% 60%'},
  {de: T.risco, ate: T.manual, clipe: 'broll/reuniao-1444.mp4', pos: '50% 50%'},
  {de: T.manual, ate: T.mais20, clipe: 'broll/manual.mp4', vel: 1.3, pos: '50% 45%'},
  {de: T.mais20, ate: T.tudo, clipe: 'broll/ferramentas.mp4', pos: '50% 45%'},
];
const CHEIAS: Imagem[] = [
  {de: T.qualidade, ate: T.salao, clipe: 'broll/liberdade-2875.mp4'},
  {de: T.salao, ate: T.liberdade, clipe: 'broll/equipe-5857.mp4'},
  {de: T.liberdade, ate: T.voce, clipe: 'broll/liberdade-1384.mp4'},
];

// ---------- Juh ----------

// Tela cheia: escala fixa no corte inteiro, ancorada no topo (o rosto já encosta no alto do quadro)
// e centrada no rosto na horizontal. Erro cedo se o rosto sair do quadro ou descer até a legenda.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = 0;
  if (x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W || c.rosto.y1 * s > LEGENDA_TOPO - 40) {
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

// Abertura e final: caixa branca + caixa preta com borda vinho, abaixo do queixo (plano.md).
const TarjaDupla: React.FC<{em: number; topo: number; branca: string; preta: Trecho[][]}> = ({em, topo, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: topo, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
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
// a etiqueta sai junto com a imagem do item, nunca invade a cena seguinte
const ateEtiqueta = (em: number, fimDaCena: number) => Math.min(em + DUR_ETIQUETA, fimDaCena);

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

export const Juh6055: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Juh />
    {TOPO.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Clipe i={i} altura={EMENDA} />
      </Cena>
    ))}
    {CHEIAS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Clipe i={i} altura={H} />
      </Cena>
    ))}

    {/* abertura (copy): "9/11: TUDO NUMA CONDIÇÃO SÓ" */}
    <Cena de={0} ate={T.equipe}>
      <TarjaDupla em={0} topo={1010} branca="9/11:" preta={[['Tudo numa ', {d: 'condição só'}]]} />
    </Cena>
    {/* etiquetas (copy) + "+20 FERRAMENTAS" (criada, aprovada no 008) */}
    <Cena de={T.calculadora} ate={ateEtiqueta(T.calculadora, T.contrato)}>
      <Etiqueta em={T.calculadora} topo={ETIQUETA_TOPO} linhas={[[{d: 'Beleza em Números'}]]} />
    </Cena>
    <Cena de={T.contratoPalavra} ate={ateEtiqueta(T.contratoPalavra, T.risco)}>
      <Etiqueta em={T.contratoPalavra} topo={ETIQUETA_TOPO} linhas={[['Contrato ', {d: 'Lei Salão Parceiro'}]]} />
    </Cena>
    <Cena de={T.manuais} ate={ateEtiqueta(T.manuais, T.mais20)}>
      <Etiqueta em={T.manuais} topo={ETIQUETA_TOPO} linhas={[[{d: 'Manual'}, ' de boa convivência']]} />
    </Cena>
    <Cena de={T.vinte} ate={ateEtiqueta(T.vinte, T.tudo)}>
      <Etiqueta em={T.vinte} topo={ETIQUETA_TOPO} linhas={[[{d: '+20'}, ' ferramentas']]} />
    </Cena>
    {/* final (copy), últimos 5 s: "CLIQUE EM SAIBA MAIS E VEJA A CONDIÇÃO • 9/11, 10H" */}
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} topo={1010} branca="Clique em saiba mais" preta={[['e veja a condição'], ['• ', {d: '9/11, 10H'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
