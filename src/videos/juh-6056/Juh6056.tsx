import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh em tela cheia (uma instância do master, escala fixa por corte seco) → imagens do banco
// (paradas, mudas) → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): nada de efeito
// sonoro nem música (identidade 8). Plano aprovado: projetos/012. Juh 6056/plano.md.

// Zona do rosto por corte: união das caixas medidas a cada 0,5 s no master (projetos/012. Juh 6056/frames/rosto.json).
const GERAL: ZonaRosto = {x0: 223, y0: 0, x1: 1981, y1: 1753}; // vídeo inteiro (atrás das imagens)
const Z = (x0: number, y0: number, x1: number, y1: number): ZonaRosto => ({x0, y0, x1, y1});

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const LEGENDA_Y = 1365;

// ---------- Linha do tempo (plano.md) ----------

const T = {
  abrir: w('abrir', 9.44),
  aquele: w('aquele', 11.28),
  que1352: w('que', 13.52),
  com1628: w('com', 16.28),
  que1778: w('que', 17.78),
  e1902: w('e', 19.02),
  e2174: w('e', 21.74),
  dia: w('dia', 23.68),
  so: w('só', 26.4),
  obviamente: w('obviamente', 30.28),
  vai3252: w('vai', 32.52),
  aceleradores: w('aceleradores', 33.9),
  calculadoras: w('calculadoras', 36.46),
  estrategias: w('estratégias', 40.48),
  todos4330: w('todos', 43.3),
  para4760: w('para', 47.6),
  abertAte: w('vai', 9.2),
  final: DURACAO - 5,
};

type Corte = {de: number; ate: number; zoom: number; rosto: ZonaRosto};
const JUH: Corte[] = [
  {de: 0, ate: T.abrir, zoom: 1, rosto: Z(333, 198, 1563, 1661)},
  {de: T.abrir, ate: T.e1902, zoom: 1, rosto: GERAL}, // atrás da 1ª sequência de imagens
  {de: T.e1902, ate: T.e2174, zoom: 1.25, rosto: Z(246, 182, 1330, 1571)},
  {de: T.e2174, ate: T.dia, zoom: 1.4, rosto: Z(312, 0, 1465, 1533)},
  {de: T.dia, ate: T.obviamente, zoom: 1, rosto: Z(287, 54, 1524, 1580)},
  {de: T.obviamente, ate: T.vai3252, zoom: 1.25, rosto: Z(327, 10, 1506, 1492)},
  {de: T.vai3252, ate: T.todos4330, zoom: 1, rosto: GERAL}, // atrás da 2ª sequência de imagens
  {de: T.todos4330, ate: T.para4760, zoom: 1, rosto: Z(314, 68, 1502, 1534)},
  {de: T.para4760, ate: T.final, zoom: 1.25, rosto: Z(323, 153, 1374, 1504)},
  {de: T.final, ate: DURACAO, zoom: 1, rosto: Z(333, 0, 1981, 1753)},
];

// Clipes já recortados na janela útil (broll/); `vel` = playbackRate (ferramentas ≥ 1,3×, menos o "ferramentas novas").
type Imagem = {de: number; ate: number; clipe: string; vel?: number; tela?: boolean}; // tela = documento claro com texto miúdo
const IMAGENS: Imagem[] = [
  {de: T.abrir, ate: T.aquele, clipe: 'broll/cofre-logo.mp4', vel: 1.3},
  {de: T.aquele, ate: T.que1352, clipe: 'broll/manual-disc.mp4', vel: 1.3, tela: true},
  {de: T.que1352, ate: T.com1628, clipe: 'broll/equipe-5816.mp4'},
  {de: T.com1628, ate: T.que1778, clipe: 'broll/equipe-5821.mp4'},
  {de: T.que1778, ate: T.e1902, clipe: 'broll/equipe-5296.mp4'},
  {de: T.vai3252, ate: T.aceleradores, clipe: 'broll/manual-boa-convivencia.mp4', vel: 1.3, tela: true},
  {de: T.aceleradores, ate: T.calculadoras, clipe: 'broll/ferramentas.mp4', tela: true},
  {de: T.calculadoras, ate: T.estrategias, clipe: 'broll/calculadora.mp4', vel: 1.3, tela: true},
  // IMG_8498 (aula) saiu: microfone de lapela aparente. Entrou o salão com duas profissionais atendendo.
  {de: T.estrategias, ate: T.todos4330, clipe: 'broll/equipe-5822.mp4'},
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
  if (y + c.rosto.y1 * s > LEGENDA_Y - 60) throw new Error(`Rosto encosta na legenda no corte ${c.de.toFixed(2)}s.`);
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
// logo abaixo do queixo (plano.md: o rosto ocupa o topo da tela).
const TarjaDupla: React.FC<{em: number; topo: number; branca: string; preta: Trecho[][]}> = ({em, topo, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: topo, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 66, lineHeight: 1, padding: '24px 34px 20px', textTransform: 'uppercase'}}>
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

// Tarja de meio: branca com destaque vinho, topo em y 1010, acima da legenda.
const TarjaMeio: React.FC<{em: number; linhas: Trecho[][]}> = ({em, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1010, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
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
  // sobre documento claro, faixa escura translúcida atrás da legenda (o branco se perdia no texto miúdo)
  const tela = IMAGENS.some((i) => i.tela && t >= i.de && t < i.ate);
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
        // sombra + contorno escuro fino: nas telas claras (manuais, celular, calculadora) só a sombra não bastava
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

export const Juh6056: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
    {IMAGENS.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Imagem i={i} />
      </Cena>
    ))}
    <Cena de={0} ate={T.abertAte}>
      <TarjaDupla em={0} topo={850} branca="Quando abrem as" preta={[['inscrições do ', {d: 'cofre'}, '?']]} />
    </Cena>
    <Cena de={T.dia} ate={T.so}>
      <TarjaMeio em={T.dia} linhas={[['segunda, ', {d: '9/11, 10H'}, ' • ao vivo']]} />
    </Cena>
    <Cena de={T.so} ate={T.obviamente}>
      <TarjaMeio em={T.so} linhas={[['oferta só para quem'], ['estiver ', {d: 'ao vivo'}]]} />
    </Cena>
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} topo={890} branca="Clique em" preta={[[{d: 'saiba mais'}], ['inscrição gratuita']]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
