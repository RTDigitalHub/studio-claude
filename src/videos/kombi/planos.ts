import {DURACAO, w} from './base';

// Layouts do briefing (3.2). Tela dividida é sempre Alberto em cima (top): Alberto 0–1035, imagem 1035–1920.
// full: Alberto em tela cheia, zoom ≈1,3 (olhos em y≈760).
export type Layout = 'top' | 'full';

export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3).
export const LEGENDA_Y = {topBanner: 1160, top: 1150, full: 1335};

export type Midia =
  | {de: number; tipo: 'img'; src: string; kb?: 'in' | 'out'; pos?: string}
  | {de: number; tipo: 'video'; src: string; inicio?: number; pos?: string}
  | {de: number; tipo: 'barras'};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  // Zona da cabeça [x0, y0, x1, y1] no master: união das caixas a cada 0,5 s dentro do plano (frames/zonas_por_plano.json).
  cabeca: [number, number, number, number];
  midias: Midia[];
  banner?: boolean;
  etiqueta?: {texto: string; em: number};
  numero?: {valor: string; unidade?: string; em: number};
  logo?: number;
};

const FOTO = (n: string) => `broll/candidatos/${n}.jpg`;
const CLIPE = (n: string) => `broll/clipes/${n}.mp4`;

export const PLANOS: Plano[] = [
  {n: '1', de: 0, ate: 1.94, lay: 'top', banner: true, cabeca: [103, 317, 537, 827], etiqueta: {texto: 'VW KOMBI T1 · ALEMANHA', em: w('alemão', 1.3)}, midias: [{de: 0, tipo: 'img', src: FOTO('t1_1956'), kb: 'in', pos: '45% 60%'}]},
  {n: '2', de: 1.94, ate: 3.54, lay: 'top', banner: true, cabeca: [107, 294, 522, 827], midias: [{de: 1.94, tipo: 'video', src: CLIPE('ko_linha_a')}]},
  {n: '3', de: 3.54, ate: 5.66, lay: 'top', banner: true, cabeca: [32, 290, 522, 734], midias: [{de: 3.54, tipo: 'video', src: CLIPE('ko_palmeiras'), pos: '40% 50%'}]},
  {
    n: '4', de: 5.66, ate: 9.0, lay: 'top', cabeca: [32, 290, 529, 862],
    midias: [
      {de: 5.66, tipo: 'video', src: CLIPE('ko_acervo'), inicio: 3.2},
      {de: w('mundo', 7.9), tipo: 'video', src: CLIPE('ko_acervo'), inicio: 0},
    ],
  },
  {n: '5', de: 9.0, ate: 10.64, lay: 'full', cabeca: [68, 291, 557, 838], midias: []},
  {n: '6', de: 10.64, ate: 12.26, lay: 'top', cabeca: [57, 286, 456, 762], etiqueta: {texto: 'LINHA DO T1 · HANNOVER', em: w('Alemanha', 10.8)}, midias: [{de: 10.64, tipo: 'video', src: CLIPE('yi_t1linha')}]},
  {n: '7', de: 12.26, ate: 13.34, lay: 'top', cabeca: [80, 281, 456, 734], numero: {valor: '1950', em: w('1950', 12.26)}, midias: [{de: 12.26, tipo: 'img', src: FOTO('t1_1953'), kb: 'out', pos: '60% 60%'}]},
  {n: '8', de: 13.34, ate: 15.56, lay: 'top', cabeca: [55, 273, 487, 824], numero: {valor: '1979', em: w('1979', 13.96)}, midias: [{de: 13.34, tipo: 'img', src: FOTO('t2_7279'), kb: 'in', pos: '35% 55%'}]},
  {n: '9', de: 15.56, ate: 17.8, lay: 'top', cabeca: [99, 279, 556, 758], etiqueta: {texto: 'FÁBRICA ANCHIETA · SÃO BERNARDO DO CAMPO', em: w('Bernardo', 16.4)}, midias: [{de: 15.56, tipo: 'video', src: CLIPE('ko_linha_b')}]},
  {n: '10', de: 17.8, ate: 18.64, lay: 'top', cabeca: [132, 290, 510, 749], numero: {valor: '1957', em: w('1957', 17.8)}, midias: [{de: 17.8, tipo: 'video', src: CLIPE('yec_vermelha'), pos: '30% 50%'}]},
  {n: '11', de: 18.64, ate: 20.06, lay: 'top', cabeca: [87, 290, 510, 781], numero: {valor: '2013', em: w('2013', 19.48)}, midias: [{de: 18.64, tipo: 'video', src: CLIPE('ko_pronta')}]},
  {n: '12a', de: 20.06, ate: 21.88, lay: 'top', cabeca: [96, 298, 549, 832], numero: {valor: '56', unidade: 'ANOS', em: w('56', 20.54)}, midias: [{de: 20.06, tipo: 'video', src: CLIPE('pv_patio')}]},
  {n: '12b', de: 21.88, ate: 22.76, lay: 'top', cabeca: [117, 303, 568, 836], midias: [{de: 21.88, tipo: 'video', src: CLIPE('vh_selo56'), pos: '20% 50%'}]},
  {n: '13', de: 22.76, ate: 25.44, lay: 'full', cabeca: [84, 298, 509, 745], midias: []},
  {n: '14', de: 25.44, ate: 27.22, lay: 'top', cabeca: [90, 308, 494, 768], numero: {valor: '2014', em: w('2014', 26.5)}, midias: [{de: 25.44, tipo: 'video', src: CLIPE('ko_rodando'), pos: '60% 50%'}]},
  {n: '15', de: 27.22, ate: 30.44, lay: 'top', cabeca: [132, 296, 569, 848], midias: [{de: 27.22, tipo: 'video', src: CLIPE('lax_linha')}]},
  {n: '16', de: 30.44, ate: 31.32, lay: 'top', cabeca: [135, 311, 560, 848], midias: [{de: 30.44, tipo: 'img', src: FOTO('airbag'), kb: 'in', pos: '50% 60%'}]},
  {n: '17', de: 31.32, ate: 32.22, lay: 'top', cabeca: [102, 301, 499, 756], midias: [{de: 31.32, tipo: 'img', src: 'prints/freio_abs.jpg', kb: 'out', pos: '62% 50%'}]},
  {n: '18', de: 32.22, ate: 34.56, lay: 'top', cabeca: [102, 298, 530, 773], midias: [{de: 32.22, tipo: 'video', src: CLIPE('vh_volante')}]},
  {n: '19', de: 34.56, ate: 36.06, lay: 'full', cabeca: [79, 298, 514, 767], midias: []},
  {n: '20', de: 36.06, ate: 37.24, lay: 'top', cabeca: [79, 298, 499, 735], midias: [{de: 36.06, tipo: 'video', src: CLIPE('q4_estrada'), pos: '80% 50%'}]},
  {n: '21', de: 37.24, ate: 38.46, lay: 'top', cabeca: [134, 290, 494, 735], logo: w('Volkswagen', 37.24), midias: [{de: 37.24, tipo: 'video', src: CLIPE('ko_vwbrasil'), pos: '75% 50%'}]},
  {n: '22', de: 38.46, ate: 39.68, lay: 'top', cabeca: [131, 290, 489, 724], etiqueta: {texto: 'KOMBI LAST EDITION · 2013', em: w('Last', 38.78)}, midias: [{de: 38.46, tipo: 'img', src: FOTO('last_paris'), kb: 'in', pos: '40% 60%'}]},
  {n: '23', de: 39.68, ate: 46.12, lay: 'top', cabeca: [91, 277, 547, 828], midias: [{de: 39.68, tipo: 'barras'}]},
  {n: '24', de: 46.12, ate: 48.38, lay: 'top', cabeca: [117, 280, 484, 713], midias: [{de: 46.12, tipo: 'video', src: CLIPE('yec_pronta'), pos: '40% 50%'}]},
  {
    n: '25', de: 48.38, ate: 50.1, lay: 'top', cabeca: [116, 278, 487, 733], etiqueta: {texto: 'GARAGEM VW · FÁBRICA ANCHIETA', em: w('guardadas', 49.02)},
    midias: [
      {de: 48.38, tipo: 'video', src: CLIPE('lax_placa')},
      {de: w('guardadas', 49.02), tipo: 'video', src: CLIPE('lax_garagem')},
    ],
  },
  {
    n: '26', de: 50.1, ate: 52.18, lay: 'top', cabeca: [114, 278, 491, 726], numero: {valor: '70', unidade: 'KM', em: w('70', 50.78)},
    midias: [
      {de: 50.1, tipo: 'video', src: CLIPE('pv_odometro'), pos: '50% 60%'},
      {de: w('rodados', 51.62), tipo: 'video', src: CLIPE('ko_pronta'), inicio: 0.6},
    ],
  },
  {n: '27', de: 52.18, ate: 53.92, lay: 'top', cabeca: [114, 282, 499, 738], midias: [{de: 52.18, tipo: 'video', src: CLIPE('vh_loja')}]},
  {n: '28', de: 53.92, ate: 56.28, lay: 'top', cabeca: [97, 290, 510, 788], midias: [{de: 53.92, tipo: 'video', src: CLIPE('vh_interior'), inicio: 0.4}]},
  {n: '29', de: 56.28, ate: 58.32, lay: 'top', cabeca: [71, 295, 508, 756], numero: {valor: '200', unidade: 'MIL REAIS', em: w('200', 57.02)}, midias: [{de: 56.28, tipo: 'video', src: CLIPE('vh_lado')}]},
  {n: '30', de: 58.32, ate: DURACAO, lay: 'full', cabeca: [137, 306, 578, 842], midias: []},
];

export const planoEm = (t: number) => PLANOS.find((p) => t >= p.de && t < p.ate) ?? PLANOS[PLANOS.length - 1];

// Gráfico de barras do #23 (briefing 3.10): 600 planejadas → 1.200 feitas.
export const BARRAS = {
  a: {rotulo: 'A IDEIA', valor: 600, em: w('600', 40.62)},
  b: {rotulo: 'FABRICADAS', valor: 1200, em: w('1.200', 44.34)},
  frase: {texto: 'DOBROU!', em: w('dobraram', 43.58)},
};
