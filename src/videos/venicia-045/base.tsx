import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// 045. VENICIA MULTI 1 (anuncio 1 de 5, decupado de C0307.MP4 bruto horizontal).
// Teste: tela dividida construida aqui (ao contrario do 042/044, que ja vinham prontos no master).
// Venicia em cima (enquadrada do bruto horizontal), espaco em baixo para inserir video de massagem manualmente.
export const FPS = 50;
export const DURACAO = 112.14; // master decupado, ffprobe
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`045. VENICIA MULTI 1/${p}`);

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
