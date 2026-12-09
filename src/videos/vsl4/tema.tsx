import React, {createContext, useContext} from 'react';

// Telas cheias alternam fundo preto e fundo branco; textos e ícones trocam de cor para manter o contraste.
// Na tela dividida e sobre a câmera o tema é sempre o preto (com sombra quando está sobre o vídeo).
// VSL4: na Nova lead (só na versão A) a paleta é a do Meeting: o preto vira azul-marinho e o branco ganha texto azul.

export type NomeTema = 'preto' | 'branco' | 'camera';

export type Tema = {
  nome: NomeTema;
  fundo: string;
  texto: string; // texto principal
  suave: string; // texto secundário
  apagado: string; // estado "antes"/negativo
  linha: string; // contornos finos
  cartao: string; // fundo de cards
  destaque: string; // amarelo da marca (formas, ícones acesos)
  destaqueTexto: string; // texto em destaque: amarelo no preto; preto sobre marcador amarelo no branco
  marcador: boolean; // no branco, o destaque de texto vira marcador amarelo atrás da palavra
  recorte: string; // detalhes vazados dos ícones
  sombra: string; // sombra de elementos
};

export const TEMAS: Record<NomeTema, Tema> = {
  preto: {
    nome: 'preto',
    fundo: '#0b0b0c',
    texto: '#ffffff',
    suave: '#c9c9cc',
    apagado: '#6e6e74',
    linha: 'rgba(255,255,255,.18)',
    cartao: 'rgba(255,255,255,.05)',
    destaque: '#f7b612',
    destaqueTexto: '#f7b612',
    marcador: false,
    recorte: '#0b0b0c',
    sombra: '0 18px 50px rgba(0,0,0,.45)',
  },
  branco: {
    nome: 'branco',
    fundo: '#f5f5f6',
    texto: '#0b0b0c',
    suave: '#3d3d42',
    apagado: '#a8a8ae',
    linha: 'rgba(11,11,12,.16)',
    cartao: '#ffffff',
    destaque: '#f7b612',
    destaqueTexto: '#0b0b0c',
    marcador: true,
    recorte: '#f5f5f6',
    sombra: '0 18px 44px rgba(11,11,12,.16)',
  },
  // sobre o vídeo: preto com fundo de apoio e sombra para destacar da imagem
  camera: {
    nome: 'camera',
    fundo: 'rgba(11,11,12,.82)',
    texto: '#ffffff',
    suave: '#e4e4e6',
    apagado: '#bcbcc0',
    linha: 'rgba(255,255,255,.35)',
    cartao: 'rgba(11,11,12,.82)',
    destaque: '#f7b612',
    destaqueTexto: '#f7b612',
    marcador: false,
    recorte: '#0b0b0c',
    sombra: '0 8px 26px rgba(0,0,0,.65)',
  },
};

// Paleta do Meeting (identidade da marca), com os mesmos papéis dos temas acima.
export const TEMAS_MEETING: Record<NomeTema, Tema> = {
  preto: {
    ...TEMAS.preto,
    fundo: '#091828',
    suave: '#c3ccd8',
    apagado: '#6b7a90',
    recorte: '#091828',
  },
  branco: {
    ...TEMAS.branco,
    fundo: '#eef1f6',
    texto: '#091828',
    suave: '#3c4c63',
    apagado: '#a3adbb',
    linha: 'rgba(9,24,40,.16)',
    destaqueTexto: '#091828',
    recorte: '#eef1f6',
    sombra: '0 18px 44px rgba(9,24,40,.16)',
  },
  camera: {
    ...TEMAS.camera,
    fundo: 'rgba(9,24,40,.82)',
    suave: '#e4e8ef',
    apagado: '#b8c2d0',
    cartao: 'rgba(9,24,40,.82)',
    recorte: '#091828',
  },
};

export type Paleta = 'meeting' | 'entrevista';
export const PaletaCtx = createContext<Paleta>('entrevista');
export const usePaleta = () => useContext(PaletaCtx);

const TemaCtx = createContext<Tema>(TEMAS.preto);
export const useTema = () => useContext(TemaCtx);
export const ComTema: React.FC<{tema: NomeTema; children: React.ReactNode}> = ({tema, children}) => {
  const paleta = usePaleta();
  return <TemaCtx.Provider value={(paleta === 'meeting' ? TEMAS_MEETING : TEMAS)[tema]}>{children}</TemaCtx.Provider>;
};

// Texto em destaque que respeita o tema (amarelo no preto, marcador amarelo no branco).
export const Destaque: React.FC<{children: React.ReactNode; k?: number}> = ({children, k = 1}) => {
  const tm = useTema();
  if (!tm.marcador) return <span style={{color: tm.destaqueTexto}}>{children}</span>;
  return (
    <span
      style={{
        color: tm.destaqueTexto,
        backgroundImage: `linear-gradient(${tm.destaque}, ${tm.destaque})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '0 85%',
        backgroundSize: `${k * 100}% 42%`,
        padding: '0 6px',
      }}
    >
      {children}
    </span>
  );
};
