import React, {createContext, useContext, useEffect, useState} from 'react';
import {Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PALAVRAS} from './dados';

// 041. Juh 1866 (Juh Araújo, vídeo próprio — não corresponde a nenhum anúncio de copy-anuncios.md).
// Regras: marcas/Juh Araújo/identidade.md; plano aprovado em projetos/041. Juh 1866/plano.md. Sem tarjas.
export const FPS = 30;
export const DURACAO = 2830 / 30; // master decupado, 94,32 s
export const W = 1080;
export const H = 1920;
export const arq = (p: string) => staticFile(`041. Juh 1866/${p}`);

// Master 2160×3840 (iPhone, vertical nativo).
export const MASTER = {w: 2160, h: 3840};

export const COR = {
  branco: '#ffffff',
  preto: '#000000',
};

export const SFPRO = "'SF Pro Display', Arial, sans-serif";

const FONTES: [string, string, string][] = [['SF Pro Display', 'fonte/SFProDisplay-Bold.otf', '700']];

export const Fontes: React.FC = () => {
  const [h] = useState(() => delayRender('Fonte SF Pro'));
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
  if (melhor < 0 || dist > 0.5) throw new Error(`Palavra "${texto}" não encontrada perto de ${perto}s.`);
  return PALAVRAS[melhor][1];
};

const DeslocCtx = createContext(0);

// `de` e `ate` são tempos do master; início e fim arredondados cada um no seu quadro (sem quadro preto entre cenas).
export const Cena: React.FC<{de: number; ate: number; children: React.ReactNode}> = ({de, ate, children}) => {
  const {fps} = useVideoConfig();
  const pai = useContext(DeslocCtx);
  return (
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
