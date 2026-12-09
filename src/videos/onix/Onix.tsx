import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, interpolate} from 'remotion';
import {enquadrarRosto, enquadrarRostoVertical} from '../../_shared/synchronized-split';
import {COR, Cena, Fontes, H, MASTER, MONTSERRAT, OUTFIT, W, arq, clamp, useT} from './base';
import {CABECAS_FULL, CABECA_TOP, PALAVRAS} from './dados';
import {AREA, LEGENDA_Y, PLANOS, planoEm, type Plano} from './planos';

// Camadas: câmera (uma instância do master, só o contêiner muda a cada corte seco) → painel de imagem
// → elementos (banner, número, etiqueta) → legenda palavra por palavra. Sem fade, sem dissolve
// e sem efeito sonoro: só a voz tratada (−14 LUFS).

const BANNER_TOPO = 944;
// Zona segura do Reels: nada de texto abaixo de y≈1500. Etiqueta e número ficam logo abaixo da legenda.
const ELEMENTO_TOPO = 1215; // a legenda ocupa ~1105–1195
const ZONA_SEGURA_FUNDO = 1500;
// Escala que cobre o quadro (1080/720 = 1,5).
const COBRE = W / MASTER.w;

// Posição do master no contêiner da câmera, a partir da zona da cabeça.
const enquadrar = (p: Plano, t: number) => {
  const CABECA = p.lay === 'full' ? CABECAS_FULL[p.n] : CABECA_TOP;
  if (p.lay === 'full') {
    // zoom entra rápido (0,2 s); na chamada para seguir (plano 14) ele abre para 1,1 num corte seco em "seguir".
    // Limite: a cabeça inteira cabe na largura (1050 px).
    const maxZoom = 1050 / ((CABECA.x1 - CABECA.x0) * COBRE);
    const alvo = Math.min(maxZoom, p.zoom2 && t >= p.zoom2.em ? p.zoom2.valor : (p.zoom ?? 1.25));
    const s = p.zoom2 && t >= p.zoom2.em ? COBRE * alvo : interpolate(t, [p.de, p.de + 0.2], [COBRE, COBRE * alvo], clamp);
    // a base da cabeça assenta logo acima da legenda (1290–1380)
    return enquadrarRostoVertical(CABECA, {
      escala: s,
      rostoBase: 1285,
      cabecaMaxY: 1290,
      topoMin: 0,
      canvasWidth: W,
      canvasHeight: H,
      videoWidth: MASTER.w,
      videoHeight: MASTER.h,
    });
  }
  // top: a cabeça inteira fica centrada na área visível (0–944 com banner, 0–1035 sem), na escala que cobre a largura (1,5).
  // A zona é a união do vídeo inteiro: o Alberto fica no mesmo lugar em todo plano dividido.
  const altura = p.banner ? BANNER_TOPO : AREA.top.cam[1];
  return enquadrarRosto({w: W, h: altura}, CABECA, {margem: 4, canvasWidth: MASTER.w, canvasHeight: MASTER.h});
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

const Painel: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const [y0, y1] = AREA.top.painel;
  const h = y1 - y0;
  // impacto (briefing 3.11): tremida curta que some em 0,3 s e flash branco de 2 quadros (0,067 s a 30 fps)
  const imp = p.impacto;
  const forca = imp !== undefined ? interpolate(t, [imp, imp + 0.3], [1, 0], clamp) * (t >= imp ? 1 : 0) : 0;
  const dx = forca * 14 * Math.sin(t * 95);
  const dy = forca * 10 * Math.cos(t * 83);
  const flash = imp !== undefined && t >= imp && t < imp + 0.067;
  return (
    <div style={{position: 'absolute', left: 0, top: y0, width: W, height: h, overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, translate: `${dx}px ${dy}px`, scale: forca > 0 ? 1.04 : 1}}>
        {/* o clipe já vem recortado (assunto entre a legenda e y≈1500); 1080×886, cobre o painel de 885 */}
        <OffthreadVideo src={arq(p.clipe!)} muted style={{width: W, height: h, objectFit: 'cover', objectPosition: '50% 0%'}} />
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
    <div style={{fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 38}}>Bateram 4 Onix no teste</div>
    <div style={{fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 46}}>e a porta de trás abriu</div>
  </div>
);

const contorno = {paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,.55)'} as const;

const Selo: React.FC<{texto: string}> = ({texto}) => (
  <div
    style={{
      padding: '6px 34px',
      borderRadius: 40,
      background: COR.amarelo,
      color: '#14141a',
      fontFamily: MONTSERRAT,
      fontWeight: 800,
      fontSize: 52,
      lineHeight: 1.1,
      textTransform: 'uppercase',
      boxShadow: '0 4px 14px rgba(0,0,0,.35)',
    }}
  >
    {texto}
  </div>
);

// Logo da marca num cartão branco, canto superior esquerdo do painel (briefing 3.8).
const Logo: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const {arquivo, largura, em} = p.logo!;
  if (t < em) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 24,
        top: ELEMENTO_TOPO,
        padding: '18px 26px',
        borderRadius: 18,
        background: '#fff',
        boxShadow: '0 4px 14px rgba(0,0,0,.35)',
        transformOrigin: 'left top',
        scale: pop(t, em, 0.6, 1.1, 0.2),
      }}
    >
      <Img src={arq(arquivo)} style={{width: largura, display: 'block'}} />
    </div>
  );
};

const Numero: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const n = p.numero!;
  if (t < n.em) return null;
  // número (220 px) logo abaixo da legenda e unidade (70 px) embaixo dele: tudo entre 1205 e 1500 (zona segura).
  // No plano 32, a unidade dá lugar ao selo amarelo "NOTA MÁXIMA" em "nota" (selo em cima não caberia).
  const topo = ELEMENTO_TOPO - 10;
  const trocou = n.troca && t >= n.troca.em;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: topo,
        height: ZONA_SEGURA_FUNDO - topo,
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
      {trocou ? (
        <div style={{marginTop: 4, scale: pop(t, n.troca!.em, 0.6, 1.1, 0.2)}}>
          <Selo texto={n.troca!.selo} />
        </div>
      ) : n.unidade ? (
        <div style={{marginTop: -6, fontWeight: 700, fontSize: 70, lineHeight: 1, textTransform: 'uppercase', WebkitTextStroke: '8px #000', ...contorno}}>{n.unidade}</div>
      ) : null}
    </div>
  );
};

const Etiqueta: React.FC<{p: Plano}> = ({p}) => {
  const t = useT();
  const e = p.etiqueta!;
  if (t < e.em || (e.ate !== undefined && t >= e.ate)) return null;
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

export const Onix: React.FC = () => {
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
          {p.logo ? <Logo p={p} /> : null}
        </Cena>
      ))}
      <Cena de={0} ate={PLANOS.filter((p) => p.banner).at(-1)!.ate}>
        <Banner />
      </Cena>
      <Legenda />
    </AbsoluteFill>
  );
};
