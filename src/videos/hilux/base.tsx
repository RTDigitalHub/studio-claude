import React, {createContext, useContext, useEffect, useState} from 'react';
import {Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PALAVRAS} from './dados';

// Reel 012 (Alberto Rocha): a Toyota soltou um trailer de 760 kg na Hilux elétrica, homenagem ao Top Gear de 2003. Segue marcas/Alberto Rocha/briefing-reels.md.
export const FPS = 30; // herda o master (30 fps)
export const DURACAO = 1792 / 30; // master decupado (retakes + pausas + respiros), 1792 quadros
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`012. Reel/${p}`);

// Master 720×1280.
export const MASTER = {w: 720, h: 1280};

export const COR = {
  marinho: 'rgb(35,47,101)',
  amarelo: 'rgb(255,194,14)',
  branco: '#ffffff',
};

export const OUTFIT = "'Outfit', Arial, sans-serif";
export const MONTSERRAT = "'Montserrat', Arial, sans-serif";

// Fontes estáticas (a variável sai fina em ferramentas que não escolhem o peso).
const FONTES: [string, string, string][] = [
  ['Outfit', 'fonte/outfit-700.ttf', '700'],
  ['Outfit', 'fonte/outfit-800.ttf', '800'],
  ['Montserrat', 'fonte/montserrat-700.ttf', '700'],
  ['Montserrat', 'fonte/montserrat-800.ttf', '800'],
];

export const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('Fontes Outfit/Montserrat'));
  useEffect(() => {
    Promise.all(
      FONTES.map(([familia, arquivo, peso]) =>
        new FontFace(familia, `url('${arq(arquivo)}')`, {weight: peso}).load().then((f) => {
          (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
        }),
      ),
    )
      .then(() => continueRender(h))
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

// Início exato da palavra falada mais perto de `perto` segundos. Todo gatilho passa por aqui.
export const w = (texto: string, perto: number): number => {
  const alvo = norm(texto);
  let melhor = -1;
  let dist = Infinity;
  PALAVRAS.forEach(([p, s], i) => {
    if (norm(p) === alvo && Math.abs(s - perto) < dist) {
      dist = Math.abs(s - perto);
      melhor = i;
    }
  });
  if (melhor < 0 || dist > 3) throw new Error(`Palavra "${texto}" não encontrada perto de ${perto}s.`);
  return PALAVRAS[melhor][1];
};

// Dentro de uma <Cena>, o quadro é relativo; o contexto devolve o tempo do master.
const DeslocCtx = createContext(0);

// `de` e `ate` são sempre tempos do master, mesmo dentro de outra <Cena>.
export const Cena: React.FC<{de: number; ate: number; children: React.ReactNode}> = ({de, ate, children}) => {
  const {fps} = useVideoConfig();
  const pai = useContext(DeslocCtx);
  return (
    // Início e fim arredondados cada um no seu quadro: arredondar a duração deixava 1 quadro preto entre cenas vizinhas.
    <Sequence from={Math.round(de * fps) - Math.round(pai * fps)} durationInFrames={Math.max(1, Math.round(ate * fps) - Math.round(de * fps))} premountFor={fps}>
      <DeslocCtx.Provider value={Math.round(de * fps) / fps}>{children}</DeslocCtx.Provider>
    </Sequence>
  );
};

export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps + useContext(DeslocCtx);
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
