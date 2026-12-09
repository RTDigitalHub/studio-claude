import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, useVideoConfig} from 'remotion';
import {enquadrarRosto, enquadrarRostoVertical, type ZonaRosto} from '../../_shared/synchronized-split';
import {COR, Cena, Fontes, H, MASTER, MONTSERRAT, OUTFIT, W, arq, clamp, useT} from './base';
import {MAPA, PALAVRAS} from './dados';
import {AREA, LEGENDA_Y, PLANOS, planoEm, type Midia, type Plano} from './planos';

// Camadas: câmera (uma instância do master, só o contêiner muda a cada corte seco) → painel de imagem
// → elementos (banner, número, selo, etiqueta) → legenda palavra por palavra. Sem fade, sem dissolve
// e sem efeito sonoro: só a voz tratada (−14 LUFS).

const BANNER_TOPO = 944;
// Zona segura do Reels: os últimos ~420 px e a coluna de botões à direita ficam cobertos pela interface.
// Etiqueta, selo e número ficam logo abaixo da legenda (pedido de 27/10/2026).
const ELEMENTO_TOPO = 1215; // a legenda ocupa ~1105–1195
const ZONA_SEGURA_FUNDO = 1500;
const ZOOM_FULL = 1.95; // ≈1,3 × a escala que cobre a largura (1,5)

const zona = (c: Plano['cabeca']): ZonaRosto => ({x0: c[0], y0: c[1], x1: c[2], y1: c[3]});

// Posição do master no contêiner da câmera, a partir da zona da cabeça medida no plano.
const enquadrar = (p: Plano, t: number) => {
  const rosto = zona(p.cabeca);
  if (p.lay === 'full') {
    // zoom entra rápido (0,2 s) de 1,5 para 1,95; olhos em y≈760
    const s = interpolate(t, [p.de, p.de + 0.2], [1.5, ZOOM_FULL], clamp);
    const olhos = rosto.y0 + 0.42 * (rosto.y1 - rosto.y0);
    return enquadrarRostoVertical(rosto, {
      escala: s,
      rostoBase: 760 + (rosto.y1 - olhos) * s,
      cabecaMaxY: H,
      topoMin: 0,
      canvasWidth: W,
      canvasHeight: H,
      videoWidth: MASTER.w,
      videoHeight: MASTER.h,
    });
  }
  // top com banner: a cabeça cabe e fica centrada acima do banner (0–944)
  const altura = p.banner ? BANNER_TOPO : AREA.top.cam[1];
  return enquadrarRosto({w: W, h: altura}, rosto, {margem: 20, canvasWidth: MASTER.w, canvasHeight: MASTER.h});
};

const Camera: React.FC = () => {
  const t = useT();
  const p = planoEm(t);
  const [y0, y1] = AREA[p.lay].cam;
  const q = enquadrar(p, t);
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

const MidiaPainel: React.FC<{m: Midia; ate: number; h: number; i: number}> = ({m, ate, h, i}) => {
  const t = useT();
  const {fps} = useVideoConfig();
  const prog = interpolate(t, [m.de, ate], [0, 1], clamp);
  if (m.tipo === 'mapa') return <Mapa de={m.de} ate={ate} h={h} />;
  if (m.tipo === 'video') {
    return (
      <OffthreadVideo
        src={arq(m.src)}
        muted
        trimBefore={Math.round((m.inicio ?? 0) * fps)}
        style={{width: W, height: h, objectFit: 'cover', objectPosition: m.pos ?? '50% 50%'}}
      />
    );
  }
  // zoom lento 1,0→1,1 ou 1,1→1,0, alternando a direção
  const entra = (m.kb ?? (i % 2 ? 'out' : 'in')) === 'in';
  return (
    <Img
      src={arq(m.src)}
      style={{
        width: W,
        height: h,
        objectFit: 'cover',
        objectPosition: m.pos ?? '50% 50%',
        scale: entra ? interpolate(prog, [0, 1], [1, 1.1]) : interpolate(prog, [0, 1], [1.1, 1]),
      }}
    />
  );
};

const Painel: React.FC<{p: Plano}> = ({p}) => {
  const [y0, y1] = AREA.top.painel;
  const h = y1 - y0;
  return (
    <div style={{position: 'absolute', left: 0, top: y0, width: W, height: h, overflow: 'hidden', background: '#000'}}>
      {p.midias.map((m, i) => {
        const ate = p.midias[i + 1]?.de ?? p.ate;
        return (
          <Cena key={m.de} de={m.de} ate={ate}>
            <MidiaPainel m={m} ate={ate} h={h} i={i} />
          </Cena>
        );
      })}
    </div>
  );
};

// ---------- Mapa (#17, briefing 3.9) ----------

const Mapa: React.FC<{de: number; ate: number; h: number}> = ({de, ate, h}) => {
  const t = useT();
  const [px, py] = MAPA.pino;
  const zoom = interpolate(t, [de, ate], [1, 1.3], clamp);
  const anel = (atraso: number) => {
    const f = ((t - de + atraso) % 1.1) / 1.1;
    return {r: 40 + f * 50, o: 1 - f};
  };
  const terra = {fill: 'rgb(245,238,214)', stroke: 'rgb(40,40,40)', strokeWidth: 2, strokeLinejoin: 'round'} as const;
  return (
    <AbsoluteFill style={{background: COR.creme}}>
      <svg width={W} height={h} viewBox={`0 0 ${W} ${h}`} style={{scale: zoom, transformOrigin: `${px}px ${py}px`}}>
        <path d={MAPA.franca} {...terra} />
        <path d={MAPA.irlanda} {...terra} />
        <path d={MAPA.gb} {...terra} />
        <path d={MAPA.man} fill={COR.vermelho} stroke="rgb(40,40,40)" strokeWidth={1.5} />
        {[0, 0.55].map((a) => {
          const r = anel(a);
          return <circle key={a} cx={px} cy={py} r={r.r} fill="none" stroke={COR.amarelo} strokeWidth={5} opacity={r.o} />;
        })}
        {/* pino ao lado da ilha, para não cobrir o vermelho */}
        <circle cx={px + 44} cy={py - 30} r={14} fill={COR.amarelo} stroke="#000" strokeWidth={4} />
      </svg>
    </AbsoluteFill>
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
    <div style={{fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 38}}>Esse carro não tem ré</div>
    <div style={{fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 46}}>Você arrasta pela alça</div>
  </div>
);

const contorno = {paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,.55)'} as const;

const Numero: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const n = p.numero!;
  if (t < n.em) return null;
  // com selo: pílula amarela (70 px) colada em cima do número, tudo entre a legenda e a zona segura
  const tam = n.selo ? Math.min(190, 1500 / n.valor.length) : 220;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: ELEMENTO_TOPO - (n.selo ? 0 : 10),
        height: ZONA_SEGURA_FUNDO - ELEMENTO_TOPO + 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: COR.branco,
        fontFamily: OUTFIT,
        transformOrigin: 'center top',
        scale: pop(t, n.em, 0.6, 1.1, 0.2),
      }}
    >
      {n.selo ? (
        <div
          style={{
            height: 70,
            padding: '0 38px',
            borderRadius: 35,
            background: COR.selo,
            color: '#1a1a1a',
            fontWeight: 800,
            fontSize: 52,
            lineHeight: '70px',
            textTransform: 'uppercase',
            boxShadow: '0 4px 14px rgba(0,0,0,.35)',
          }}
        >
          {n.selo}
        </div>
      ) : null}
      <div style={{fontWeight: 800, fontSize: tam, lineHeight: 1, marginTop: n.selo ? 4 : 0, WebkitTextStroke: '12px #000', ...contorno}}>{n.valor}</div>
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

export const Peel: React.FC = () => (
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
