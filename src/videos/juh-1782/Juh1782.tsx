import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {getSynchronizedSplitState} from '../../_shared/synchronized-split';
import {COR, Cena, DURACAO, FPS, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância só do master; tela cheia ou metade de baixo da tela dividida, por corte seco,
// escala fixa por corte) → aulas da Juh na metade de cima (paradas, mudas) → tarjas → legenda palavra a
// palavra. Só a voz tratada (−14 LUFS, redução do ruído do salão e do secador): nada de efeito sonoro nem
// música (identidade 8). Plano aprovado em 06/11/2026: projetos/030. Juh 1782/plano.md.

// Zona do rosto por corte: união das caixas medidas 6×/s no master (projetos/030. Juh 1782/frames/rosto6.json),
// com 55% da altura do rosto acima (cabelo) e 10% abaixo (queixo).
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = H / 2; // tela dividida 50/50: imagem em cima, Juh embaixo (identidade 3.2)
const LEGENDA_CHEIA = 1365;
const LEGENDA_DIVIDIDA = 1030; // logo abaixo da emenda, no topo da metade da Juh
const BASE_TARJA_CHEIA = 1300; // ≈ 30 px acima da legenda (identidade 6)

// Início do corte: meio da pausa antes da palavra, travado num quadro inteiro. A câmera (tempo contínuo) e as
// imagens (Sequence em quadros) precisam virar no MESMO quadro: sem isso, aos 18,37 s a imagem de cima já tinha
// saído e a Juh ainda estava na tela dividida, e a metade de cima piscou preta.
const quadro = (s: number) => Math.round(s * FPS) / FPS;
const antes = (texto: string, perto: number) => {
  const s = w(texto, perto);
  const i = PALAVRAS.findIndex((p) => p[1] === s);
  return quadro(i > 0 ? (PALAVRAS[i - 1][2] + s) / 2 : s);
};

// ---------- Linha do tempo (plano.md) ----------

const T = {
  segunda: antes('segunda-feira', 3.93),
  euVou: antes('eu', 7.25),
  entregar: antes('eu', 9.75),
  aceleradores: antes('os', 11.91),
  claro: antes('é', 14.05),
  precinho: antes('no', 15.87),
  forma: antes('de', 17.21),
  tudo: antes('é', 18.55),
  organizar: antes('pra', 19.45),
  agora: antes('agora', 24.45),
  final: quadro(DURACAO - 5), // tarja final nos últimos 5 s
};

// Zoom deslocado: o queixo sobe até `queixo` (acima da tarja); quem sai do quadro é o topo do cabelo.
// 940 e não 1020: a caixa do haar termina na boca/queixo, e na prévia de 06/11 o queixo real encostava na tarja.
type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto; dividida?: boolean; queixo?: number};
const JUH: Corte[] = [
  {de: 0, ate: T.segunda, zoom: 1.25, rosto: Z(618, 1149, 1413, 2241), queixo: 940},
  {de: T.segunda, ate: T.euVou, zoom: 1.4, rosto: Z(624, 1194, 1363, 2135), queixo: 940},
  {de: T.euVou, ate: T.entregar, zoom: 1, rosto: Z(642, 1085, 1345, 2129)},
  {de: T.entregar, ate: T.tudo, zoom: 1, rosto: Z(559, 949, 1468, 2076), dividida: true},
  {de: T.tudo, ate: T.organizar, zoom: 1, rosto: Z(680, 1077, 1311, 1903)},
  {de: T.organizar, ate: T.agora, zoom: 1.25, rosto: Z(661, 1040, 1358, 1966), queixo: 940},
  {de: T.agora, ate: DURACAO, zoom: 1.4, rosto: Z(709, 1076, 1358, 1938), queixo: 940},
];

// Aulas da Juh convertidas em 1080×1920 (broll/); `y` = deslocamento que leva o assunto para a metade de cima.
type Imagem = {de: number; ate: number; clipe: string; y: number};
const IMAGENS: Imagem[] = [
  {de: T.entregar, ate: T.aceleradores, clipe: 'broll/aula-6301.mp4', y: 400},
  {de: T.aceleradores, ate: T.claro, clipe: 'broll/aula-3290.mp4', y: 480},
  {de: T.claro, ate: T.precinho, clipe: 'broll/aula-0833.mp4', y: 360},
  {de: T.precinho, ate: T.forma, clipe: 'broll/aula-close.mp4', y: 40},
  {de: T.forma, ate: T.tudo, clipe: 'broll/workshop2.mp4', y: 280},
];

// ---------- Juh ----------

// Tela dividida: escala 0,5 (cobre a largura). A metade de baixo NÃO é toda útil: do y ≈ 1500 para baixo o
// Reels põe o botão do anúncio, o nome do perfil e o texto do post. O rosto (testa ao queixo, caixas do haar
// sem folga, todo o trecho dividido) fica entre a legenda e esse limite, com o queixo encostado no limite: assim
// some o teto vazio acima da cabeça (correção da pessoa em 06/11/2026).
const ROSTO_SPLIT = Z(620, 1204, 1420, 1924);
const ZONA_SEGURA_REELS = 1500;
const AREA = {topo: LEGENDA_DIVIDIDA + 35 - EMENDA, base: ZONA_SEGURA_REELS - EMENDA};
const RECORTE_Y = Math.round(AREA.base - 10 - ROSTO_SPLIT.y1 * COBRE);
const SPLIT = getSynchronizedSplitState(1, {
  canvasWidth: W,
  canvasHeight: H,
  splitCameraLeft: 0,
  splitCameraTop: EMENDA,
  splitCameraWidth: W,
  splitCameraHeight: H - EMENDA,
  splitCameraRadius: 0,
  splitVideoX: 0,
  splitVideoY: RECORTE_Y,
  splitVideoScale: 1,
  panelGap: 0,
});

const enquadrar = (c: Corte) => {
  const s = COBRE * c.zoom;
  if (c.dividida) {
    const testa = SPLIT.video.y + ROSTO_SPLIT.y0 * s;
    const queixo = SPLIT.video.y + ROSTO_SPLIT.y1 * s;
    if (testa < AREA.topo || queixo > AREA.base) throw new Error('Rosto fora da área útil da metade de baixo (legenda ↔ interface do Reels).');
    return {s, x: SPLIT.video.x, y: SPLIT.video.y, caixa: SPLIT.camera};
  }
  const caixa = {left: 0, top: 0, width: W, height: H};
  if (c.zoom === 1) return {s, x: 0, y: 0, caixa};
  const cx = (c.rosto.x0 + c.rosto.x1) / 2;
  const x = Math.min(0, Math.max(W - MASTER.w * s, W / 2 - cx * s));
  const alvo = c.queixo ?? H / 2;
  const y = Math.min(0, Math.max(H - MASTER.h * s, alvo - c.rosto.y1 * s));
  if (x + c.rosto.x0 * s < 0 || x + c.rosto.x1 * s > W) throw new Error(`Rosto cortado na lateral no corte ${c.de.toFixed(2)}s.`);
  if (c.queixo && y + c.rosto.y1 * s > c.queixo + 1) throw new Error(`Queixo encosta na tarja no corte ${c.de.toFixed(2)}s.`);
  return {s, x, y, caixa};
};

const Camera: React.FC = () => {
  const t = useT();
  const c = JUH.find((k) => t >= k.de && t < k.ate) ?? JUH[JUH.length - 1];
  const q = enquadrar(c);
  return (
    <div style={{position: 'absolute', left: q.caixa.left, top: q.caixa.top, width: q.caixa.width, height: q.caixa.height, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: q.x, top: q.y, width: MASTER.w * q.s, height: MASTER.h * q.s}}>
        <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

const Imagem: React.FC<{i: Imagem}> = ({i}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: EMENDA, overflow: 'hidden', background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted style={{position: 'absolute', left: 0, top: -i.y, width: W, height: H}} />
  </div>
);

// ---------- Tarjas (base logo acima da legenda) ----------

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
const TarjaDupla: React.FC<{em: number; base: number; branca: string; preta: Trecho[][]}> = ({em, base, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 62, lineHeight: 1, padding: '22px 32px 18px', textTransform: 'uppercase'}}>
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

// Tarja de meio: branca com destaque vinho.
const TarjaMeio: React.FC<{em: number; base: number; linhas: Trecho[][]}> = ({em, base, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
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

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s ou troca de layout abre grupo novo
// (a legenda nunca muda de lugar no meio de um grupo).
const dividida = (t: number) => t >= T.entregar && t < T.tudo;
const GRUPOS: number[][] = (() => {
  const g: number[][] = [];
  PALAVRAS.forEach(([p, s], i) => {
    const atual = g[g.length - 1];
    const texto = atual ? [...atual.map((k) => PALAVRAS[k][0]), p].join(' ') : '';
    const pausa = i > 0 ? s - PALAVRAS[i - 1][2] : 0;
    const troca = atual ? dividida(PALAVRAS[atual[0]][1]) !== dividida(s) : false;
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
  if (dividida(t) !== dividida(PALAVRAS[g[0]][1])) return null; // grupo de um layout não invade o outro
  const y = dividida(t) ? LEGENDA_DIVIDIDA : LEGENDA_CHEIA;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: y - 35,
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

export const Juh1782: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.euVou}>
      <TarjaDupla em={0} base={BASE_TARJA_CHEIA} branca="Se você tem salão" preta={[['com ', {d: 'equipe'}, ','], ['isso é pra ', {d: 'você'}]]} />
    </Cena>
    <Cena de={T.organizar} ate={T.final}>
      <TarjaMeio em={T.organizar} base={BASE_TARJA_CHEIA} linhas={[[{d: 'lucro'}, ' • ', {d: 'equipe'}, ' • ', {d: 'processos'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} base={BASE_TARJA_CHEIA} branca="Clique em saiba mais" preta={[['e garanta sua ', {d: 'vaga'}, ' •'], [{d: '9/11, 10H'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
