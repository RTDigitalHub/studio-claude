import React, {createContext, useContext, useEffect, useState} from 'react';
import {Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PALAVRAS} from './dados';

export const FPS = 30;
export const DURACAO = 753.033; // master cortado (decupagem v2 de 23/10: volta "a seguir do seu laboratório" em 4:44), 22.591 quadros
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`005. VSL5/${p}`);

export const COR = {
  fundo: '#091828',
  painel: '#10243d',
  painel2: '#163052',
  amarelo: '#f7b612',
  branco: '#ffffff',
  apagado: '#6b7a90',
  linha: 'rgba(255,255,255,.18)',
};
export const FONTE = "'Cal Sans', 'Helvetica Neue', Arial, sans-serif";

// Margens seguras pedidas: cabeça ≤ 1074, conteúdo ≤ 1425; topo livre assumido em 200.
export const SEGURO = {topo: 200, cabeca: 1074, base: 1425};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const suave = Easing.inOut(Easing.cubic);

export const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('Cal Sans'));
  useEffect(() => {
    const fonte = new FontFace('Cal Sans', `url('${arq('fonte/CalSans-Regular.ttf')}')`);
    fonte
      .load()
      .then((f) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};

// ---------- Tempo pela fala ----------

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, '');

// Início exato da palavra (ou sequência de palavras) falada mais perto de `perto` segundos.
// Todo gatilho passa por aqui: o conteúdo nunca aparece antes de ser dito.
export const w = (texto: string, perto: number): number => {
  const alvo = norm(texto).split(' ').filter(Boolean);
  let melhor = -1;
  let dist = Infinity;
  for (let i = 0; i + alvo.length <= PALAVRAS.length; i++) {
    let ok = true;
    for (let k = 0; k < alvo.length; k++) {
      if (norm(PALAVRAS[i + k][0]) !== alvo[k]) {
        ok = false;
        break;
      }
    }
    if (ok && Math.abs(PALAVRAS[i][1] - perto) < dist) {
      dist = Math.abs(PALAVRAS[i][1] - perto);
      melhor = i;
    }
  }
  if (melhor < 0 || dist > 6) throw new Error(`Palavra "${texto}" não encontrada perto de ${perto}s.`);
  return PALAVRAS[melhor][1];
};

// Dentro de uma <Cena>, o quadro do Remotion é relativo; o contexto devolve o tempo do master.
const DeslocCtx = createContext(0);

export const Cena: React.FC<{de: number; ate: number; children: React.ReactNode}> = ({de, ate, children}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round(de * fps)} durationInFrames={Math.max(1, Math.round(ate * fps) - Math.round(de * fps))} premountFor={fps}>
      <DeslocCtx.Provider value={Math.round(de * fps) / fps}>{children}</DeslocCtx.Provider>
    </Sequence>
  );
};

// Tempo do master em segundos, dentro ou fora de uma <Cena>.
export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps + useContext(DeslocCtx);
};

// 0 → 1 a partir de `em`, com curva suave.
export const useEm = (em: number, dur = 0.5) => {
  const t = useT();
  return interpolate(t, [em, em + dur], [0, 1], {...clamp, easing: suave});
};

// Mola sem quique, a partir de `em`.
export const useMola = (em: number, damping = 18) => {
  const t = useT();
  const {fps} = useVideoConfig();
  return spring({frame: Math.max(0, (t - em) * fps), fps, config: {damping, stiffness: 140}});
};

// Saída da cena: 1 até `ate - dur`, 0 em `ate`.
export const useSai = (ate: number, dur = 0.35) => {
  const t = useT();
  return interpolate(t, [ate - dur, ate], [1, 0], {...clamp, easing: suave});
};
