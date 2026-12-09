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
  // `ate`: a etiqueta sai antes do fim do plano (quando entra um número no mesmo plano)
  etiqueta?: {texto: string; em: number; ate?: number};
  // `troca`: a unidade dá lugar a um selo amarelo na palavra indicada (o selo em cima não cabe até y 1500)
  numero?: {valor: string; unidade?: string; em: number; troca?: {selo: string; em: number}};
  logo?: {arquivo: string; largura: number; em: number};
  impacto?: number;
  zoom?: number;
  zoom2?: {em: number; valor: number};
};

const c = (n: string) => `broll/painel/${n}.mp4`;
const top = (n: string, de: number, ate: number, extra: Partial<Plano> = {}): Plano => ({n, de, ate, lay: 'top', clipe: c(n.padStart(2, '0')), ...extra});
const full = (n: string, de: number, ate: number, extra: Partial<Plano> = {}): Plano => ({n, de, ate, lay: 'full', ...extra});

const ESTRELAS = 'estrelas';

export const PLANOS: Plano[] = [
  // Gancho (banner do 1 ao 12): troca de imagem a cada 1–2 s
  top('1', 0, w('Chevrolet', 0.72), {banner: true, impacto: w('Bateram', 0)}),
  top('2', w('Chevrolet', 0.72), w('2014', 1.84), {banner: true, logo: {arquivo: 'logo/chevrolet.png', largura: 300, em: w('Chevrolet', 0.72)}}),
  top('3', w('2014', 1.84), w('2017', 2.88), {banner: true, numero: {valor: '2014', em: w('2014', 1.84)}}),
  top('4', w('2017', 2.88), w('2018', 4.02), {banner: true, numero: {valor: '2017', em: w('2017', 2.88)}}),
  top('5', w('2018', 4.02), w('2019', 4.96), {banner: true, numero: {valor: '2018', em: w('2018', 4.02)}}),
  top('6', w('2019', 4.96), w('adivinha', 6.02), {banner: true, numero: {valor: '2019', em: w('2019', 4.96)}}),
  top('7', w('adivinha', 6.02), w('que', 7.54), {banner: true}),
  top('8', w('que', 7.54), w('teste', 9.1), {banner: true}),
  top('9', w('teste', 9.1), w('Em', 10.24), {banner: true, etiqueta: {texto: 'Latin NCAP · teste de colisão', em: w('teste', 9.1)}}),
  top('10', w('Em', 10.24), w('a', 11.9), {banner: true}),
  top('11', w('a', 11.9), w('abriu', 13.76), {banner: true}),
  top('12', w('abriu', 13.76), w('Já', 15.1), {banner: true, impacto: w('abriu', 13.76)}),
  // Ênfase e chamada para seguir
  full('13', w('Já', 15.1), w('E', 17.82), {zoom: 1.35}),
  full('14', w('E', 17.82), w('O', 22.84), {zoom: 1.3, zoom2: {em: w('seguir', 21.78), valor: 1.1}}),
  // Resultados ano a ano
  top('15', w('O', 22.84), w('Em', 24.14)),
  top('16', w('Em', 24.14), w('só', 25.34), {numero: {valor: '2014', em: w('2014', 24.32)}}),
  top('17', w('só', 25.34), w('3', 26.74)),
  top('18', w('3', 26.74), w('Em', 27.62), {numero: {valor: '3', unidade: ESTRELAS, em: w('3', 26.74)}}),
  top('19', w('Em', 27.62), w('com', 28.84), {numero: {valor: '2017', em: w('2017', 27.86)}}),
  top('20', w('com', 28.84), w('teste', 30.04)),
  top('21', w('teste', 30.04), w('0', 31.06)),
  top('22', w('0', 31.06), w('A', 32.04), {numero: {valor: '0', unidade: ESTRELAS, em: w('0', 31.06)}}),
  // "A porta traseira abriu": a única tomada da porta abrindo já está no plano 12 → Alberto em tela cheia
  full('23', w('A', 32.04), w('Em', 33.52), {zoom: 1.35}),
  top('24', w('Em', 33.52), w('depois', 35.12), {numero: {valor: '2018', em: w('2018', 33.8)}}),
  top('25', w('depois', 35.12), w('a', 36.78), {logo: {arquivo: 'logo/gm.png', largura: 190, em: w('GM', 35.8)}}),
  top('26', w('a', 36.78), w('3', 37.62)),
  top('27', w('3', 37.62), w('Não', 38.54), {numero: {valor: '3', unidade: ESTRELAS, em: w('3', 37.62)}}),
  full('28', w('Não', 38.54), w('E', 40.18), {zoom: 1.35}),
  // A virada: nova geração
  top('29', w('E', 40.18), w('Bom', 42.44), {
    etiqueta: {texto: 'Novo Onix · 2ª geração', em: w('nova', 40.44), ate: w('2019', 41.28)},
    numero: {valor: '2019', em: w('2019', 41.28)},
  }),
  top('30', w('Bom', 42.44), w('tirou', 44.26)),
  top('31', w('tirou', 44.26), w('5', 45.32)),
  top('32', w('5', 45.32), w('E', 48.14), {numero: {valor: '5', unidade: ESTRELAS, em: w('5', 45.32), troca: {selo: 'Nota máxima', em: w('nota', 47.0)}}}),
  // Pergunta e chamada para comentar
  full('33', w('E', 48.14), w('Comenta', 51.32), {zoom: 1.3}),
  full('34', w('Comenta', 51.32), DURACAO, {zoom: 1.15}),
];

// Compara em quadros, arredondados como na <Cena>: comparar segundos deixava a câmera 1 quadro atrás do painel.
const q = (s: number) => Math.round(s * FPS);
export const planoEm = (t: number) => {
  const f = Math.round(t * FPS);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};
