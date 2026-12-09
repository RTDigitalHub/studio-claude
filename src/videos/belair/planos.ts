import {DURACAO, FPS, w} from './base';

// Layouts do briefing (3.2). Tela dividida é sempre Alberto em cima (top): Alberto 0–1035, imagem 1035–1920.
// full: Alberto em tela cheia. Sem banner neste vídeo: a zona do rosto medida (CABECA_TOP, dados.ts) não
// cabe na área reduzida pelo banner (944 px) na escala que cobre a largura — ver plano.md.
export type Layout = 'top' | 'full';

export const AREA = {
  top: {cam: [0, 1035], painel: [1035, 1920]},
  full: {cam: [0, 1920], painel: [0, 0]},
} as const;

// Centro vertical da legenda (briefing 3.3). Sem banner, "top" usa sempre a posição sem banner.
export const LEGENDA_Y = {top: 1150, full: 1335};

export type Plano = {
  n: string;
  de: number;
  ate: number;
  lay: Layout;
  // clipe já recortado no tamanho do painel (broll/painel/NN.mp4, gerado por broll/painel.py)
  clipe?: string;
  etiqueta?: {texto: string; em: number; ate?: number};
  numero?: {valor: string; unidade?: string; em: number};
  logo?: {arquivo: string; largura: number; em: number};
  impacto?: number;
  zoom?: number;
  zoom2?: {em: number; valor: number};
};

const c = (n: string) => `broll/painel/${n}.mp4`;
const top = (n: string, de: number, ate: number, extra: Partial<Plano> = {}): Plano => ({n, de, ate, lay: 'top', clipe: c(n), ...extra});
const full = (n: string, de: number, ate: number, extra: Partial<Plano> = {}): Plano => ({n, de, ate, lay: 'full', ...extra});

export const PLANOS: Plano[] = [
  // Gancho: Bel Air 1959 × Malibu 2009, a 65 km/h (abertura rápida, briefing 4)
  top('01', 0, w('1959', 1.82), {
    etiqueta: {texto: 'BEL AIR · 1959', em: w('Bel Air', 0.94), ate: w('1959', 1.82)},
    logo: {arquivo: 'logo/chevrolet.png', largura: 260, em: w('Bel Air', 0.94)},
  }),
  top('02', w('1959', 1.82), w('Malibu', 3.96), {numero: {valor: '1959', em: w('1959', 1.82)}}),
  top('03', w('Malibu', 3.96), w('2009', 4.66), {etiqueta: {texto: 'MALIBU · 2009', em: w('Malibu', 3.96), ate: w('2009', 4.66)}}),
  top('04', w('2009', 4.66), w('pasmem', 7.58), {numero: {valor: '2009', em: w('2009', 4.66)}}),
  // impacto (briefing 3.11): 1 nos primeiros ~8 s, na palavra mais forte do gancho
  top('05', w('pasmem', 7.58), w('65', 8.38), {impacto: w('pasmem', 7.58)}),
  top('06', w('65', 8.38), w('Consegue', 10.86), {numero: {valor: '65', unidade: 'KM/H', em: w('65', 8.38)}}),
  // Ênfase e chamada para seguir
  full('07', w('Consegue', 10.86), w('E', 12.38), {zoom: 1.3}),
  full('08', w('E', 12.38), w('O', 17.94), {zoom: 1.25, zoom2: {em: w('seguir', 16.92), valor: 1.1}}),
  // O resultado: Malibu primeiro
  top('09', w('O', 17.94), w('A', 19.24)),
  top('10', w('A', 19.24), w('O', 23.16)),
  top('11', w('O', 23.16), w('E', 28.28)),
  // "E o Bel Air?" — pergunta de contraste
  full('12', w('E', 28.28), w('Bom', 30.0), {zoom: 1.3}),
  // O Bel Air: cabine desmorona
  top('13', w('Bom', 30.0), w('E', 32.18)),
  top('14', w('E', 32.18), w('O', 36.74)),
  // O presidente do instituto (Adrian Lund) resume o teste
  top('15', w('O', 36.74), w('A', 39.56), {etiqueta: {texto: 'IIHS · ADRIAN LUND, PRESIDENTE', em: w('presidente', 36.94)}}),
  top('16', w('A', 39.56), w('Dizem', 42.96)),
  top('17', w('Dizem', 42.96), w('E', 48.94)),
  // Pergunta e CTA final
  full('18', w('E', 48.94), DURACAO, {zoom: 1.15}),
];

// Compara em quadros, arredondados como na <Cena>: comparar segundos deixava a câmera 1 quadro atrás do painel.
const q = (s: number) => Math.round(s * FPS);
export const planoEm = (t: number) => {
  const f = Math.round(t * FPS);
  return PLANOS.find((p) => f >= q(p.de) && f < q(p.ate)) ?? PLANOS[PLANOS.length - 1];
};
