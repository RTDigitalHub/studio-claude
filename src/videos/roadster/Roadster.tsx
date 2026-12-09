import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import {enquadrarRosto, enquadrarRostoVertical} from '../../_shared/synchronized-split';
import {COR, Cena, Fontes, H, MASTER, MONTSERRAT, OUTFIT, W, arq, clamp, useT} from './base';
import {PALAVRAS} from './dados';
import {AREA, CABECA_TOP, LEGENDA_Y, PLANOS, planoEm, velocidade, type Midia, type Plano} from './planos';

// Camadas: câmera (uma instância do master, só o contêiner muda a cada corte seco) → painel de imagem
// → elementos (banner, número, etiqueta) → legenda palavra por palavra. Sem fade, sem dissolve
// e sem efeito sonoro: só a voz tratada (−14 LUFS).

const BANNER_TOPO = 944;
// Zona segura do Reels: nada de texto abaixo de y≈1500. Etiqueta e número ficam logo abaixo da legenda.
const ELEMENTO_TOPO = 1215; // a legenda ocupa ~1105–1195
const ZONA_SEGURA_FUNDO = 1500;
// Escala que cobre o quadro (1080/720 = 1,5): igual à proporção do canvas, então o full não tem folga
// de sobra — o zoom de cada grupo (planos.ts) já foi medido pra caber com a cabeça daquele trecho.
const COBRE = W / MASTER.w;
const CABECA_MAX_Y_FULL = 1305;

// Posição do master no contêiner da câmera, a partir da zona da cabeça.
const enquadrar = (p: Plano) => {
  if (p.lay === 'full') {
    return enquadrarRostoVertical(p.cabecaFull!, {
      escala: p.escalaFull!,
      cabecaMaxY: CABECA_MAX_Y_FULL,
      topoMin: 0,
      canvasWidth: W,
      canvasHeight: H,
      videoWidth: MASTER.w,
      videoHeight: MASTER.h,
    });
  }
  // top: a cabeça inteira fica centrada na área visível (0–944 com banner, 0–1035 sem), na escala que cobre a largura (1,5).
  const altura = p.banner ? BANNER_TOPO : AREA.top.cam[1];
  return enquadrarRosto({w: W, h: altura}, CABECA_TOP, {margem: 4, canvasWidth: MASTER.w, canvasHeight: MASTER.h});
};

const Camera: React.FC = () => {
  const t = useT();
  const p = planoEm(t);
  const [y0, y1] = AREA[p.lay].cam;
  const q = enquadrar(p);
  return (
    <div style={{position: 'absolute', left: 0, top: y0, width: W, height: y1 - y0, overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', left: q.x, top: q.y, width: MASTER.w * q.scale, height: MASTER.h * q.scale}}>
        <OffthreadVideo
          src={arq('video/master.mp4')}
          muted
          style={{width: '100%', height: '100%', filter: 'contrast(1.05) saturate(1.07)'}}
        />
      </div>
    </div>
  );
};

// ---------- Painel de imagem ----------

const MidiaPainel: React.FC<{m: Midia; ate: number; h: number}> = ({m, ate, h}) => (
  // Clipes já recortados no tamanho do painel (broll/scripts/cortar_clipes.py): só cobrem, sem blur.
  <OffthreadVideo src={arq(m.src)} muted playbackRate={velocidade(m.src, m.de, ate)} style={{width: W, height: h, objectFit: 'cover'}} />
);

const Painel: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const [y0, y1] = AREA.top.painel;
  const h = y1 - y0;
  // Impacto (briefing 3.11): tremida curta que some em 0,3 s e flash branco de poucos quadros.
  const imp = p.impacto;
  const forca = imp !== undefined && t >= imp ? interpolate(t, [imp, imp + 0.3], [1, 0], clamp) : 0;
  const dx = forca * 14 * Math.sin(t * 95);
  const dy = forca * 10 * Math.cos(t * 83);
  const flash = imp !== undefined && t >= imp && t < imp + 0.05;
  return (
    <div style={{position: 'absolute', left: 0, top: y0, width: W, height: h, overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, translate: `${dx}px ${dy}px`, scale: forca > 0 ? 1.04 : 1}}>
        {p.midias.map((m, i) => {
          const ate = p.midias[i + 1]?.de ?? p.ate;
          return (
            <Cena key={m.de} de={m.de} ate={ate}>
              <MidiaPainel m={m} ate={ate} h={h} />
            </Cena>
          );
        })}
      </div>
      {flash ? <div style={{position: 'absolute', inset: 0, background: '#fff'}} /> : null}
    </div>
  );
};

// ---------- Elementos ----------

const pop = (t: number, em: number, de: number, pico: number, dur: number) =>
  interpolate(t, [em, em + dur * 0.6, em + dur], [de, pico, 1], clamp);

const Banner: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 110,
      top: BANNER_TOPO,
      width: 860,
      height: 122,
      background: COR.marinho,
      boxShadow: '0 6px 18px rgba(0,0,0,.35)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: COR.branco,
      textTransform: 'uppercase',
      lineHeight: 1.08,
    }}
  >
    <div style={{fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 36}}>Esse Tesla pula sobre um caminhão</div>
    <div style={{fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 44}}>mas não pode andar na rua</div>
  </div>
);

const contorno = {paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,.55)'} as const;

const Numero: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const n = p.numero!;
  if (t < n.em) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: ELEMENTO_TOPO - 10,
        height: ZONA_SEGURA_FUNDO - (ELEMENTO_TOPO - 10),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: COR.branco,
        fontFamily: OUTFIT,
        transformOrigin: 'center top',
        scale: pop(t, n.em, 0.6, 1.1, 0.2),
      }}
    >
      <div style={{fontWeight: 800, fontSize: 220, lineHeight: 1, WebkitTextStroke: '12px #000', ...contorno}}>{n.valor}</div>
      {n.unidade ? <div style={{fontWeight: 700, fontSize: 70, lineHeight: 1.05, WebkitTextStroke: '8px #000', ...contorno}}>{n.unidade}</div> : null}
    </div>
  );
};

const Etiqueta: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const e = p.etiqueta!;
  if (t < e.em) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 24,
        top: ELEMENTO_TOPO,
        padding: '14px 26px',
        borderRadius: 40,
        background: COR.marinho,
        color: COR.branco,
        fontFamily: MONTSERRAT,
        fontWeight: 700,
        fontSize: 30,
        textTransform: 'uppercase',
        boxShadow: '0 4px 14px rgba(0,0,0,.35)',
        transformOrigin: 'left center',
        scale: pop(t, e.em, 0.85, 1.05, 0.15),
      }}
    >
      {e.texto}
    </div>
  );
};

// ---------- Legenda palavra por palavra ----------

const Legenda: React.FC = () => {
  const t = useT();
  const i = PALAVRAS.findIndex(([, s], k) => t >= s && t < (PALAVRAS[k + 1]?.[1] ?? Infinity));
  if (i < 0) return null;
  const [texto, s] = PALAVRAS[i];
  const p = planoEm(t);
  const y = p.lay === 'top' ? (p.banner ? LEGENDA_Y.topBanner : LEGENDA_Y.top) : LEGENDA_Y.full;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: y - 45,
        height: 90,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: OUTFIT,
        fontWeight: 700,
        fontSize: 70,
        color: COR.branco,
        WebkitTextStroke: '8px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 4px 14px rgba(0,0,0,.45)',
        scale: interpolate(t, [s, s + 0.06, s + 0.12], [0.85, 1.05, 1], clamp),
      }}
    >
      {texto}
    </div>
  );
};

export const Roadster: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fontes />
      <Audio src={arq('audio/voz.wav')} />
      <Camera />
      {PLANOS.map((p) => (
        <Cena key={p.n} de={p.de} ate={p.ate}>
          {p.lay !== 'full' ? <Painel p={p} /> : null}
          {p.etiqueta ? <Etiqueta p={p} /> : null}
          {p.numero ? <Numero p={p} /> : null}
        </Cena>
      ))}
      <Cena de={0} ate={PLANOS.filter((p) => p.banner).at(-1)!.ate}>
        <Banner />
      </Cena>
      <Legenda />
    </AbsoluteFill>
  );
};
