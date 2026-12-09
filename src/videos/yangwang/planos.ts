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
// (projetos/036. Alberto CF51/frames/rosto.json). Na vertical, a união do vídeo inteiro (y 268–887) cabe
// até com banner (944 px na escala 1,5). Na horizontal o master já ocupa a largura toda no top (escala 1,5).
export const CABECA = {x0: 0, y0: 268, x1: 720, y1: 887};
// No full o zoom passa da largura: a zona horizontal é a do meio, onde ele fica quase todo o tempo.
export const CABECA_FULL = {x0: 100, y0: 268, x1: 660, y1: 887};

export type Midia = {de: number; src: string};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  midias: Midia[];
  banner?: boolean;
  etiqueta?: {texto: string; em: number};
  numero?: {valor: string; unidade?: string; selo?: string; em: number};
  logo?: {src: string; em: number};
};

const v = (de: number, n: string): Midia => ({de, src: `broll/clipes/${n}.mp4`});
const FULL = (n: string, de: number, ate: number): Plano => ({n, de, ate, lay: 'full', midias: []});

export const PLANOS: Plano[] = [
  {n: '1', de: 0, ate: w('rio', 1.54), lay: 'top', banner: true, midias: [v(0, '01_salto_rampa')]},
  {n: '2', de: w('rio', 1.54), ate: w('afunda', 2.32), lay: 'top', banner: true, midias: [v(w('rio', 1.54), '02_salto_espirro')]},
  {n: '3', de: w('afunda', 2.32), ate: w('boia', 3.76), lay: 'top', banner: true, midias: [v(w('afunda', 2.32), '03_boiando_traseira')]},
  {n: '4', de: w('boia', 3.76), ate: w('Olha', 5.94), lay: 'top', banner: true, midias: [v(w('boia', 3.76), '04_aereo_navegando')]},
  FULL('5', w('Olha', 5.94), w('Quando', 8.1)),
  {n: '6', de: w('Quando', 8.1), ate: w('água', 10.06), lay: 'top', midias: [v(w('Quando', 8.1), '06_tela_flutuacao')]},
  {n: '7', de: w('água', 10.06), ate: w('o', 11.5), lay: 'top', midias: [v(w('água', 10.06), '07_agua_no_capo')]},
  {
    n: '8', de: w('o', 11.5), ate: w('Pois', 14.04), lay: 'top',
    etiqueta: {texto: 'Modo flutuação', em: w('modo', 12.94)},
    midias: [v(w('o', 11.5), '08_painel_modo')],
  },
  FULL('9', w('Pois', 14.04), w('Se', 16.98)),
  FULL('10', w('Se', 16.98), w('Esse', 22.66)),
  {
    n: '11', de: w('Esse', 22.66), ate: w('U8', 24.7), lay: 'top',
    etiqueta: {texto: 'Yangwang U8 · BYD', em: w('Yangwang', 23.82)},
    midias: [v(w('Esse', 22.66), '11_frente_deserto')],
  },
  {
    n: '12', de: w('U8', 24.7), ate: w('Ele', 27.56), lay: 'top',
    logo: {src: 'broll/logos/byd.png', em: w('BYD', 26.98)},
    midias: [v(w('U8', 24.7), '12_giro_deserto')],
  },
  {
    n: '13', de: w('Ele', 27.56), ate: w('minutos', 29.48), lay: 'top',
    // o logo da BYD entra no "BYD" (fim do plano 12) e continua aqui até sumir, antes do número
    logo: {src: 'broll/logos/byd.png', em: w('BYD', 26.98)},
    numero: {valor: '30', unidade: 'MINUTOS', em: w('30', 28.9)},
    midias: [v(w('Ele', 27.56), '13_boiando_arvore')],
  },
  {n: '14', de: w('minutos', 29.48), ate: w('3', 31.48), lay: 'top', midias: [v(w('minutos', 29.48), '14_navegando_lago')]},
  {
    n: '15', de: w('3', 31.48), ate: w('girando', 33.3), lay: 'top',
    numero: {valor: '3', unidade: 'KM/H', em: w('3', 31.48)},
    midias: [v(w('3', 31.48), '15_painel_3kmh')],
  },
  {n: '16', de: w('girando', 33.3), ate: w('como', 34.72), lay: 'top', midias: [v(w('girando', 33.3), '16_roda_girando')]},
  {
    n: '17', de: w('como', 34.72), ate: w('Você', 36.94), lay: 'top',
    midias: [v(w('como', 34.72), '17a_roda_lago'), v(w('simplesmente', 35.62), '17b_aereo_esteira')],
  },
  FULL('18', w('Você', 36.94), w('Pois', 40.46)),
  {n: '19', de: w('Pois', 40.46), ate: w('a', 43.2), lay: 'top', midias: [v(w('Pois', 40.46), '19_piloto_interior')]},
  {n: '20', de: w('a', 43.2), ate: w('os', 44.98), lay: 'top', midias: [v(w('a', 43.2), '20_lateral_boiando')]},
  {n: '21', de: w('os', 44.98), ate: w('o', 46.6), lay: 'top', midias: [v(w('os', 44.98), '21_janelas_agua')]},
  FULL('22', w('o', 46.6), w('e', 49.46)),
  {n: '23', de: w('e', 49.46), ate: w('pra', 51.92), lay: 'top', midias: [v(w('e', 49.46), '23_teto_solar')]},
  {n: '24', de: w('pra', 51.92), ate: w('E', 54.8), lay: 'top', midias: [v(w('pra', 51.92), '24_teto_acenando')]},
  FULL('25', w('E', 54.8), w('você', 55.68)),
  {n: '26', de: w('você', 55.68), ate: w('Comenta', 59.22), lay: 'top', midias: [v(w('você', 55.68), '26_saindo_do_rio')]},
  FULL('27', w('Comenta', 59.22), DURACAO),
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
