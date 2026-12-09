import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância do master; escala fixa por corte seco) → imagens do banco (mudas, tela dividida)
// → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): sem efeito sonoro e sem música.

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = 960; // tela dividida 50/50: imagem 0–960, Juh 960–1920
const LEGENDA_TOPO = 1330; // a legenda de tela cheia ocupa ≈ 1330–1400
const TARJA_BASE = 1300; // tela cheia: base da tarja ≈ 30 px acima da legenda (identidade 6)
const ETIQUETA_BASE = EMENDA - 30; // tela dividida: base da imagem de cima, sem tocar a emenda

// ---------- Linha do tempo (plano.md) ----------

const T = {
  data: w('é', 1.64),
  uma: w('uma', 5.3),
  onde: w('onde', 6.5),
  um: w('um', 15.92),
  salaoAgenda: w('salão', 16.22),
  equipe: w('um', 18.28),
  demanda: w('um', 21.36),
  comissao: w('um', 25.7),
  se: w('se', 33.02),
  cinco: w('5', 38.32),
  seja: w('seja', 40.08),
  bronze: 42.0, // a imagem de estética (3,7 s) acaba aqui; volta para a Juh antes de "bronzeamento"
  escutar: w('e', 46.94),
  final: DURACAO - 5,
};

// Zona da cabeça por corte: união das caixas (a cada 0,5 s) de projetos/017. Juh 6061/frames/rosto.json,
// com margem de cabelo, orelhas e queixo.
type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const CHEIA: Corte[] = [
  {de: 0, ate: T.onde, zoom: 1, rosto: {x0: 294, y0: 73, x1: 1771, y1: 1956}},
  {de: T.onde, ate: T.um, zoom: 1.25, rosto: {x0: 259, y0: 54, x1: 1774, y1: 1964}},
  {de: T.se, ate: T.cinco, zoom: 1.25, rosto: {x0: 242, y0: 93, x1: 1800, y1: 1781}},
  {de: T.bronze, ate: T.escutar, zoom: 1, rosto: {x0: 311, y0: 112, x1: 1845, y1: 1873}},
  {de: T.escutar, ate: T.final, zoom: 1.4, rosto: {x0: 222, y0: 68, x1: 1562, y1: 1718}},
  {de: T.final, ate: DURACAO, zoom: 1, rosto: {x0: 286, y0: 92, x1: 1765, y1: 1872}},
];
const DIVIDIDAS = [
  {de: T.um, ate: T.se},
  {de: T.cinco, ate: T.bronze},
];

type Imagem = {de: number; ate: number; clipe: string; vel?: number; pos?: string};
// Tela cheia (pedido da pessoa): grade do workshop ao vivo enquanto ela fala a data. Só a janela 17,0–19,95 s
// do arquivo tem a grade sem a planilha de dados; a 0,8× ela cobre "é no dia 9 do 11, às 10 horas da manhã".
const CHEIAS: Imagem[] = [{de: T.data, ate: T.uma, clipe: 'broll/workshop.mp4', vel: 0.8}];
const TOPO: Imagem[] = [
  {de: T.um, ate: T.equipe, clipe: 'broll/salao-2023.mp4', pos: '50% 55%'},
  {de: T.equipe, ate: T.demanda, clipe: 'broll/equipe-8516.mp4', pos: '50% 30%'},
  {de: T.demanda, ate: T.comissao, clipe: 'broll/coloracao-9576.mp4', pos: '50% 45%'},
  {de: T.comissao, ate: T.se, clipe: 'broll/calculadora.mp4', vel: 1.3, pos: '50% 30%'},
  {de: T.cinco, ate: T.bronze, clipe: 'broll/estetica-5306.mp4', pos: '50% 45%'},
];

// ---------- Juh ----------

// Tela cheia: escala fixa no corte inteiro, ancorada no topo e centrada no rosto na horizontal.
// Erro cedo se a cabeça sair do quadro ou descer até a legenda.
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

const emDividida = (t: number) => DIVIDIDAS.some((d) => t >= d.de && t < d.ate);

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

const Clipe: React.FC<{i: Imagem; altura?: number}> = ({i, altura = EMENDA}) => (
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

// Abertura e final: caixa branca + caixa preta com borda vinho, ancoradas pela base logo acima da legenda.
const TarjaDupla: React.FC<{em: number; branca: string; preta: Trecho[][]}> = ({em, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - TARJA_BASE, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 54, lineHeight: 1, padding: '20px 30px 16px', textTransform: 'uppercase', textAlign: 'center'}}>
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

// Tarja de meio: branca com destaque vinho. Na tela dividida, na base da metade de cima (sem tocar a emenda).
const Etiqueta: React.FC<{em: number; linhas: Trecho[][]}> = ({em, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - ETIQUETA_BASE, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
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
        // sombra + contorno escuro fino: legível sobre o fundo claro do salão
        textShadow: '0 2px 10px rgba(0,0,0,.6), 0 0 3px rgba(0,0,0,.5), 0 0 1px rgba(0,0,0,.8)',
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

export const Juh6061: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Juh />
    {TOPO.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Clipe i={i} />
      </Cena>
    ))}
    {CHEIAS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Clipe i={i} altura={H} />
      </Cena>
    ))}

    {/* abertura (pedida pela pessoa): "DONA DE SALÃO DE BELEZA, PRESTE ATENÇÃO" */}
    <Cena de={0} ate={T.onde}>
      <TarjaDupla em={0} branca="Dona de salão de beleza," preta={[[{d: 'Preste atenção'}]]} />
    </Cena>
    {/* meio (criada): "SALÃO QUE NÃO DEPENDE DA AGENDA DA DONA", até a troca de imagem */}
    <Cena de={T.salaoAgenda} ate={T.equipe}>
      <Etiqueta em={T.salaoAgenda} linhas={[['Salão que não depende'], ['da ', {d: 'agenda da dona'}]]} />
    </Cena>
    {/* meio (criada): "+5 MIL ALUNAS NO MUNDO INTEIRO" */}
    <Cena de={T.cinco} ate={T.seja}>
      <Etiqueta em={T.cinco} linhas={[[{d: '+5 mil alunas'}], ['no mundo inteiro']]} />
    </Cena>
    {/* final (criada, modelo da copy), últimos 5 s: "CLIQUE EM SAIBA MAIS • INSCRIÇÃO GRATUITA" */}
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique em saiba mais" preta={[['• ', {d: 'Inscrição gratuita'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
