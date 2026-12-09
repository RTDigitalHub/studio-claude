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
  | {de: number; tipo: 'mapa'};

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
  // selo amarelo colado em cima do número (briefing 3.6)
  numero?: {valor: string; unidade?: string; selo?: string; em: number};
};

const FOTO = (n: string) => `broll/candidatos/${n}.jpg`;
const CLIPE = (n: string) => `broll/clipes/${n}.mp4`;

export const PLANOS: Plano[] = [
  {n: '1', de: 0, ate: w('marcha', 1.58), lay: 'top', banner: true, cabeca: [142, 336, 499, 832], midias: [{de: 0, tipo: 'video', src: CLIPE('01_frente_petersen'), pos: '50% 60%'}]},
  {n: '2', de: w('marcha', 1.58), ate: w('Você', 2.96), lay: 'top', banner: true, cabeca: [167, 343, 526, 829], midias: [{de: w('marcha', 1.58), tipo: 'img', src: FOTO('p50_traseira'), kb: 'in', pos: '45% 55%'}]},
  {n: '3', de: w('Você', 2.96), ate: w('pega', 4.16), lay: 'top', banner: true, cabeca: [182, 342, 546, 805], midias: [{de: w('Você', 2.96), tipo: 'video', src: CLIPE('03_estaciona_topgear'), pos: '40% 50%'}]},
  {n: '4', de: w('pega', 4.16), ate: w('arrasta', 5.24), lay: 'top', banner: true, cabeca: [192, 326, 559, 780], midias: [{de: w('pega', 4.16), tipo: 'video', src: CLIPE('04_alca_topgear'), pos: '30% 50%'}]},
  {n: '5', de: w('arrasta', 5.24), ate: w('É', 6.26), lay: 'top', banner: true, cabeca: [128, 321, 549, 755], midias: [{de: w('arrasta', 5.24), tipo: 'video', src: CLIPE('05_arrasta_rm'), pos: '35% 50%'}]},
  {n: '6', de: w('É', 6.26), ate: w('o', 8.18), lay: 'full', cabeca: [117, 314, 494, 768], midias: []},
  {n: '7', de: w('o', 8.18), ate: w('segundo', 10.18), lay: 'top', cabeca: [120, 317, 511, 772], etiqueta: {texto: 'PEEL P50 · 1964', em: w('menor', 8.3)}, midias: [{de: w('o', 8.18), tipo: 'video', src: CLIPE('07_lado_rm'), pos: '45% 50%'}]},
  {n: '8', de: w('segundo', 10.18), ate: w('Se', 11.26), lay: 'top', cabeca: [124, 317, 561, 772], midias: [{de: w('segundo', 10.18), tipo: 'img', src: FOTO('p50_vermelho_frente_b'), kb: 'out', pos: '50% 55%'}]},
  {n: '9', de: w('Se', 11.26), ate: w('já', 14.66), lay: 'top', cabeca: [146, 343, 561, 824], midias: [{de: w('Se', 11.26), tipo: 'video', src: CLIPE('09_transito_topgear'), pos: '45% 50%'}]},
  {n: '10', de: w('já', 14.66), ate: w('Ele', 16.36), lay: 'full', cabeca: [150, 327, 547, 821], midias: []},
  {
    n: '11', de: w('Ele', 16.36), ate: w('Menor', 19.38), lay: 'top', cabeca: [136, 314, 516, 761], numero: {valor: '1,34', unidade: 'METROS', em: w('1,34', 16.98)},
    midias: [
      {de: w('Ele', 16.36), tipo: 'video', src: CLIPE('11_lado_petersen'), pos: '50% 50%'},
      {de: w('comprimento', 18.64), tipo: 'img', src: FOTO('p50_lado'), kb: 'out', pos: '50% 50%'},
    ],
  },
  {n: '12', de: w('Menor', 19.38), ate: w('Tem', 21.72), lay: 'top', cabeca: [172, 317, 591, 806], midias: [{de: w('Menor', 19.38), tipo: 'video', src: CLIPE('12_escala_petersen'), pos: '55% 40%'}]},
  {n: '13', de: w('Tem', 21.72), ate: w('um', 23.08), lay: 'top', cabeca: [166, 327, 575, 789], midias: [{de: w('Tem', 21.72), tipo: 'video', src: CLIPE('13_porta_petersen'), pos: '35% 50%'}]},
  {n: '14', de: w('um', 23.08), ate: w('e', 23.92), lay: 'top', cabeca: [163, 319, 526, 767], midias: [{de: w('um', 23.08), tipo: 'video', src: CLIPE('14_farol_petersen'), pos: '65% 50%'}]},
  {n: '15', de: w('e', 23.92), ate: w('Foi', 25.62), lay: 'top', cabeca: [133, 308, 511, 776], midias: [{de: w('e', 23.92), tipo: 'video', src: CLIPE('15_limpador_petersen'), pos: '50% 50%'}]},
  {n: '16', de: w('Foi', 25.62), ate: w('na', 27.2), lay: 'top', cabeca: [133, 317, 531, 776], midias: [{de: w('Foi', 25.62), tipo: 'video', src: CLIPE('16_anuncio_a'), pos: '50% 50%'}]},
  {n: '17', de: w('na', 27.2), ate: w('dependência', 28.6), lay: 'top', cabeca: [175, 307, 528, 745], etiqueta: {texto: 'ILHA DE MAN', em: w('Ilha', 27.52)}, midias: [{de: w('na', 27.2), tipo: 'mapa'}]},
  {n: '18', de: w('dependência', 28.6), ate: w('com', 30.6), lay: 'top', cabeca: [177, 318, 543, 746], etiqueta: {texto: 'PEEL · ILHA DE MAN', em: w('dependência', 28.6) + 0.4}, midias: [{de: w('dependência', 28.6), tipo: 'img', src: FOTO('p50_manx_museum_a'), kb: 'in', pos: '50% 45%'}]},
  {n: '19', de: w('com', 30.6), ate: w('igual', 33.04), lay: 'top', cabeca: [173, 317, 547, 787], numero: {valor: '49', unidade: 'CC', em: w('49', 31.22)}, midias: [{de: w('com', 30.6), tipo: 'img', src: FOTO('leilao2016_recorte'), kb: 'in', pos: '45% 85%'}]},
  {n: '20', de: w('igual', 33.04), ate: w('Na', 35.06), lay: 'top', cabeca: [145, 318, 547, 762], midias: [{de: w('igual', 33.04), tipo: 'img', src: FOTO('mobylette_av44_1962'), kb: 'out', pos: '50% 55%'}]},
  {n: '21', de: w('Na', 35.06), ate: w('199', 36.28), lay: 'top', cabeca: [112, 324, 500, 820], midias: [{de: w('Na', 35.06), tipo: 'video', src: CLIPE('21_anuncio_b'), pos: '50% 50%'}]},
  {n: '22', de: w('199', 36.28), ate: w('e', 37.88), lay: 'top', cabeca: [121, 340, 527, 820], numero: {valor: '£199', selo: 'NA ÉPOCA', em: w('199', 36.28)}, midias: [{de: w('199', 36.28), tipo: 'video', src: CLIPE('22_anuncio_c'), pos: '50% 50%'}]},
  // "andar de pé": o homem em pé ao lado do P50 (o #24 em full não cabe: "pé" encosta em "Somente")
  {
    n: '23', de: w('e', 37.88), ate: w('Somente', 41.44), lay: 'top', cabeca: [159, 320, 561, 803],
    midias: [
      {de: w('e', 37.88), tipo: 'video', src: CLIPE('23_anuncio_pe'), pos: '55% 50%'},
      {de: w('andar', 40.42), tipo: 'video', src: CLIPE('12_escala_petersen'), inicio: 1.2, pos: '60% 40%'},
    ],
  },
  {
    n: '25', de: w('Somente', 41.44), ate: w('e', 44.44), lay: 'top', cabeca: [118, 320, 526, 803], numero: {valor: '50', unidade: 'UNIDADES', em: w('50', 42.04)},
    midias: [
      {de: w('Somente', 41.44), tipo: 'video', src: CLIPE('25_museu_petersen'), pos: '50% 50%'},
      {de: w('foram', 43.56), tipo: 'img', src: FOTO('p50_frente_azul'), kb: 'in', pos: '50% 60%'},
    ],
  },
  {n: '26', de: w('e', 44.44), ate: w('120', 47.54), lay: 'top', cabeca: [177, 311, 546, 751], etiqueta: {texto: 'ARX 37B · RM SOTHEBY’S 2016', em: w('leiloado', 46.24)}, midias: [{de: w('e', 44.44), tipo: 'video', src: CLIPE('26_arx37b_rm'), pos: '50% 50%'}]},
  {n: '27', de: w('120', 47.54), ate: w('Você', 49.68), lay: 'top', cabeca: [175, 303, 574, 746], numero: {valor: '£120 MIL', selo: 'HOJE', em: w('120', 47.54)}, midias: [{de: w('120', 47.54), tipo: 'img', src: FOTO('leilao2016_recorte'), kb: 'out', pos: '70% 60%'}]},
  {n: '28', de: w('Você', 49.68), ate: w('estrada', 52.22), lay: 'full', cabeca: [151, 305, 527, 756], midias: []},
  {n: '29', de: w('estrada', 52.22), ate: w('Comenta', 54.78), lay: 'top', cabeca: [142, 316, 548, 842], midias: [{de: w('estrada', 52.22), tipo: 'video', src: CLIPE('29_onibus_topgear'), pos: '50% 50%'}]},
  {n: '30', de: w('Comenta', 54.78), ate: DURACAO, lay: 'full', cabeca: [127, 344, 542, 842], midias: []},
];

export const planoEm = (t: number) => PLANOS.find((p) => t >= p.de && t < p.ate) ?? PLANOS[PLANOS.length - 1];
