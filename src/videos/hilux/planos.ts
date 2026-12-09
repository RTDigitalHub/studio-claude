import {DURACAO, FPS, w} from './base';

// Layouts do briefing (3.2). Tela dividida é sempre Alberto em cima (top): Alberto 0–1035, imagem 1035–1920.
// full: Alberto em tela cheia, zoom ≈1,25 sobre o cover (a cabeça ocupa 1027 de 1080 px de largura: 1,3 encostaria nos lados).
export type Layout = 'top' | 'full';

export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3).
export const LEGENDA_Y = {topBanner: 1160, top: 1150, full: 1335};

// Zona da cabeça no master (720×1280): caixa do rosto (OpenCV a cada 0,5 s) +22% acima, +14% abaixo, +6% dos lados,
// união do vídeo inteiro. Câmera parada e plano único: uma zona só.
export const CABECA = {x0: 152, y0: 228, x1: 700, y1: 834};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  // clipe já recortado no tamanho do painel (prints/broll/painel/NN.mp4), começa no 0 do plano
  clipe?: string;
  banner?: boolean;
  etiqueta?: {texto: string; em: number};
  numero?: {valor: string; unidade?: string; em: number};
  impacto?: number;
  // full: zoom sobre o cover (1 = cobre o quadro) e troca seca de zoom no meio do plano
  zoom?: number;
  zoom2?: {em: number; valor: number};
};

const c = (n: number) => `prints/broll/painel/${String(n).padStart(2, '0')}.mp4`;

export const PLANOS: Plano[] = [
  {n: '1', de: 0, ate: w('trailer', 1.36), lay: 'top', banner: true, clipe: c(1)},
  {n: '2', de: w('trailer', 1.36), ate: w('em', 4.22), lay: 'top', banner: true, clipe: c(2), numero: {valor: '760', unidade: 'KG', em: w('760', 2.24)}},
  {n: '3', de: w('em', 4.22), ate: w('Hilux', 5.72), lay: 'top', banner: true, clipe: c(3), impacto: w('cima', 4.7)},
  {
    n: '4', de: w('Hilux', 5.72), ate: w('E', 6.82), lay: 'top', banner: true, clipe: c(4),
    etiqueta: {texto: 'Toyota Hilux · elétrica', em: w('Hilux', 5.72)},
  },
  {n: '5', de: w('E', 6.82), ate: w('Ela', 8.12), lay: 'full'},
  {n: '6', de: w('Ela', 8.12), ate: w('E', 9.7), lay: 'top', clipe: c(6)},
  {n: '7', de: w('E', 9.7), ate: w('Isso', 14.52), lay: 'full', zoom: 1.12, zoom2: {em: w('já', 13.02), valor: 1.25}},
  {n: '8', de: w('Isso', 14.52), ate: w('a', 16.16), lay: 'top', clipe: c(8)},
  {n: '9', de: w('a', 16.16), ate: w('Em', 18.86), lay: 'top', clipe: c(9), etiqueta: {texto: 'Top Gear · BBC', em: w('Top', 18.18)}},
  {n: '10', de: w('Em', 18.86), ate: w('compraram', 21.0), lay: 'top', clipe: c(10), numero: {valor: '2003', em: w('2003', 19.08)}},
  {n: '11', de: w('compraram', 21.0), ate: w('Hilux', 21.6), lay: 'top', clipe: c(11)},
  {
    n: '12', de: w('Hilux', 21.6), ate: w('e', 23.22), lay: 'top', clipe: c(12),
    etiqueta: {texto: 'Toyota Hilux · anos 80', em: w('Hilux', 21.6)},
  },
  {n: '13', de: w('e', 23.22), ate: w('Bateram', 25.58), lay: 'top', clipe: c(13)},
  {n: '14', de: w('Bateram', 25.58), ate: w('deixaram', 27.04), lay: 'top', clipe: c(14)},
  {n: '15', de: w('deixaram', 27.04), ate: w('acertaram', 29.3), lay: 'top', clipe: c(15)},
  {n: '16', de: w('acertaram', 29.3), ate: w('jogaram', 32.2), lay: 'top', clipe: c(16), impacto: w('bola', 30.42)},
  {n: '17', de: w('jogaram', 32.2), ate: w('colocaram', 34.3), lay: 'top', clipe: c(17)},
  {n: '18', de: w('colocaram', 34.3), ate: w('no', 35.86), lay: 'top', clipe: c(18)},
  {n: '19', de: w('no', 35.86), ate: w('topo', 38.16), lay: 'top', clipe: c(19)},
  {n: '20', de: w('topo', 38.16), ate: w('implodiram', 39.74), lay: 'top', clipe: c(20)},
  {n: '21', de: w('implodiram', 39.74), ate: w('Mesmo', 41.12), lay: 'top', clipe: c(21), impacto: w('implodiram', 39.74)},
  {n: '22', de: w('Mesmo', 41.12), ate: w('ela', 43.36), lay: 'top', clipe: c(22)},
  {n: '23', de: w('ela', 43.36), ate: w('depois', 46.4), lay: 'full'},
  {n: '24', de: w('depois', 46.4), ate: w('o', 48.24), lay: 'top', clipe: c(24)},
  {n: '25', de: w('o', 48.24), ate: w('A', 50.5), lay: 'top', clipe: c(25)},
  {n: '26', de: w('A', 50.5), ate: w('agora', 53.32), lay: 'top', clipe: c(26)},
  {n: '27', de: w('agora', 53.32), ate: w('Você', 55.94), lay: 'top', clipe: c(27)},
  {n: '29', de: w('Você', 55.94), ate: DURACAO, lay: 'full'},
];

// Compara em quadros, arredondados como na <Cena>: comparar segundos deixava a câmera 1 quadro atrás do painel.
const q = (s: number) => Math.round(s * FPS);
export const planoEm = (t: number) => {
  const f = Math.round(t * FPS);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};
