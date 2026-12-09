import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {COR, Cena, Fontes, INICIO_B, useT} from './base';
import {Camera, Legenda, criarEstado, type Trilha} from './camera';
import {CENAS} from './cenas';
import {FundoCheio} from './pecas';

// VSL 4 (Euber Lisboa, Entrevista de Sucesso, versão de entrada) em vertical 1080×1920 (plano.md).
// Versão A: master A inteiro, com a Nova lead do Meeting. Versão B: o mesmo master a partir do quadro 736
// (quadros idênticos ao master B, conferido); o render final leva o áudio do master B.
// Camadas: câmera (uma instância do master) + painel → fundo branco das telas cheias claras
// → animações da cena → legenda.

const TRILHA: Trilha = CENAS.map((c) => [c.de, c.lay]);
const OCULTA: [number, number][] = CENAS.filter((c) => c.semLegenda).map((c) => [c.de, c.ate]);
const estadoEm = criarEstado(TRILHA);
const branca = (i: number) => i >= 0 && i < CENAS.length && CENAS[i].lay === 'C' && CENAS[i].tema === 'branco';

export const Vsl4A: React.FC = () => {
  const t = useT();
  const estado = useMemo(() => estadoEm(t), [t]);
  const atual = CENAS.findIndex((c) => t >= c.de && t < c.ate);
  const claro = branca(atual) && (branca(atual - 1) || t > CENAS[atual].de + 0.45) ? 1 : 0;
  return (
    <AbsoluteFill style={{background: COR.fundo}}>
      <Fontes />
      <Camera estado={estado} />
      {CENAS.map((c, i) =>
        branca(i) ? (
          <Cena key={`f${c.de}`} de={c.de} ate={c.ate + (branca(i + 1) ? 0.05 : 0)}>
            <FundoCheio tema="branco" de={c.de} ate={branca(i + 1) ? c.ate + 1 : c.ate} entrada={!branca(i - 1)} />
          </Cena>
        ) : null,
      )}
      {CENAS.filter((c) => c.el).map((c) => (
        <Cena key={c.de} de={c.de} ate={c.ate}>
          {c.el!(c.de, c.ate)}
        </Cena>
      ))}
      <Legenda estado={estado} oculta={OCULTA} claro={claro} />
    </AbsoluteFill>
  );
};

export const Vsl4B: React.FC = () => (
  <Sequence from={-INICIO_B}>
    <Vsl4A />
  </Sequence>
);
