import {DURACAO, FPS, w} from './base';

// Layouts do briefing (3.2). Tela dividida é sempre Alberto em cima (top): Alberto 0–1035, imagem 1035–1920.
// full: Alberto em tela cheia.
export type Layout = 'top' | 'full';

export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3).
export const LEGENDA_Y = {topBanner: 1160, top: 1150, full: 1335};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  // clipe já recortado no tamanho do painel (broll/painel/NN.mp4, gerado por broll/painel.py)
  clipe?: string;
  banner?: boolean;
  etiqueta?: {texto: string; em: number};
  numero?: {valor: string; selo?: string; em: number};
  selo?: {texto: string; em: number};
  logo?: number;
  impacto?: number;
  zoom?: number;
  zoom2?: {em: number; valor: number};
};

const c = (n: string) => `broll/painel/${n}.mp4`;
const top = (n: string, de: number, ate: number, extra: Partial<Plano> = {}): Plano => ({n, de, ate, lay: 'top', clipe: c(n.padStart(2, '0')), ...extra});
const full = (n: string, de: number, ate: number, extra: Partial<Plano> = {}): Plano => ({n, de, ate, lay: 'full', ...extra});

export const PLANOS: Plano[] = [
  // Gancho: banner do 1 ao 7
  top('1', 0, w('botão', 1.48), {banner: true}),
  top('2', w('botão', 1.48), w('super', 3.2), {banner: true}),
  top('3', w('super', 3.2), w('o', 4.58), {banner: true}),
  top('4', w('o', 4.58), w('estourar', 6.14), {banner: true}),
  top('5', w('estourar', 6.14), w('E', 7.0), {banner: true, impacto: w('estourar', 6.14)}),
  top('6', w('E', 7.0), w('fabricante', 8.66), {banner: true}),
  top('7', w('fabricante', 8.66), w('E', 10.86), {banner: true}),
  // CTA seguir
  full('8', w('E', 10.86), w('Esse', 17.06), {zoom: 1.12, zoom2: {em: w('já', 15.1), valor: 1.25}}),
  // O carro
  top('10', w('Esse', 17.06), w('Viper', 18.56), {logo: w('Dodge', 18.2)}),
  top('11', w('Viper', 18.56), w('2013', 20.9), {etiqueta: {texto: 'Dodge Viper · 5ª geração', em: w('Viper', 18.56)}}),
  top('12', w('2013', 20.9), w('2017', 22.1), {numero: {valor: '2013', selo: 'DE', em: w('2013', 20.9)}}),
  top('13', w('2017', 22.1), w('a', 23.28), {numero: {valor: '2017', selo: 'ATÉ', em: w('2017', 22.1)}}),
  top('14', w('a', 23.28), w('fibra', 24.54)),
  top('15', w('fibra', 24.54), w('bem', 26.26)),
  {...top('15b', w('bem', 26.26), w('Só', 27.14)), clipe: c('15b')},
  full('16', w('Só', 27.14), w('A', 29.52)),
  top('17', w('A', 29.52), w('a', 31.58)),
  // "conduz a eletricidade": sem imagem validada, Alberto em tela cheia
  full('18', w('a', 31.58), w('essa', 33.82)),
  top('19', w('essa', 33.82), w('desembaçador', 36.4)),
  top('20', w('desembaçador', 36.4), w('O', 38.0), {etiqueta: {texto: 'Desembaçador traseiro', em: w('desembaçador', 36.4)}}),
  // Consequências
  full('21', w('O', 38.0), w('Hum', 38.94)),
  top('22', w('Hum', 38.94), w('fumaça', 40.78)),
  top('23', w('fumaça', 40.78), w('E', 42.7)),
  top('24', w('E', 42.7), w('estourou', 44.1), {etiqueta: {texto: 'Dodge Viper ACR', em: w('E', 42.7)}}),
  top('25', w('estourou', 44.1), w('explosão', 46.18), {impacto: w('estourou', 44.1)}),
  top('26', w('explosão', 46.18), w('ligar', 48.22)),
  top('27', w('ligar', 48.22), w('E', 49.02)),
  // Virada
  full('28', w('E', 49.02), w('Uma', 52.66), {zoom: 1.18}),
  top('29', w('Uma', 52.66), w('Isso', 54.46), {selo: {texto: 'Solução oficial', em: w('fita', 53.04)}}),
  full('30', w('Isso', 54.46), w('A', 55.68)),
  top('31', w('A', 55.68), w('colocar', 58.36), {etiqueta: {texto: 'Boletim técnico Dodge · 2017', em: w('oficinas', 57.18)}}),
  top('32', w('colocar', 58.36), w('o', 60.02)),
  top('33', w('o', 60.02), w('para', 62.06)),
  top('34', w('para', 62.06), w('E', 64.48)),
  // Pergunta e CTA comentar
  full('35', w('E', 64.48), w('gambiarra', 67.34), {zoom: 1.12}),
  top('36', w('gambiarra', 67.34), w('Comenta', 69.96)),
  full('37', w('Comenta', 69.96), DURACAO),
];

// Compara em quadros, arredondados como na <Cena>: comparar segundos deixava a câmera 1 quadro atrás do painel.
const q = (s: number) => Math.round(s * FPS);
export const planoEm = (t: number) => {
  const f = Math.round(t * FPS);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};
