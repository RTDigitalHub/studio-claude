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

// `vel`: velocidade do clipe (<1 estica um plano real um pouco mais curto que a fala; só B-roll, nunca o master).
export type Midia =
  | {de: number; tipo: 'img'; src: string; kb?: 'in' | 'out'; pos?: string}
  | {de: number; tipo: 'video'; src: string; inicio?: number; pos?: string; vel?: number};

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
  logo?: {src: string; em: number};
};

const FOTO = (n: string) => `broll/fotos/${n}.jpg`;
const CLIPE = (n: string) => `broll/clipes/${n}.mp4`;
const LOGO = {gurgel: 'broll/logos/gurgel.png', tesla: 'broll/logos/tesla.png'};

export const PLANOS: Plano[] = [
  // Pedido de 27/10/2026: o Elon adulto nos primeiros ~2 s; a foto de criança entra com o "3 anos".
  {n: '1', de: 0, ate: w('3', 2.36), lay: 'top', banner: true, cabeca: [137, 333, 606, 880], etiqueta: {texto: 'ELON MUSK', em: w('Elon', 0.4)}, midias: [{de: 0, tipo: 'img', src: FOTO('elon_adulto'), kb: 'in', pos: '50% 6%'}]},
  {n: '2', de: w('3', 2.36), ate: 3.92, lay: 'top', banner: true, cabeca: [165, 359, 604, 895], numero: {valor: '3', unidade: 'ANOS', em: w('3', 2.36)}, midias: [{de: w('3', 2.36), tipo: 'img', src: FOTO('elon_crianca'), kb: 'in', pos: '0% 50%'}]}, // rosto à direita, o "3 ANOS" fica livre
  {n: '3', de: 3.92, ate: 6.74, lay: 'top', banner: true, cabeca: [165, 328, 592, 836], midias: [{de: 3.92, tipo: 'img', src: FOTO('itaipu_1974_pb'), kb: 'in', pos: '55% 50%'}]},
  {
    n: '4', de: 6.74, ate: 10.12, lay: 'top', banner: true, cabeca: [161, 325, 598, 855],
    midias: [
      {de: 6.74, tipo: 'video', src: CLIPE('ipq_rua_vem'), vel: 0.92},
      {de: w('mundo', 8.92), tipo: 'img', src: FOTO('itaipu_rua'), kb: 'out', pos: '40% 60%'},
    ],
  },
  {n: '5', de: 10.12, ate: 11.8, lay: 'full', cabeca: [152, 318, 605, 855], midias: []},
  {n: '6', de: 11.8, ate: 13.28, lay: 'top', cabeca: [119, 297, 514, 758], numero: {valor: '1974', em: w('1974', 11.92)}, midias: [{de: 11.8, tipo: 'video', src: CLIPE('jeb_publico')}]},
  {n: '7', de: 13.28, ate: 14.82, lay: 'top', cabeca: [113, 291, 508, 762], etiqueta: {texto: 'JOÃO GURGEL · ENGENHEIRO', em: w('João', 13.82)}, midias: [{de: 13.28, tipo: 'video', src: CLIPE('rocud_gurgel'), pos: '50% 30%'}]},
  {n: '8', de: 14.82, ate: 17.5, lay: 'top', cabeca: [116, 291, 583, 758], etiqueta: {texto: 'SALÃO DO AUTOMÓVEL · SP 1974', em: w('Salão', 15.88)}, midias: [{de: 14.82, tipo: 'video', src: CLIPE('jeb_salao')}]},
  {n: '9', de: 17.5, ate: 18.9, lay: 'top', cabeca: [146, 301, 582, 752], logo: {src: LOGO.gurgel, em: w('Gurgel', 17.72)}, midias: [{de: 17.5, tipo: 'video', src: CLIPE('rocud_palco'), pos: '50% 60%'}]},
  {
    n: '10', de: 18.9, ate: 21.54, lay: 'top', cabeca: [106, 319, 560, 811], etiqueta: {texto: 'GURGEL ITAIPU E150 · 1974', em: w('primeiro', 19.08)},
    midias: [
      {de: 18.9, tipo: 'video', src: CLIPE('ipq_perfil_a')},
      {de: w('elétrico', 19.9), tipo: 'img', src: FOTO('itaipu_lago'), kb: 'in', pos: '50% 55%'},
    ],
  },
  {n: '11', de: 21.54, ate: 23.22, lay: 'top', cabeca: [167, 313, 560, 808], midias: [{de: 21.54, tipo: 'video', src: CLIPE('gji_guindastes')}]},
  {n: '12', de: 23.22, ate: 24.32, lay: 'top', cabeca: [127, 314, 536, 767], etiqueta: {texto: 'USINA DE ITAIPU · EM OBRAS', em: w('usina', 23.22)}, midias: [{de: 23.22, tipo: 'video', src: CLIPE('gji_pilares'), pos: '30% 50%'}]},
  {n: '13', de: 24.32, ate: 26.24, lay: 'top', cabeca: [193, 311, 574, 754], midias: [{de: 24.32, tipo: 'video', src: CLIPE('gji_obra')}]},
  {n: '14', de: 26.24, ate: 27.98, lay: 'top', cabeca: [151, 311, 574, 832], midias: [{de: 26.24, tipo: 'video', src: CLIPE('ipq_frente')}]},
  {n: '15', de: 27.98, ate: 29.4, lay: 'top', cabeca: [138, 328, 552, 811], midias: [{de: 27.98, tipo: 'video', src: CLIPE('ipq_quadrado')}]},
  {n: '16', de: 29.4, ate: 30.86, lay: 'top', cabeca: [138, 304, 556, 811], midias: [{de: 29.4, tipo: 'video', src: CLIPE('ipq_trapezio'), vel: 0.88}]},
  {n: '17', de: 30.86, ate: 32.52, lay: 'full', cabeca: [173, 304, 556, 770], midias: []},
  {n: '18', de: 32.52, ate: 33.74, lay: 'top', cabeca: [173, 309, 545, 763], midias: [{de: 32.52, tipo: 'video', src: CLIPE('ipq_lado'), inicio: 2.6, pos: '30% 50%'}]},
  {n: '19', de: 33.74, ate: 35.22, lay: 'top', cabeca: [145, 302, 559, 783], logo: {src: LOGO.tesla, em: w('Tesla', 34.68)}, midias: [{de: 33.74, tipo: 'video', src: CLIPE('dson_perfil'), pos: '45% 50%'}]},
  {n: '20', de: 35.22, ate: 36.44, lay: 'top', cabeca: [189, 311, 611, 761], midias: [{de: 35.22, tipo: 'video', src: CLIPE('ipq_traseira')}]},
  {n: '21', de: 36.44, ate: 38.9, lay: 'top', cabeca: [188, 312, 609, 761], numero: {valor: '10', unidade: 'BATERIAS', em: w('10', 36.44)}, midias: [{de: 36.44, tipo: 'img', src: FOTO('itaipu_baterias'), kb: 'in', pos: '50% 60%'}]},
  {n: '22', de: 38.9, ate: 41.44, lay: 'top', cabeca: [82, 312, 536, 776], midias: [{de: 38.9, tipo: 'video', src: CLIPE('ipq_eletrica'), pos: '50% 20%'}]},
  {n: '23', de: 41.44, ate: 42.34, lay: 'top', cabeca: [94, 318, 510, 754], numero: {valor: '4', unidade: 'CV', em: w('4', 41.44)}, midias: [{de: 41.44, tipo: 'img', src: FOTO('itaipu_compartimento'), kb: 'out', pos: '35% 40%'}]},
  {n: '24', de: 42.34, ate: 44.08, lay: 'top', cabeca: [140, 316, 522, 750], midias: [{de: 42.34, tipo: 'video', src: CLIPE('ipq_volts')}]},
  {n: '25', de: 44.08, ate: 46.16, lay: 'top', cabeca: [94, 323, 491, 757], midias: [{de: 44.08, tipo: 'img', src: FOTO('itaipu_tomada'), kb: 'in', pos: '60% 50%'}]},
  {
    n: '26', de: 46.16, ate: 49.12, lay: 'top', cabeca: [88, 312, 554, 839],
    midias: [
      {de: 46.16, tipo: 'video', src: CLIPE('ipq_casa_a')},
      {de: w('certo', 47.6), tipo: 'img', src: FOTO('itaipu_porta'), kb: 'out', pos: '50% 60%'},
    ],
  },
  {n: '27', de: 49.12, ate: 51.28, lay: 'top', cabeca: [135, 304, 543, 760], midias: [{de: 49.12, tipo: 'img', src: FOTO('itaipu_flores'), kb: 'in', pos: '45% 55%'}]},
  {n: '28', de: 51.28, ate: 52.5, lay: 'top', cabeca: [104, 318, 499, 776], logo: {src: LOGO.tesla, em: w('Tesla', 51.92)}, midias: [{de: 51.28, tipo: 'video', src: CLIPE('dson_frente'), pos: '60% 50%'}]},
  {n: '29', de: 52.5, ate: DURACAO, lay: 'full', cabeca: [105, 318, 515, 889], midias: []},
];

export const planoEm = (t: number) => PLANOS.find((p) => t >= p.de && t < p.ate) ?? PLANOS[PLANOS.length - 1];
