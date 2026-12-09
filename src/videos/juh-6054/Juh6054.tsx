import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Anúncio curto (6,3 s). Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco)
// → imagens do banco (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS):
// nada de efeito sonoro nem música (identidade 8).

// Zona do rosto (testa ao queixo) medida a cada 5 quadros no master (haar, projetos/010. Juh 6054/plano.md).
const ROSTO_INICIO: ZonaRosto = {x0: 688, y0: 340, x1: 1688, y1: 1388}; // 0–1,24 s
const ROSTO_FIM: ZonaRosto = {x0: 664, y0: 372, x1: 1560, y1: 1344}; // 5,57–6,30 s (hum)

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;
// Tarjas logo acima da legenda (pedido da pessoa em 06/11/2026): a de abertura termina em y ≈ 1305, a 40 px do texto
// da legenda (≈ 1345). Nos últimos 5 s a final empilha logo acima dela. Na posição da identidade (221–431) a abertura cobriria os olhos.
const TARJA_ABERTURA_Y = 1120; // altura ≈ 185 (caixa branca 96 + 4 + caixa preta 85)
const TARJA_FINAL_BASE = TARJA_ABERTURA_Y - 12;
const TARJA_FINAL_ALTURA = 130;
// O queixo fica sempre acima da tarja mais alta na tela naquele corte.
const QUEIXO_ABERTURA = TARJA_ABERTURA_Y - 30;
const QUEIXO_FINAL = TARJA_FINAL_BASE - TARJA_FINAL_ALTURA - 30;

// ---------- Linha do tempo (plano.md) ----------

const T = {
  salao: w('salão', 1.24),
  funcionar: w('funcionar', 3.1),
  corte: 167 / 30, // emenda da decupagem (fim do 1º trecho): a volta para a Juh esconde o pulo
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto; queixoMax: number};
const JUH: Corte[] = [
  {de: 0, ate: T.salao, zoom: 1, rosto: ROSTO_INICIO, queixoMax: QUEIXO_ABERTURA},
  {de: T.corte, ate: DURACAO, zoom: 1.25, rosto: ROSTO_FIM, queixoMax: QUEIXO_FINAL},
];

type Imagem = {de: number; ate: number; clipe: string};
const IMAGENS: Imagem[] = [
  {de: T.salao, ate: T.funcionar, clipe: 'broll/salao-3856.mp4'},
  {de: T.funcionar, ate: T.corte, clipe: 'broll/maquiagem-5818.mp4'},
];

// ---------- Juh ----------

// Escala fixa no corte inteiro; o zoom fecha em torno do centro do rosto, sem borda, e sobe o quadro
// se o queixo encostar na tarja de abertura.
const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const cy = (c.rosto.y0 + c.rosto.y1) / 2;
  const MARGEM = 20;
  const x = Math.min(0, Math.max(W - MASTER.w * s, cx * COBRE - cx * s));
  let y = Math.min(0, Math.max(H - MASTER.h * s, cy * COBRE - cy * s));
  if (y + c.rosto.y1 * s > c.queixoMax) y = Math.max(H - MASTER.h * s, c.queixoMax - c.rosto.y1 * s);
  const fora =
    x + c.rosto.x0 * s < MARGEM || x + c.rosto.x1 * s > W - MARGEM || y + c.rosto.y0 * s < MARGEM || y + c.rosto.y1 * s > c.queixoMax;
  if (fora) throw new Error(`Rosto cortado ou sob a tarja no corte ${c.de.toFixed(2)}s com zoom ${c.zoom}.`);
  return {s, x, y};
};

const Camera: React.FC = () => {
  const t = useT();
  // Sob as imagens do banco a Juh não aparece: não lê o master 4K nesses quadros (a leitura estourava o tempo do render).
  const c = JUH.find((k) => t >= k.de && t < k.ate) ?? (t >= JUH[JUH.length - 1].ate ? JUH[JUH.length - 1] : null);
  if (!c) return null;
  const q = enquadrar(c);
  return (
    <div style={{position: 'absolute', left: q.x, top: q.y, width: MASTER.w * q.s, height: MASTER.h * q.s}}>
      <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
    </div>
  );
};

const Imagem: React.FC<{i: Imagem}> = ({i}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted style={{width: W, height: H, objectFit: 'cover'}} />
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

// Abertura: caixa branca (texto preto) + caixa preta com borda vinho (texto branco, destaque dourado).
const TarjaAbertura: React.FC = () => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: TARJA_ABERTURA_Y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, 0)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 56, lineHeight: 1, padding: '22px 32px 18px', textTransform: 'uppercase'}}>
        O que faz o meu salão
      </div>
      <div
        style={{
          background: COR.preto,
          color: COR.branco,
          border: `4px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1.12,
          padding: '14px 28px 12px',
          textAlign: 'center',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        <Linha partes={[{d: 'lucrar'}, ' ', {d: 'sem a minha presença'}]} destaque={COR.dourado} />
      </div>
    </div>
  );
};

// Final (últimos 5 s), no estilo de tarja de meio: branca com destaque vinho, empilhada logo acima da abertura.
// Texto idêntico ao da copy: "CLIQUE EM SAIBA MAIS E GARANTA SUA VAGA • 9/11, 10H" (só a quebra de linha muda).
const TarjaFinal: React.FC = () => {
  const t = useT();
  const linhas: Trecho[][] = [
    ['clique em ', {d: 'saiba mais'}, ' e'],
    ['garanta sua vaga • ', {d: '9/11, 10H'}],
  ];
  return (
    <div style={{position: 'absolute', left: 50, right: 50, bottom: H - TARJA_FINAL_BASE, display: 'flex', justifyContent: 'center', ...entrada(t, T.final)}}>
      <div
        style={{
          background: COR.branco,
          color: COR.preto,
          borderLeft: `10px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 44,
          lineHeight: 1.14,
          padding: '16px 28px 13px',
          textAlign: 'center',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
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

// Grupos do plano (até 3 palavras e 24 caracteres).
const GRUPOS: number[][] = [
  [0, 1, 2], // coisas que fazem
  [3, 4, 5], // o meu salão
  [6, 7, 8], // de beleza lucrar
  [9, 10], // funcionar sem
  [11, 12, 13], // a minha presença
];

const Legenda: React.FC = () => {
  const t = useT();
  const gi = GRUPOS.findIndex((g, k) => t >= PALAVRAS[g[0]][1] && t < (GRUPOS[k + 1] ? PALAVRAS[GRUPOS[k + 1][0]][1] : Infinity));
  if (gi < 0) return null;
  const g = GRUPOS[gi];
  const fim = PALAVRAS[g[g.length - 1]][2];
  if (t > fim + 0.35) return null; // o "hum" final fica sem legenda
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

export const Juh6054: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={DURACAO}>
      <TarjaAbertura />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaFinal />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
