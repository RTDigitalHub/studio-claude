import {DURACAO, FPS, w} from './base';
import {DUR_CLIPE} from './duracoes';

// Layouts do briefing (3.2). Tela dividida é sempre Alberto em cima (top): Alberto 0–1035, imagem 1035–1920.
// full: Alberto em tela cheia. O zoom do briefing (≈1,3) cortaria a cabeça neste master: aqui vai de 0,75 a 0,79 (≈1,05).
export type Layout = 'top' | 'full';

export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3).
export const LEGENDA_Y = {topBanner: 1160, top: 1150, full: 1335};

// Zona da cabeça no master (1440×2560): união das caixas a cada 0,5 s, sem as detecções falsas
// (frames/rosto.json). Câmera parada e plano único: uma zona só para o vídeo inteiro.
export const CABECA = {x0: 166, y0: 367, x1: 1310, y1: 1623};

export type Midia =
  | {de: number; tipo: 'img'; src: string; kb?: 'in' | 'out'; pos?: string}
  | {de: number; tipo: 'video'; src: string; pos?: string};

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
  impacto?: number;
};

const FOTO = (n: string) => `broll/fotos/${n}.jpg`;
const CLIPE = (n: string) => `broll/clipes/${n}.mp4`;
const v = (de: number, n: string, pos?: string): Midia => ({de, tipo: 'video', src: CLIPE(n), pos});
const f = (de: number, n: string, kb: 'in' | 'out', pos?: string): Midia => ({de, tipo: 'img', src: FOTO(n), kb, pos});

export const PLANOS: Plano[] = [
  {n: '1', de: 0, ate: w('carro', 1.54), lay: 'top', banner: true, midias: [v(0, '01_carro_estrada')]},
  {
    n: '2', de: w('carro', 1.54), ate: w('tequila', 4.08), lay: 'top', banner: true,
    etiqueta: {texto: 'Chrysler Turbine Car · 1963', em: w('carro', 1.54)},
    midias: [v(w('carro', 1.54), '02a_carro_frente'), v(w('até', 3.14), '02b_farol_leno')],
  },
  {n: '3', de: w('tequila', 4.08), ate: w('mas', 4.82), lay: 'top', banner: true, midias: [f(w('tequila', 4.08), 'tequila_display', 'in', '50% 28%')]},
  {
    n: '4', de: w('mas', 4.82), ate: w('ela', 8.6), lay: 'top', banner: true,
    midias: [v(w('mas', 4.82), '04c_desenho_projeto'), v(w('fortuna', 6.62), '04a_montagem_motor')],
  },
  {
    n: '5', de: w('ela', 8.6), ate: w('destruir', 11.0), lay: 'top', banner: true,
    midias: [v(w('ela', 8.6), '05a_carro_perfil'), v(w('decidiu', 9.5), '05b_carro_casa')],
  },
  {
    n: '6', de: w('destruir', 11.0), ate: w('Parece', 14.14), lay: 'top', banner: true,
    midias: [v(w('destruir', 11.0), '06a_destruicao_pilha'), v(w('todos', 12.42), '06b_destruicao_esmagado')],
  },
  {n: '7', de: w('Parece', 14.14), ate: w('Em', 16.96), lay: 'full', midias: []},
  {n: '8', de: w('Em', 16.96), ate: w('a', 18.88), lay: 'top', numero: {valor: '1963', em: w('1963', 17.14)}, midias: [v(w('Em', 16.96), '08_turbina_mesa')]},
  {
    n: '9', de: w('a', 18.88), ate: w('diferente', 21.68), lay: 'top', logo: {src: 'broll/logos/pentastar.svg', em: w('Chrysler', 19.22)},
    midias: [v(w('a', 18.88), '09a_painel_turbine'), v(w('um', 20.28), '09b_carro_lateral')],
  },
  {n: '10', de: w('diferente', 21.68), ate: w('Ele', 22.32), lay: 'top', midias: [v(w('diferente', 21.68), '10_traseira')]},
  {
    n: '11', de: w('Ele', 22.32), ate: w('usava', 26.34), lay: 'top',
    midias: [v(w('Ele', 22.32), '11a_cofre_motor'), v(w('como', 24.86), '11b_motor_museu')],
  },
  {n: '12', de: w('usava', 26.34), ate: w('uma', 29.26), lay: 'top', etiqueta: {texto: 'Motor a turbina', em: w('turbina', 27.06)}, midias: [v(w('usava', 26.34), '12_turbina_animacao')]},
  {n: '13', de: w('uma', 29.26), ate: w('E', 30.32), lay: 'top', midias: [v(w('uma', 29.26), '13_aviao_jato')]},
  {n: '14', de: w('E', 30.32), ate: w('podia', 31.46), lay: 'full', midias: []},
  {n: '15', de: w('podia', 31.46), ate: w('com', 33.2), lay: 'top', midias: [f(w('podia', 31.46), 'bomba_diesel', 'in', '12% 62%')]},
  {n: '16', de: w('com', 33.2), ate: w('com', 34.28), lay: 'top', midias: [f(w('com', 33.2), 'querosene_lata', 'out', '50% 52%')]},
  {n: '17', de: w('com', 34.28), ate: w('e', 35.16), lay: 'top', midias: [f(w('com', 34.28), 'bomba_vintage', 'in', '42% 45%')]},
  {n: '18', de: w('e', 35.16), ate: w('A', 37.74), lay: 'top', midias: [f(w('e', 35.16), 'tequila_shots', 'out', '45% 55%')]},
  {
    n: '19', de: w('A', 37.74), ate: w('e', 40.74), lay: 'top', numero: {valor: '55', unidade: 'UNIDADES', em: w('55', 38.94)},
    midias: [v(w('A', 37.74), '19a_linha_montagem'), v(39.3, '19b_carro_pista')],
  },
  {n: '20', de: w('e', 40.74), ate: w('E', 42.82), lay: 'top', midias: [v(w('e', 40.74), '20_entrega')]},
  {
    n: '21', de: w('E', 42.82), ate: w('que', 48.5), lay: 'top', numero: {valor: '+200', unidade: 'MOTORISTAS', em: w('200', 45.04)},
    midias: [v(w('E', 42.82), '21a_tulsa_familia'), v(w('mais', 44.54), '21d_tulsa_multidao'), v(w('comuns', 46.56), '21c_carro_sai')],
  },
  {
    n: '22', de: w('que', 48.5), ate: w('Só', 52.84), lay: 'top',
    midias: [v(w('que', 48.5), '22a_carro_bairro'), v(w('usando', 50.36), '22b_criancas_janela'), v(w('dia', 51.8), '22c_carro_manobra')],
  },
  {n: '23', de: w('Só', 52.84), ate: w('O', 55.32), lay: 'full', midias: []},
  {
    n: '24', de: w('O', 55.32), ate: w('Demorava', 58.76), lay: 'top',
    midias: [v(w('O', 55.32), '24a_leno_cidade'), v(w('combustível', 57.32), '24b_leno_rua')],
  },
  {n: '25', de: w('Demorava', 58.76), ate: w('e', 60.94), lay: 'top', midias: [v(w('Demorava', 58.76), '25_tulsa_arranca')]},
  {n: '26', de: w('e', 60.94), ate: w('A', 63.3), lay: 'top', midias: [v(w('e', 60.94), '04b_executivos_chassi')]},
  {
    n: '27', de: w('A', 63.3), ate: w('Mas', 68.28), lay: 'top',
    midias: [v(w('A', 63.3), '27a_perfil_estrada'), v(w('projeto', 64.84), '27b_casa_parado'), v(w('futuro', 66.38), '27c_estrada_terra')],
  },
  {n: '28', de: w('Mas', 68.28), ate: w('ela', 71.68), lay: 'full', midias: []},
  {
    n: '29', de: w('ela', 71.68), ate: w('Apenas', 75.88), lay: 'top', impacto: w('destruiu', 71.86),
    numero: {valor: '46', selo: 'DESTRUÍDOS', em: w('46', 72.56)},
    midias: [v(w('ela', 71.68), '29a_guindaste'), v(w('46', 72.56), '29b_esmagado2'), v(73.8, '29c_carregadeira')],
  },
  {
    n: '30', de: w('Apenas', 75.88), ate: w('e', 79.0), lay: 'top', numero: {valor: '9', selo: 'SOBREVIVERAM', em: w('9', 76.62)},
    midias: [v(w('Apenas', 75.88), '30a_leno_andando'), v(w('sobreviveram', 78.06), '30b_leno_lateral')],
  },
  {
    n: '31', de: w('e', 79.0), ate: w('Agora', 82.68), lay: 'top', etiqueta: {texto: 'Gilmore Car Museum · EUA', em: w('hoje', 79.64)},
    midias: [v(w('e', 79.0), '31a_museu_gilmore'), v(w('encontram-se', 81.08), '31b_museu_traseira')],
  },
  {n: '32', de: w('Agora', 82.68), ate: w('Ou', 88.3), lay: 'full', midias: []},
  {
    n: '33', de: w('Ou', 88.3), ate: w('Comenta', 91.32), lay: 'top',
    midias: [v(w('Ou', 88.3), '33a_leno_traseira'), v(w('experimentar', 89.38), '33b_grade_frente')],
  },
  {n: '34', de: w('Comenta', 91.32), ate: DURACAO, lay: 'full', midias: []},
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

// Compara em quadros, arredondados como na <Cena>: comparar segundos deixava a câmera 1 quadro atrás do painel
// (o painel já tinha saído e a câmera ainda estava no layout top, abrindo 1 quadro preto na troca para o full).
const q = (s: number) => Math.round(s * FPS);
export const planoEm = (t: number) => {
  const f = Math.round(t * FPS);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};
