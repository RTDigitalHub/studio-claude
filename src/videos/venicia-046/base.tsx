import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// 046. VENICIA MULTI 2 (anuncio 2 de 5, decupado de C0307.MP4 bruto horizontal).
export const FPS = 50;
export const DURACAO = 145.86; // master decupado, ffprobe
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`046. VENICIA MULTI 2/${p}`);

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
