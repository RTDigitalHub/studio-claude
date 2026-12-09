import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {LEGENDA} from './dados';

// VSL 6 (projetos/006. VSL): master = 1ª + 2ª parte unidas, vertical 1080×1920, já editado.
// Só entra a legenda (3 palavras por vez, sem efeito) e, na abertura, a tipografia
// "a melhor oferta da história" em cima da cabeça, com a expert recortada por cima do texto.
// Camadas: vídeo → tipografia → recorte da expert → legenda.

export const FPS = 30;
export const DURACAO = 917.213; // master.mp4 (917,213 s)
const arq = (p: string) => staticFile(`006. VSL/${p}`);
const FAMILIA = 'SF Pro Display';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('SF Pro Display'));
  useEffect(() => {
    const pesos: [string, string][] = [
      ['400', 'fonte/SFProDisplay-Regular.otf'],
      ['500', 'fonte/SFProDisplay-Medium.otf'],
      ['700', 'fonte/SFProDisplay-Bold.otf'],
    ];
    Promise.all(
      pesos.map(([peso, p]) =>
        new FontFace(FAMILIA, `url('${arq(p)}')`, {weight: peso}).load().then((f) => {
          (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
        }),
      ),
    )
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};

// ---------- Abertura: tipografia atrás da cabeça ----------

// Zoom de 1,57 s a 1,90 s; corte para a próxima cena no quadro 113 (3,767 s).
// Recorte da expert em projetos/006. VSL/recorte/q040.png … q112.png (mesmos quadros do master).
const CORTE = 113;
const RECORTE = {de: 40, ate: 112};

// Linhas como nos exemplos de pints/: pequenas em Regular, grandes em Bold. y = linha de base.
// Cada palavra entra no início em que é dita (palavras.json).
const LINHAS: {y: number; palavras: {texto: string; peso: 400 | 700; tam: number; em: number}[]}[] = [
  {y: 250, palavras: [{texto: 'a melhor', peso: 400, tam: 92, em: 1.64}]},
  {y: 440, palavras: [{texto: 'oferta', peso: 700, tam: 250, em: 2.18}]},
  {
    y: 585,
    palavras: [
      {texto: 'da', peso: 400, tam: 92, em: 2.98},
      {texto: 'história.', peso: 700, tam: 190, em: 3.14},
    ],
  },
];
const CENTRO_X = 545;

const Abertura: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame >= CORTE) return null;
  const t = frame / fps;
  return (
    <svg
      width={1080}
      height={1920}
      style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 14px rgba(40,20,10,.35))'}}
    >
      {LINHAS.map((linha) => {
        const ini = linha.palavras[0].em;
        const sobe = interpolate(t, [ini, ini + 6 / fps], [20, 0], {...clamp, easing: Easing.out(Easing.cubic)});
        return (
          <text
            key={linha.y}
            x={CENTRO_X}
            y={linha.y + sobe}
            textAnchor="middle"
            fill="#ffffff"
            fontFamily={FAMILIA}
            style={{whiteSpace: 'pre'}}
          >
            {linha.palavras.map((p, i) => (
              <tspan
                key={p.texto}
                fontWeight={p.peso}
                fontSize={p.tam}
                dx={i > 0 ? 22 : 0}
                opacity={interpolate(t, [p.em, p.em + 6 / fps], [0, 1], clamp)}
              >
                {p.texto}
              </tspan>
            ))}
          </text>
        );
      })}
    </svg>
  );
};

const PRIMEIRA_PALAVRA = Math.floor(1.64 * FPS);

const RecorteExpert: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < Math.max(RECORTE.de, PRIMEIRA_PALAVRA) || frame > RECORTE.ate) return null;
  const q = String(frame).padStart(3, '0');
  return <Img src={arq(`recorte/q${q}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};

// ---------- Legenda: 3 palavras por vez, sem efeito ----------

// Altura padrão: peito (topo em y = 1090). Na cena do preço (681,03–689,80 s) a câmera sobe e a faixa
// preta "Black / Salão Milionário" ocupa essa altura: a legenda sobe para o alto do peito.
const ALTURA_PADRAO = 1090;
const ALTURAS: {de: number; ate: number; top: number}[] = [{de: 681.03, ate: 689.8, top: 930}];

const Legenda: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const atual = LEGENDA.find(([, ini, fim]) => t >= ini && t < fim);
  if (!atual) return null;
  const top = ALTURAS.find((a) => t >= a.de && t < a.ate)?.top ?? ALTURA_PADRAO;
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        right: 80,
        top,
        textAlign: 'center',
        fontFamily: FAMILIA,
        fontWeight: 500,
        fontSize: 44,
        lineHeight: 1.2,
        color: '#ffffff',
        textShadow: '0 2px 10px rgba(0,0,0,.45), 0 1px 2px rgba(0,0,0,.35)',
      }}
    >
      {atual[0]}
    </div>
  );
};

export const Vsl6: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <OffthreadVideo src={arq('video/master.mp4')} style={{width: '100%', height: '100%'}} />
    <Abertura />
    <RecorteExpert />
    <Legenda />
  </AbsoluteFill>
);
