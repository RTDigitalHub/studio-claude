import React, {createContext, useContext} from 'react';

// Telas cheias alternam fundo azul e fundo branco; textos e ícones trocam de cor para manter o contraste.
// Na tela dividida e sobre a câmera o tema é sempre o azul (com sombra quando está sobre o vídeo).

export type NomeTema = 'azul' | 'branco' | 'camera';

export type Tema = {
  nome: NomeTema;
  fundo: string;
  texto: string; // texto principal
  suave: string; // texto secundário
  apagado: string; // estado "antes"/negativo
  linha: string; // contornos finos
  cartao: string; // fundo de cards
  destaque: string; // amarelo da marca (formas, ícones acesos)
  destaqueTexto: string; // texto em destaque: amarelo no azul; azul sobre marcador amarelo no branco
  marcador: boolean; // no branco, o destaque de texto vira marcador amarelo atrás da palavra
  recorte: string; // detalhes vazados dos ícones
  sombra: string; // sombra de elementos
};

export const TEMAS: Record<NomeTema, Tema> = {
  azul: {
    nome: 'azul',
    fundo: '#091828',
    texto: '#ffffff',
    suave: '#c3ccd8',
    apagado: '#6b7a90',
    linha: 'rgba(255,255,255,.18)',
    cartao: 'rgba(255,255,255,.05)',
    destaque: '#f7b612',
    destaqueTexto: '#f7b612',
    marcador: false,
    recorte: '#091828',
    sombra: '0 18px 50px rgba(0,0,0,.45)',
  },
  branco: {
    nome: 'branco',
    fundo: '#f4f6f9',
    texto: '#091828',
    suave: '#3c4c63',
    apagado: '#a3adbb',
    linha: 'rgba(9,24,40,.16)',
    cartao: '#ffffff',
    destaque: '#f7b612',
    destaqueTexto: '#091828',
    marcador: true,
    recorte: '#f4f6f9',
    sombra: '0 18px 44px rgba(9,24,40,.16)',
  },
  // sobre o vídeo: azul com fundo de apoio e sombra para destacar da imagem
  camera: {
    nome: 'camera',
    fundo: 'rgba(9,24,40,.82)',
    texto: '#ffffff',
    suave: '#dfe5ee',
    apagado: '#b9c3d1',
    linha: 'rgba(255,255,255,.35)',
    cartao: 'rgba(9,24,40,.82)',
    destaque: '#f7b612',
    destaqueTexto: '#f7b612',
    marcador: false,
    recorte: '#091828',
    sombra: '0 8px 26px rgba(0,0,0,.65)',
  },
};

const TemaCtx = createContext<Tema>(TEMAS.azul);
export const useTema = () => useContext(TemaCtx);
export const ComTema: React.FC<{tema: NomeTema; children: React.ReactNode}> = ({tema, children}) => (
  <TemaCtx.Provider value={TEMAS[tema]}>{children}</TemaCtx.Provider>
);

// Texto em destaque que respeita o tema (amarelo no azul, marcador amarelo no branco).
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
