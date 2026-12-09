import {w} from './base';

// Layouts do briefing (3.2). top: Alberto 0–1035, imagem 1035–1920. bot: imagem 0–922, Alberto 922–1920.
// full: Alberto em tela cheia, zoom ≈1,3 (olhos em y≈760).
export type Layout = 'top' | 'bot' | 'full';

// Área do Alberto e do painel em cada layout. `visivel` é onde a cabeça precisa caber inteira e centrada:
// no top com faixa, o banner começa em y=944.
export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  bot: {cam: [922, 1920], painel: [0, 922]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3).
export const LEGENDA_Y = {topBanner: 1160, top: 1150, bot: 990, full: 1335};

export type Midia =
  | {de: number; tipo: 'img'; src: string; kb?: 'in' | 'out'}
  | {de: number; tipo: 'pan'; src: string; largura: number; altura: number}
  | {de: number; tipo: 'video'; src: string; inicio: number; pos?: string}
  | {de: number; tipo: 'mapa'};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  // Zona da cabeça [x0, y0, x1, y1] no master, medida a cada 0,5 s dentro do plano (frames/rosto.json).
  cabeca: [number, number, number, number];
  midias: Midia[];
  banner?: boolean;
  etiqueta?: {texto: string; em: number};
  numero?: {valor: string; unidade?: string; em: number};
  logo?: number;
};

const M = (n: string) => `broll/montagem/${n}.jpg`;
const CLIPE = (n: string) => `broll/clipes/${n}.mp4`;
const AMG = 'prints/ssstik.io_1793101939992.mp4';

export const PLANOS: Plano[] = [
  {n: '1', de: 0, ate: 1.5, lay: 'top', banner: true, cabeca: [101, 197, 616, 739], logo: w('Mercedes', 0), midias: [{de: 0, tipo: 'video', src: AMG, inicio: 0.6, pos: '50% 62%'}]},
  {n: '2', de: 1.5, ate: 3.0, lay: 'top', banner: true, cabeca: [170, 197, 638, 789], etiqueta: {texto: 'GOTTLIEB DAIMLER · FUNDADOR', em: w('fundador', 1.9)}, midias: [{de: 1.5, tipo: 'img', src: M('02_gottlieb'), kb: 'in'}]},
  {n: '3', de: 3.0, ate: 4.7, lay: 'top', banner: true, cabeca: [195, 186, 638, 777], etiqueta: {texto: 'MERCÉDÈS JELLINEK', em: w('menina', 4.0)}, midias: [{de: 3.0, tipo: 'img', src: M('03_mercedes'), kb: 'out'}]},
  {n: '4', de: 4.7, ate: 5.7, lay: 'bot', cabeca: [86, 186, 589, 762], numero: {valor: '10', unidade: 'ANOS', em: w('10', 4.7)}, midias: [{de: 4.7, tipo: 'img', src: M('04_mercedes_rosto'), kb: 'in'}]},
  {
    n: '5a', de: 5.7, ate: 9.1, lay: 'top', cabeca: [31, 208, 608, 815],
    midias: [
      {de: 5.7, tipo: 'video', src: AMG, inicio: 4.4, pos: '50% 60%'},
      {de: 7.4, tipo: 'video', src: AMG, inicio: 18.0, pos: '50% 70%'},
    ],
  },
  {n: '5b', de: 9.1, ate: 10.7, lay: 'full', cabeca: [175, 225, 620, 736], midias: []},
  {n: '6', de: 10.7, ate: 12.1, lay: 'top', cabeca: [113, 198, 579, 726], midias: [{de: 10.7, tipo: 'img', src: M('06_nice'), kb: 'in'}]},
  {n: '7', de: 12.1, ate: 14.5, lay: 'bot', cabeca: [118, 193, 574, 726], etiqueta: {texto: 'EMIL JELLINEK · EMPRESÁRIO', em: w('Emil', 13.5)}, midias: [{de: 12.1, tipo: 'img', src: M('07_emil'), kb: 'out'}]},
  {n: '8', de: 14.5, ate: 16.1, lay: 'top', cabeca: [143, 189, 659, 744], etiqueta: {texto: 'DAIMLER PHOENIX · 1899', em: w('Daimler', 15.7)}, midias: [{de: 14.5, tipo: 'img', src: M('08_jellinek_phoenix'), kb: 'in'}]},
  {n: '9', de: 16.1, ate: 17.7, lay: 'bot', cabeca: [220, 209, 685, 780], etiqueta: {texto: 'NICE · SUL DA FRANÇA', em: w('sul', 16.9)}, midias: [{de: 16.1, tipo: 'mapa'}]},
  {n: '10', de: 17.7, ate: 20.0, lay: 'top', cabeca: [65, 200, 685, 780], midias: [{de: 17.7, tipo: 'img', src: M('10_phoenix'), kb: 'out'}]},
  {n: '11', de: 20.0, ate: 22.5, lay: 'top', cabeca: [224, 197, 660, 719], midias: [{de: 20.0, tipo: 'pan', src: M('11_mercedes1901_pan'), largura: 1907, altura: 990}]},
  {n: '12', de: 22.5, ate: 24.6, lay: 'full', cabeca: [217, 181, 705, 783], midias: []},
  {n: '13', de: 24.6, ate: 26.6, lay: 'bot', cabeca: [113, 175, 661, 734], midias: [{de: 24.6, tipo: 'img', src: M('13_mercedes_menina'), kb: 'in'}]},
  {n: '14', de: 26.6, ate: 28.2, lay: 'bot', cabeca: [113, 193, 547, 734], numero: {valor: '1901', em: w('1901', 27.1)}, etiqueta: {texto: 'MERCEDES 35 HP · NICE', em: w('1901', 27.1) + 0.6}, midias: [{de: 26.6, tipo: 'img', src: M('14_werner_nice1901'), kb: 'out'}]},
  {n: '15', de: 28.2, ate: 30.9, lay: 'top', cabeca: [120, 195, 700, 787], midias: [{de: 28.2, tipo: 'img', src: M('15_pau1901'), kb: 'in'}]},
  {
    n: '16', de: 30.9, ate: 34.2, lay: 'top', cabeca: [243, 189, 681, 718],
    midias: [
      {de: 30.9, tipo: 'video', src: CLIPE('simplex1903_carro'), inicio: 0},
      {de: 32.6, tipo: 'video', src: CLIPE('simplex1903_radiador_a'), inicio: 0, pos: '62% 50%'},
    ],
  },
  {n: '17', de: 34.2, ate: 35.9, lay: 'full', cabeca: [118, 175, 644, 699], midias: []},
  {n: '18', de: 35.9, ate: 37.5, lay: 'bot', cabeca: [141, 194, 609, 733], numero: {valor: '1902', em: w('1902', 36.2)}, midias: [{de: 35.9, tipo: 'video', src: CLIPE('simplex1903_carro'), inicio: 1.8, pos: '0% 60%'}]},
  {n: '19', de: 37.5, ate: 39.8, lay: 'top', cabeca: [176, 181, 671, 721], midias: [{de: 37.5, tipo: 'video', src: CLIPE('simplex1903_radiador_b'), inicio: 0, pos: '65% 50%'}]},
  {n: '20', de: 39.8, ate: 41.0, lay: 'full', cabeca: [121, 181, 585, 698], midias: []},
  {
    n: '21', de: 41.0, ate: 46.2, lay: 'bot', cabeca: [121, 173, 665, 725],
    midias: [
      {de: 41.0, tipo: 'img', src: M('21_placa'), kb: 'in'},
      {de: w('Jellinek', 44.5), tipo: 'img', src: M('21_placa_nome'), kb: 'out'},
    ],
  },
  {
    n: '22', de: 46.2, ate: 50.6, lay: 'top', cabeca: [124, 178, 606, 721],
    midias: [
      {de: 46.2, tipo: 'img', src: M('22_emil_mercedes'), kb: 'in'},
      {de: w('pai', 48.9), tipo: 'img', src: M('22_mercedes_colo'), kb: 'out'},
    ],
  },
  {n: '23', de: 50.6, ate: 53.0, lay: 'full', cabeca: [198, 193, 606, 690], midias: []},
];

export const planoEm = (t: number) => PLANOS.find((p) => t >= p.de && t < p.ate) ?? PLANOS[PLANOS.length - 1];
