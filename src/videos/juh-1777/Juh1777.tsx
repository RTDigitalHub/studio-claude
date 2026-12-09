import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas, tela cheia) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de
// efeito sonoro nem música (identidade 8). Plano aprovado: projetos/027. Juh 1777/plano.md (anúncio 04).

// Zona do rosto por corte: caixas medidas a cada 0,5 s no master (projetos/027. Juh 1777/frames/rosto.json),
// 55% da altura acima (toalha/cabelo) e 25% abaixo (queixo). Caixa falsa de 4,5 s fora.
const GERAL: ZonaRosto = {x0: 0, y0: 0, x1: 2160, y1: 3840}; // atrás das imagens
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
const TARJA_BASE = 1300; // base das tarjas ≈ 30 px acima do topo da legenda (identidade 6)
const ABERTURA_TOPO = 1405; // pedido da pessoa: a tarja de abertura desce para baixo da legenda (fora da boca)

// ---------- Linha do tempo (plano.md) ----------

const T = {
  secador: w('secador', 3.2),
  lavatorio: w('lavatório', 4.2),
  shampoo: w('shampoo', 5.04),
  produto: w('produto', 5.72),
  tudo: w('tudo', 6.4),
  mas: w('mas', 8.62),
  absolutamente: w('absolutamente', 9.96),
  ate: w('até', 11.84),
  dia1244: w('dia', 12.44),
  porque: w('porque', 15.8),
  mostrar: w('mostrar', 17.26),
  o1952: w('o', 19.52),
  inclusive: w('inclusive', 23.26),
  eu2470: w('eu', 24.7),
  mais2648: w('mais', 26.48),
  contratos: w('contratos', 27.68),
  para2862: w('para', 28.62),
  e3100: w('e', 31.0),
  voce3242: w('você', 32.42),
  se3416: w('se', 34.16),
  para3714: w('para', 37.14),
  final: DURACAO - 5,
};

// `subir`: o rosto dela ficou baixo no quadro; a imagem ampliada encosta a base no rodapé (sobe o máximo),
// fixa no corte inteiro, para o queixo sair de cima da legenda e da tarja.
type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto; subir?: boolean};
const JUH: Corte[] = [
  {de: 0, ate: T.secador, zoom: 1.25, rosto: Z(524, 904, 1740, 3122), subir: true},
  {de: T.secador, ate: T.mas, zoom: 1, rosto: GERAL}, // atrás da 1ª sequência de imagens
  {de: T.mas, ate: T.absolutamente, zoom: 1, rosto: Z(364, 873, 1476, 2732)},
  {de: T.absolutamente, ate: T.ate, zoom: 1.4, rosto: Z(468, 515, 1768, 2854), subir: true}, // centrado, a legenda pegava no queixo
  {de: T.ate, ate: T.porque, zoom: 1.25, rosto: Z(496, 357, 1888, 2916), subir: true},
  {de: T.porque, ate: T.mostrar, zoom: 1, rosto: Z(532, 484, 1824, 2711)},
  {de: T.mostrar, ate: T.voce3242, zoom: 1, rosto: GERAL}, // atrás da 2ª sequência de imagens
  {de: T.voce3242, ate: T.se3416, zoom: 1.25, rosto: Z(540, 442, 1840, 2657)},
  {de: T.se3416, ate: T.final, zoom: 1, rosto: Z(600, 382, 1904, 2690)},
  // O corte entra junto com a tarja final (últimos 5 s), senão a tarja cobre a boca por 0,17 s.
  {de: T.final, ate: DURACAO, zoom: 1.25, rosto: Z(552, 342, 1844, 2688), subir: true},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramenta ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number};
const IMAGENS: Imagem[] = [
  // O que se compra na Black Friday: secador → lavatório → shampoo → produto → o salão
  {de: T.secador, ate: T.lavatorio, clipe: 'broll/secador-1216.mp4'},
  {de: T.lavatorio, ate: T.shampoo, clipe: 'broll/lavatorio-7343.mp4'},
  {de: T.shampoo, ate: T.produto, clipe: 'broll/shampoo-1661.mp4'},
  {de: T.produto, ate: T.tudo, clipe: 'broll/produtos-c1271.mp4'},
  {de: T.tudo, ate: T.mas, clipe: 'broll/salao-c1262.mp4'},
  // O que ela vai entregar: a Black ao vivo → salão que dá dinheiro → liberdade → O Cofre → ferramentas → contratos → equipe
  {de: T.mostrar, ate: T.o1952, clipe: 'broll/workshop.mp4'},
  {de: T.o1952, ate: T.inclusive, clipe: 'broll/maquiagem-c8d4.mp4'},
  {de: T.inclusive, ate: T.eu2470, clipe: 'broll/liberdade-4804.mp4'},
  {de: T.eu2470, ate: T.mais2648, clipe: 'broll/cofre-logo.mp4', vel: 1.3},
  {de: T.mais2648, ate: T.contratos, clipe: 'broll/ferramentas.mp4'},
  {de: T.contratos, ate: T.para2862, clipe: 'broll/contratos-3100.mp4'},
  {de: T.para2862, ate: T.e3100, clipe: 'broll/salao-5313.mp4'},
  {de: T.e3100, ate: T.voce3242, clipe: 'broll/equipe-6471.mp4'},
];

// ---------- Juh ----------

// Escala fixa no corte inteiro; o zoom fecha em torno do centro do rosto e nunca deixa borda.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const cy = (c.rosto.y0 + c.rosto.y1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const y = c.subir ? H - MASTER.h * s : Math.min(0, Math.max(H - MASTER.h * s, H / 2 - cy * s));
  if (c.rosto !== GERAL) {
    const fora = x + c.rosto.x0 * s < -1 || x + c.rosto.x1 * s > W + 1;
    if (fora) throw new Error(`Rosto cortado nos lados no corte ${c.de.toFixed(2)}s com zoom ${c.zoom}.`);
  }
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

// Abertura/final: caixa branca (texto preto) + caixa preta com borda vinho (texto branco, destaque dourado).
// Padrão: base logo acima da legenda. `topo`: posição pelo topo (abertura, abaixo da legenda).
const TarjaDupla: React.FC<{em: number; branca: string; preta: Trecho[][]; topo?: number}> = ({em, branca, preta, topo}) => {
  const t = useT();
  const pos = topo === undefined ? {bottom: H - TARJA_BASE} : {top: topo};
  return (
    <div style={{position: 'absolute', left: 60, right: 60, ...pos, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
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

export const Juh1777: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    {/* Textos fiéis à copy do anúncio 04 (só a quebra de linha é nossa). */}
    <Cena de={0} ate={T.mas}>
      <TarjaDupla em={0} topo={ABERTURA_TOPO} branca="Não compra nada" preta={[['antes do dia ', {d: '9/11'}]]} />
    </Cena>
    <Cena de={T.dia1244} ate={T.porque}>
      <TarjaMeio em={T.dia1244} linhas={[['segunda, ', {d: '9/11, 10h'}, ' • ao vivo']]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} branca="Clique em Saiba Mais" preta={[['e garanta ', {d: 'sua vaga'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
