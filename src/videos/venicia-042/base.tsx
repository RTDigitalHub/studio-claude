import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// 042. VENICIA 1 (sem marca; curso "Massaggio delle star", em italiano). Regras: plano aprovado em projetos/042. VENICIA 1/plano.md.
// Apenas legenda por cima do master: sem corte, sem tratamento de imagem/audio, sem tela dividida nova (a tela dividida e as tarjas ja vem no proprio video gravado).
export const FPS = 30;
export const DURACAO = 113.103991; // master intocado, ffprobe
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`042. VENICIA 1/${p}`);

export const SFPRO = "'SF Pro Display', Arial, sans-serif";

export const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('Fonte SF Pro Display (legenda)'));
  useEffect(() => {
    new FontFace('SF Pro Display', `url('${arq('fonte/SFProDisplay-Bold.otf')}')`, {weight: '700'})
      .load()
      .then((f) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
      })
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};
