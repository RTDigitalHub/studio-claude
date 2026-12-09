import type {ZonaRosto} from '../../_shared/synchronized-split';
import {DURACAO, FPS, w} from './base';
import {DUR_CLIPE} from './duracoes';

// Layouts do briefing (3.2). Tela dividida é sempre Alberto em cima (top): Alberto 0–1035, imagem 1035–1920.
// full: Alberto em tela cheia.
export type Layout = 'top' | 'full';

export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3).
export const LEGENDA_Y = {topBanner: 1160, top: 1150, full: 1335};

// Zona da cabeça no master (720×1280): caixa do rosto a cada 0,5 s + 22% acima, 14% abaixo, 6% dos lados
// (projetos/037. Alberto FBE6/frames/rosto.json, 142/142 amostras). Ele se inclina e gesticula muito,
// bem mais nos trechos em full do que no top — por isso a união é por GRUPO de planos (top; e, dentro do
// full, cta-seguir antes/depois do corte, o meio, o "Pasmem!" e o trecho final), não uma caixa só pro vídeo
// inteiro (senão o zoom teria que ficar quase sem zoom algum pra não cortar a cabeça nos extremos).
export const CABECA_TOP: ZonaRosto = {x0: 110, y0: 261, x1: 681, y1: 812};
export const CABECA_CTA_A: ZonaRosto = {x0: 33, y0: 285, x1: 641, y1: 824}; // antes de "seguir"
export const CABECA_CTA_B: ZonaRosto = {x0: 248, y0: 282, x1: 707, y1: 782}; // depois de "seguir" (corte pra mais aberto)
export const CABECA_MEIO: ZonaRosto = {x0: 71, y0: 259, x1: 636, y1: 872};
export const CABECA_ENFASE: ZonaRosto = {x0: 161, y0: 272, x1: 584, y1: 785}; // "Pasmem!" — só 1 amostra, escala mais conservadora
export const CABECA_FINAL: ZonaRosto = {x0: 68, y0: 257, x1: 682, y1: 859};

export type Midia = {de: number; src: string};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  midias: Midia[];
  banner?: boolean;
  etiqueta?: {texto: string; em: number};
  numero?: {valor: string; unidade?: string; em: number};
  impacto?: number;
  // Só para lay 'full': zona da cabeça e escala deste grupo de planos (ver nota acima).
  cabecaFull?: ZonaRosto;
  escalaFull?: number;
};

const v = (de: number, n: string): Midia => ({de, src: `broll/clipes/${n}.mp4`});
const FULL = (n: string, de: number, ate: number, cabecaFull: ZonaRosto, escalaFull: number): Plano => ({
  n,
  de,
  ate,
  lay: 'full',
  midias: [],
  cabecaFull,
  escalaFull,
});

export const PLANOS: Plano[] = [
  {
    n: '1',
    de: 0,
    ate: w('mas', 2.84),
    lay: 'top',
    banner: true,
    impacto: w('pula', 0.72),
    midias: [v(0, '01_aproximacao_caminhao')],
  },
  {
    n: '2',
    de: w('mas', 2.84),
    ate: w('E', 4.94),
    lay: 'top',
    banner: true,
    midias: [v(w('mas', 2.84), '02_salto_caminhao')],
  },
  FULL('3a', w('E', 4.94), w('seguir', 9.24), CABECA_CTA_A, 1.6),
  FULL('3b', w('seguir', 9.24), w('O', 10.68), CABECA_CTA_B, 1.5),
  {
    n: '4',
    de: w('O', 10.68),
    ate: w('saltou', 14.36),
    lay: 'top',
    etiqueta: {texto: 'Tesla Roadster', em: w('Roadster', 11.28)},
    midias: [v(w('O', 10.68), '04_rampa_subida')],
  },
  {
    n: '5a',
    de: w('saltou', 14.36),
    ate: w('por', 15.88),
    lay: 'top',
    midias: [v(w('saltou', 14.36), '05a_loop_ar')],
  },
  {
    n: '5b',
    de: w('por', 15.88),
    ate: w('E', 18.22),
    lay: 'top',
    midias: [v(w('por', 15.88), '05b_fileira_teslas')],
  },
  FULL('6', w('E', 18.22), w('São', 23.08), CABECA_MEIO, 1.65),
  {
    n: '8',
    de: w('São', 23.08),
    ate: w('10', 26.6),
    lay: 'top',
    numero: {valor: '600', unidade: 'LITROS', em: w('600', 23.52)},
    midias: [v(w('São', 23.08), '08_fumaca_decolagem')],
  },
  {
    n: '9',
    de: w('10', 26.6),
    ate: w('8', 29.9),
    lay: 'top',
    numero: {valor: '10', unidade: 'BICOS', em: w('10', 26.6)},
    midias: [v(w('10', 26.6), '09_jato_ar_close')],
  },
  {
    n: '10',
    de: w('8', 29.9),
    ate: w('Resultado', 32.0),
    lay: 'top',
    numero: {valor: '8', unidade: 'TONELADAS', em: w('8', 29.9)},
    midias: [v(w('8', 29.9), '10_jato_ar_fim')],
  },
  {
    n: '11',
    de: w('Resultado', 32.0),
    ate: w('km/h', 34.26),
    lay: 'top',
    numero: {valor: '97', unidade: 'KM/H', em: w('97', 33.42)},
    midias: [v(w('Resultado', 32.0), '11_burnout_lancamento')],
  },
  {
    n: '12',
    de: w('km/h', 34.26),
    ate: w('Pasmem!', 39.44),
    lay: 'top',
    numero: {valor: '0,81', unidade: 'SEGUNDOS', em: w('0,81', 35.86)},
    midias: [v(w('km/h', 34.26), '12_nuvem_final')],
  },
  FULL('13', w('Pasmem!', 39.44), w('O', 40.22), CABECA_ENFASE, 1.7),
  FULL('14', w('O', 40.22), DURACAO, CABECA_FINAL, 1.55),
];

// Velocidade do clipe: 1, ou um pouco mais lenta quando o trecho real é mais curto que a fala
// (só B-roll, nunca o master). Abaixo de 0,7 o plano precisa de outro clipe: erro cedo, nada de quadro preto.
export const velocidade = (src: string, de: number, ate: number) => {
  const nome = src.replace(/^.*\//, '').replace(/\.mp4$/, '');
  const dur = DUR_CLIPE[nome];
  if (dur === undefined) throw new Error(`Clipe sem duração: ${nome}`);
  const vel = Math.min(1, (dur - 0.05) / (ate - de));
  if (vel < 0.7) throw new Error(`Clipe ${nome} curto demais para ${(ate - de).toFixed(2)} s (vel ${vel.toFixed(2)}).`);
  return vel;
};

// Compara em quadros, arredondados como na <Cena>.
const q = (s: number) => Math.round(s * FPS);
export const planoEm = (t: number) => {
  const f = Math.round(t * FPS);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};
