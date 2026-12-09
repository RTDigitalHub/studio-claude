import type React from 'react';
import type {Layout} from './camera';
import {EMENDAS} from './dados';

export type CenaDef = {
  de: number;
  ate: number;
  lay: Layout;
  tema?: 'azul' | 'branco'; // só para tela cheia (C)
  semLegenda?: boolean; // quando o próprio texto da cena já é a fala
  el?: (de: number, ate: number) => React.ReactNode;
};

// Limite de cena na emenda do corte mais próxima (até 0,45 s), para a troca de layout cair num corte.
export const e = (t: number): number => {
  let melhor = t;
  let dist = 0.45;
  for (const x of EMENDAS) {
    const d = Math.abs(x - t);
    if (d < dist) {
      dist = d;
      melhor = x;
    }
  }
  return melhor;
};
