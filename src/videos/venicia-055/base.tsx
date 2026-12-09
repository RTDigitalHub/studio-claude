import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// 055. VENICIA C0314 2 (400ms) (anuncio 1 de 5, decupado de C0314.MP4 bruto horizontal).
// Abertura em tela cheia (2,5s) antes de abrir o painel dividido (ver Venicia.tsx: escala e offset
// recalculados quadro a quadro para cobrir a altura ATUAL do painel, com clamp do offset).
export const FPS = 50;
export const DURACAO = 113.780;
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`055. VENICIA C0314 2 (400ms)/${p}`);

export const SFPRO = "'TA Modern Times', Arial, sans-serif";

export const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('Fonte TA Modern Times (legenda Venícia)'));
  useEffect(() => {
    new FontFace('TA Modern Times', `url('${arq('fonte/TA-ModernTimes-RoundedExtraLight.otf')}')`, {weight: '400'})
      .load()
      .then((f) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
      })
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};
