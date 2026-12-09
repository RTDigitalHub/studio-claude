import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, interpolate} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import type {Feature, FeatureCollection, Geometry} from 'geojson';
import mundo from 'world-atlas/countries-50m.json';
import {
  BANNER_TOPO,
  COR,
  Cena,
  ELEMENTO_TOPO,
  EMENDA,
  Fontes,
  H,
  LEGENDA_Y,
  MONTSERRAT,
  OUTFIT,
  PALAVRAS,
  PLANOS,
  REEL,
  W,
  ZONA_SEGURA,
  arq,
  clamp,
  planoEm,
  tempo,
  useT,
  type Plano,
} from './base';
import {enquadrarRosto, enquadrarRostoVertical} from './enquadramento';

// Camadas: câmera (uma instância do master; só o contêiner muda a cada corte seco) → painel de imagem
// → elementos (banner, número, etiqueta, logo, barras) → legenda palavra por palavra.
// Sem fade, sem dissolve, sem efeito sonoro: só a voz tratada (public/audio/voz.wav, −14 LUFS).

const MASTER = REEL.master;
const CABECA = REEL.cabeca;
const COBRE = W / MASTER.w;
const PAINEL_H = H - EMENDA; // 885, igual em todo plano top

// ---------- Câmera ----------

const enquadrar = (p: Plano, t: number) => {
  if (p.lay === 'full') {
    // zoom entra rápido (0,2 s); zoom2 fecha de uma vez (corte seco) no meio do plano
    const z2 = p.zoom2 && t >= tempo(p.zoom2.em) ? p.zoom2.valor : undefined;
    const alvo = z2 ?? p.zoom ?? 1.25;
    const s = z2 ? COBRE * z2 : interpolate(t, [p.de, p.de + 0.2], [COBRE, COBRE * alvo], clamp);
    // a base da cabeça assenta logo acima da legenda (1290–1380)
    return enquadrarRostoVertical(CABECA, {
      escala: s,
      rostoBase: 1285,
      cabecaMaxY: 1290,
      videoWidth: MASTER.w,
      videoHeight: MASTER.h,
    });
  }
  // top: a cabeça inteira fica centrada na área visível (0–944 com banner, 0–1035 sem)
  const altura = p.banner ? BANNER_TOPO : EMENDA;
  return enquadrarRosto({w: W, h: altura}, CABECA, {videoWidth: MASTER.w, videoHeight: MASTER.h});
};

const Camera: React.FC = () => {
  const t = useT();
  const p = planoEm(t);
  const altura = p.lay === 'top' ? EMENDA : H;
  const q = enquadrar(p, t);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: altura, overflow: 'hidden', background: '#000'}}>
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

// ---------- Painel de imagem (sempre y 1035–1920 inteiro) ----------

const Painel: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const imp = p.impacto !== undefined ? tempo(p.impacto) : undefined;
  // impacto: tremida curta que some em 0,3 s e flash branco de 2 quadros
  const forca = imp !== undefined ? interpolate(t, [imp, imp + 0.3], [1, 0], clamp) * (t >= imp ? 1 : 0) : 0;
  const dx = forca * 14 * Math.sin(t * 95);
  const dy = forca * 10 * Math.cos(t * 83);
  const flash = imp !== undefined && t >= imp && t < imp + 2 / REEL.fps;
  return (
    <div style={{position: 'absolute', left: 0, top: EMENDA, width: W, height: PAINEL_H, overflow: 'hidden', background: '#000'}}>
      {p.barras ? (
        <Barras p={p} />
      ) : p.mapa ? (
        <Mapa p={p} />
      ) : (
        <div style={{position: 'absolute', inset: 0, translate: `${dx}px ${dy}px`, scale: forca > 0 ? 1.04 : 1}}>
          {/* o clipe já vem recortado com o assunto entre a legenda e y≈1500; 1080×886 cobre o painel de 885 */}
          <OffthreadVideo src={arq(p.clipe!)} muted style={{width: W, height: PAINEL_H, objectFit: 'cover', objectPosition: '50% 0%'}} />
        </div>
      )}
      {flash ? <div style={{position: 'absolute', inset: 0, background: '#fff'}} /> : null}
    </div>
  );
};

// ---------- Elementos ----------

const pop = (t: number, em: number, de: number, pico: number, dur: number) =>
  interpolate(t, [em, em + dur * 0.6, em + dur], [de, pico, 1], clamp);

const contorno = {paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,.55)'} as const;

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
      textAlign: 'center',
    }}
  >
    <div style={{fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 38, maxWidth: 790, whiteSpace: 'nowrap'}}>{REEL.banner?.linha1}</div>
    <div style={{fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 46, maxWidth: 810, whiteSpace: 'nowrap'}}>{REEL.banner?.linha2}</div>
  </div>
);

// Número gigante com unidade e selo opcionais. O tamanho encolhe sozinho para tudo terminar antes de y 1500.
const Numero: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const n = p.numero!;
  const em = tempo(n.em);
  if (t < em) return null;
  const seloH = n.selo ? 74 : 0;
  const unidadeH = n.unidade ? 76 : 0;
  const topo = ELEMENTO_TOPO - 10;
  const tamanho = Math.min(220, ZONA_SEGURA - topo - seloH - unidadeH - 6);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: topo,
        height: ZONA_SEGURA - topo,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: COR.branco,
        fontFamily: OUTFIT,
        transformOrigin: 'center top',
        scale: pop(t, em, 0.6, 1.1, 0.2),
      }}
    >
      {n.selo ? (
        <div
          style={{
            height: 70,
            padding: '0 34px',
            borderRadius: 35,
            background: COR.amarelo,
            color: '#141414',
            fontFamily: OUTFIT,
            fontWeight: 800,
            fontSize: 52,
            lineHeight: '70px',
            textTransform: 'uppercase',
            marginBottom: 4,
          }}
        >
          {n.selo}
        </div>
      ) : null}
      <div style={{fontWeight: 800, fontSize: tamanho, lineHeight: 1, WebkitTextStroke: '12px #000', ...contorno}}>{n.valor}</div>
      {n.unidade ? (
        <div style={{fontWeight: 700, fontSize: 70, lineHeight: 1.05, textTransform: 'uppercase', WebkitTextStroke: '8px #000', ...contorno}}>
          {n.unidade}
        </div>
      ) : null}
    </div>
  );
};

const Etiqueta: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const e = p.etiqueta!;
  const em = tempo(e.em);
  if (t < em) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 24,
        top: ELEMENTO_TOPO,
        maxWidth: 900,
        padding: '14px 26px',
        borderRadius: 40,
        background: COR.marinho,
        color: COR.branco,
        fontFamily: MONTSERRAT,
        fontWeight: 700,
        fontSize: 30,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 14px rgba(0,0,0,.35)',
        transformOrigin: 'left center',
        scale: pop(t, em, 0.85, 1.05, 0.15),
      }}
    >
      {e.texto}
    </div>
  );
};

const Logo: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const l = p.logo!;
  const em = tempo(l.em);
  if (t < em) return null;
  const largura = Math.min(400, Math.max(220, l.largura ?? 300));
  return (
    <div
      style={{
        position: 'absolute',
        left: 24,
        top: ELEMENTO_TOPO,
        width: largura,
        maxHeight: ZONA_SEGURA - ELEMENTO_TOPO - 20,
        padding: 18,
        borderRadius: 18,
        background: COR.branco,
        boxShadow: '0 4px 14px rgba(0,0,0,.35)',
        transformOrigin: 'left top',
        scale: pop(t, em, 0.6, 1.08, 0.2),
      }}
    >
      <Img src={arq(l.arquivo)} style={{width: '100%', maxHeight: 200, objectFit: 'contain', display: 'block'}} />
    </div>
  );
};

// Gráfico de barras no painel (estilo 3.10). Posições contadas do topo do painel: tudo entre 175 e 465.
const Barras: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const b = p.barras!;
  const em = tempo(b.em);
  const max = Math.max(...b.itens.map((i) => i.valor));
  const linhas = b.itens.slice(0, 2);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgb(17,24,59), rgb(36,53,113))'}}>
      {linhas.map((item, k) => {
        const topo = 175 + k * 150;
        const cresce = interpolate(t, [em + k * 0.25, em + k * 0.25 + 0.6], [0, 1], clamp);
        const largura = 80 + (920 - 80) * (item.valor / max) * cresce;
        return (
          <React.Fragment key={item.rotulo}>
            <div style={{position: 'absolute', left: 80, top: topo, color: COR.branco, fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 48, lineHeight: '58px'}}>
              {item.rotulo}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 80,
                top: topo + 64,
                width: largura - 80,
                height: 70,
                borderRadius: 8,
                background: item.destaque ? COR.barraAmarela : COR.barraCinza,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: 18,
                boxSizing: 'border-box',
                color: COR.marinho,
                fontFamily: MONTSERRAT,
                fontWeight: 800,
                fontSize: 55,
              }}
            >
              {cresce > 0.6 ? item.texto : ''}
            </div>
          </React.Fragment>
        );
      })}
      {b.frase && t >= em + 0.8 ? (
        <div
          style={{
            position: 'absolute',
            right: 60,
            top: 175 + 150 - 6,
            color: COR.barraAmarela,
            fontFamily: OUTFIT,
            fontWeight: 800,
            fontSize: 60,
            WebkitTextStroke: '6px #000',
            paintOrder: 'stroke fill',
          }}
        >
          {b.frase}
        </div>
      ) : null}
    </div>
  );
};

// Mapa no painel (estilo 3.9). Posições contadas do topo do painel (y 1035 da tela):
// rótulo em 180 (y 1215, logo abaixo da legenda) e ponta do pino em 400 (y 1435), tudo antes de 465 (y 1500).
const PAISES = feature(
  mundo as never,
  (mundo as unknown as {objects: {countries: never}}).objects.countries,
) as unknown as FeatureCollection<Geometry, {name: string}>;
const PINO_X = W / 2;
const PINO_Y = 400;

const Mapa: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const m = p.mapa!;
  const em = tempo(m.em);
  if (m.destaque && !PAISES.features.some((f) => f.properties.name === m.destaque)) {
    throw new Error(`Plano ${p.n}: país "${m.destaque}" não existe no world-atlas (use o nome em inglês, ex.: "Brazil").`);
  }
  // zoom lento de aproximação durante o plano inteiro, preso no pino
  const aproxima = interpolate(t, [p.de, p.ate], [1, 1.12], clamp);
  const escala = (W / (((m.largura ?? 30) * Math.PI) / 180)) * aproxima;
  const proj = geoMercator().center(m.pino).scale(escala).translate([PINO_X, PINO_Y]);
  const caminho = geoPath(proj);
  const visto = t >= em;
  const entra = pop(t, em, 0.4, 1.12, 0.22);
  const fade = interpolate(t, [em, em + 0.25], [0, 1], clamp);
  const anel = (atraso: number) => {
    const fase = (((t - em - atraso) % 1.2) + 1.2) % 1.2 / 1.2;
    return {r: 14 + fase * 70, opacidade: t - em < atraso ? 0 : 0.9 * (1 - fase)};
  };
  return (
    // mar azul bem claro para separar da terra creme; em zoom de cidade (largura < 10°) o país destacado
    // ganha só o contorno vermelho, senão o painel inteiro ficaria vermelho
    <div style={{position: 'absolute', inset: 0, background: 'rgb(214,228,236)'}}>
      <svg width={W} height={PAINEL_H} style={{position: 'absolute', inset: 0}}>
        {PAISES.features.map((f: Feature<Geometry, {name: string}>, i) => {
          const destaque = f.properties.name === m.destaque;
          const preenche = destaque && (m.largura ?? 30) >= 10;
          return (
            <path
              key={i}
              d={caminho(f) ?? ''}
              fill={preenche ? 'rgb(208,51,51)' : 'rgb(253,249,233)'}
              stroke={destaque && !preenche ? 'rgb(208,51,51)' : 'rgb(40,40,40)'}
              strokeWidth={destaque && !preenche ? 6 : 1.6}
              strokeLinejoin="round"
            />
          );
        })}
        {visto
          ? [0, 0.6].map((atraso) => {
              const a = anel(atraso);
              return <circle key={atraso} cx={PINO_X} cy={PINO_Y} r={a.r} fill="none" stroke="rgb(254,188,6)" strokeWidth={6} opacity={a.opacidade} />;
            })
          : null}
        {visto ? (
          <g transform={`translate(${PINO_X} ${PINO_Y}) scale(${entra})`}>
            {/* gota com a ponta em (0,0) */}
            <path
              d="M0 0 C -14 -34 -40 -52 -40 -82 A 40 40 0 1 1 40 -82 C 40 -52 14 -34 0 0 Z"
              fill="rgb(254,188,6)"
              stroke="#000"
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={-82} r={14} fill="#000" />
          </g>
        ) : null}
      </svg>
      {visto ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: W,
            top: ELEMENTO_TOPO - EMENDA,
            display: 'flex',
            justifyContent: 'center',
            opacity: fade,
          }}
        >
          <div
            style={{
              maxWidth: 820,
              padding: '12px 26px',
              borderRadius: 12,
              background: 'rgba(35,47,101,0.88)',
              color: COR.branco,
              fontFamily: MONTSERRAT,
              fontWeight: 700,
              fontSize: 32,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {m.rotulo}
          </div>
        </div>
      ) : null}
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

// Versão limpa: sem painel de imagem, sem legenda, sem banner, número, etiqueta ou logo.
// Só a câmera em tela cheia com os zooms secos e o impacto, mais a voz tratada.
export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Audio src={arq('audio/voz.wav')} />
    <Camera />
  </AbsoluteFill>
);
