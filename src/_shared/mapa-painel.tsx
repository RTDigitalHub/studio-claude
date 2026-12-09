import React from 'react';
import {interpolate} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import type {Feature, FeatureCollection, Geometry} from 'geojson';
import mundo from 'world-atlas/countries-50m.json';

// Mapa do painel de baixo dos reels do Alberto (marcas/Alberto Rocha/briefing-reels.md, 3.9).
// Uso: dentro do painel (o contêiner de 1080×885 que começa em y 1035), passando o tempo atual `t`
// no mesmo relógio de `de`, `ate` e `em` (segundos do master):
//
//   <MapaPainel t={t} de={plano.de} ate={plano.ate} em={w('Atacama', 1.1)}
//     pino={[-69.2, -23.9]} rotulo="Deserto do Atacama · Chile" destaque="Chile" largura={40} />
//
// Posições fixas na tela: rótulo em y≈1215 (logo abaixo da legenda) e ponta do pino em y≈1435,
// tudo antes de y 1500 (zona segura do Reels). O rótulo cabe em 820 px, longe da coluna de botões.

const PAISES = feature(
  mundo as never,
  (mundo as unknown as {objects: {countries: never}}).objects.countries,
) as unknown as FeatureCollection<Geometry, {name: string}>;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const COR = {
  terra: 'rgb(253,249,233)',
  mar: 'rgb(214,228,236)',
  contorno: 'rgb(40,40,40)',
  destino: 'rgb(208,51,51)',
  pino: 'rgb(254,188,6)',
  rotulo: 'rgba(35,47,101,0.88)',
};

export type MapaPainelProps = {
  t: number; // tempo atual, no mesmo relógio de de/ate/em
  de: number; // início do plano: o mapa já aparece aqui (o painel nunca fica vazio)
  ate: number; // fim do plano: o zoom lento vai até aqui
  em: number; // palavra do lugar: pino e rótulo entram aqui
  pino: [number, number]; // [longitude, latitude]
  rotulo: string; // curto (≈38 caracteres), sai em caixa alta
  destaque?: string; // país em vermelho, nome em inglês do world-atlas ("Brazil", "United States of America")
  largura?: number; // graus de longitude visíveis: ≈40 continente, 30 país (padrão), 6–10 região, 2–4 cidade
  largura_px?: number; // largura do painel (padrão 1080)
  altura_px?: number; // altura do painel (padrão 885)
  topoPainel?: number; // y da tela onde o painel começa (padrão 1035, a emenda)
  fonte?: string; // família do rótulo (padrão Montserrat, carregada pelo reel)
};

export const MapaPainel: React.FC<MapaPainelProps> = ({
  t,
  de,
  ate,
  em,
  pino,
  rotulo,
  destaque,
  largura = 30,
  largura_px = 1080,
  altura_px = 885,
  topoPainel = 1035,
  fonte = "'Montserrat', Arial, sans-serif",
}) => {
  if (destaque && !PAISES.features.some((f) => f.properties.name === destaque)) {
    throw new Error(`MapaPainel: país "${destaque}" não existe no world-atlas (use o nome em inglês, ex.: "Brazil").`);
  }
  const pinoX = largura_px / 2;
  const pinoY = 1435 - topoPainel;
  const rotuloY = 1215 - topoPainel;

  // zoom lento de aproximação durante o plano inteiro, preso no pino
  const aproxima = interpolate(t, [de, ate], [1, 1.12], clamp);
  const escala = (largura_px / ((largura * Math.PI) / 180)) * aproxima;
  const caminho = geoPath(geoMercator().center(pino).scale(escala).translate([pinoX, pinoY]));

  const visto = t >= em;
  const entra = interpolate(t, [em, em + 0.13, em + 0.22], [0.4, 1.12, 1], clamp);
  const fade = interpolate(t, [em, em + 0.25], [0, 1], clamp);
  const anel = (atraso: number) => {
    const fase = ((((t - em - atraso) % 1.2) + 1.2) % 1.2) / 1.2;
    return {r: 14 + fase * 70, opacidade: t - em < atraso ? 0 : 0.9 * (1 - fase)};
  };
  // em zoom de cidade o país destacado ganha só o contorno, senão o painel inteiro ficaria vermelho
  const preencheDestaque = largura >= 10;

  return (
    <div style={{position: 'absolute', inset: 0, background: COR.mar, overflow: 'hidden'}}>
      <svg width={largura_px} height={altura_px} style={{position: 'absolute', inset: 0}}>
        {PAISES.features.map((f: Feature<Geometry, {name: string}>, i) => {
          const ehDestaque = f.properties.name === destaque;
          const preenche = ehDestaque && preencheDestaque;
          const contornoVermelho = ehDestaque && !preencheDestaque;
          return (
            <path
              key={i}
              d={caminho(f) ?? ''}
              fill={preenche ? COR.destino : COR.terra}
              stroke={contornoVermelho ? COR.destino : COR.contorno}
              strokeWidth={contornoVermelho ? 6 : 1.6}
              strokeLinejoin="round"
            />
          );
        })}
        {visto
          ? [0, 0.6].map((atraso) => {
              const a = anel(atraso);
              return <circle key={atraso} cx={pinoX} cy={pinoY} r={a.r} fill="none" stroke={COR.pino} strokeWidth={6} opacity={a.opacidade} />;
            })
          : null}
        {visto ? (
          <g transform={`translate(${pinoX} ${pinoY}) scale(${entra})`}>
            {/* gota com a ponta em (0,0) */}
            <path
              d="M0 0 C -14 -34 -40 -52 -40 -82 A 40 40 0 1 1 40 -82 C 40 -52 14 -34 0 0 Z"
              fill={COR.pino}
              stroke="#000"
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={-82} r={14} fill="#000" />
          </g>
        ) : null}
      </svg>
      {visto ? (
        <div style={{position: 'absolute', left: 0, width: largura_px, top: rotuloY, display: 'flex', justifyContent: 'center', opacity: fade}}>
          <div
            style={{
              maxWidth: 820,
              padding: '12px 26px',
              borderRadius: 12,
              background: COR.rotulo,
              color: '#fff',
              fontFamily: fonte,
              fontWeight: 700,
              fontSize: 32,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {rotulo}
          </div>
        </div>
      ) : null}
    </div>
  );
};
