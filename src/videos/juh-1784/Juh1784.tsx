import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {COR, Cena, DURACAO, Fontes, H, MASTER, SERIFA, SFPRO, W, arq, clamp, useT, w} from './base';
import {PALAVRAS} from './dados';

// Camadas: Juh (uma instância do master; escala fixa por plano) → imagens do banco (mudas, metade de cima)
// → tarjas → legenda palavra a palavra. Só a voz tratada (−14 LUFS): sem efeito sonoro e sem música.

const COBRE = W / MASTER.w; // 0,5: o master 2160×3840 cobre o quadro 1080×1920
const EMENDA = 960; // tela dividida 50/50: imagem 0–960, Juh 960–1920
const JANELA = (H - EMENDA) / COBRE; // 1920 px do master cabem na metade de baixo
const TARJA_BASE = 1300; // tela cheia: base da tarja ≈ 30 px acima da legenda (identidade 6)
const ETIQUETA_BASE = EMENDA - 30; // tela dividida: base da imagem de cima, sem tocar a emenda
const TOPO_TARJA_FINAL = 1100; // a tarja dupla (2 caixas) ocupa ≈ 1100–1300
const TOPO_TARJA_MEIO = 1140; // a tarja de meio (2 linhas) ocupa ≈ 1140–1300

// ---------- Linha do tempo (plano.md) ----------

const T = {
  segunda: w('segunda-feira', 3.74),
  todas: w('todas', 7.9),
  cofre: w('do', 9.84),
  aceleradores: w('aceleradores', 10.64),
  calculadoras: w('calculadoras', 11.52),
  contratos: w('contratos', 13.9),
  se: w('se', 16.26),
  porque: w('porque', 18.84),
  final: DURACAO - 5,
};
const FIM_DIVIDIDA = w('se', 16.26) - 0.12; // logo depois de "milionário" (16,14)

// Zona da cabeça por plano: união das caixas (a cada 1/6 s) de projetos/032. Juh 1784/frames/rosto.json,
// com 55% da altura do rosto acima (cabelo) e 110% abaixo do topo da caixa (queixo).
type Plano = {de: number; ate: number; rosto: ZonaRosto};
const DIVIDIDA: Plano[] = [
  {de: 0, ate: T.segunda, rosto: {x0: 250, y0: 279, x1: 2056, y1: 2214}},
  {de: T.segunda, ate: T.todas, rosto: {x0: 73, y0: 203, x1: 1585, y1: 2122}},
  {de: T.todas, ate: T.cofre, rosto: {x0: 83, y0: 116, x1: 1507, y1: 2039}},
  {de: T.cofre, ate: T.aceleradores, rosto: {x0: 289, y0: 231, x1: 1526, y1: 1927}},
  {de: T.aceleradores, ate: T.calculadoras, rosto: {x0: 199, y0: 220, x1: 1589, y1: 1960}},
  {de: T.calculadoras, ate: T.contratos, rosto: {x0: 232, y0: 168, x1: 1612, y1: 1976}},
  {de: T.contratos, ate: FIM_DIVIDIDA, rosto: {x0: 167, y0: 157, x1: 1605, y1: 2169}},
];
// Tela cheia, escala 1,0 (o zoom 1,25 levaria o queixo para baixo das tarjas: plano.md).
const CHEIA: (Plano & {limite: number})[] = [
  {de: FIM_DIVIDIDA, ate: T.porque, rosto: {x0: 131, y0: 59, x1: 1734, y1: 2160}, limite: TOPO_TARJA_MEIO},
  {de: T.porque, ate: DURACAO, rosto: {x0: 95, y0: 17, x1: 1612, y1: 2057}, limite: TOPO_TARJA_FINAL},
];

type Imagem = {de: number; ate: number; clipe: string; vel?: number; pos?: string};
const TOPO: Imagem[] = [
  {de: 0, ate: T.segunda, clipe: 'broll/workshop2.mp4', pos: '50% 50%'},
  {de: T.segunda, ate: T.todas, clipe: 'broll/aula-1155.mp4', pos: '50% 50%'},
  {de: T.todas, ate: T.cofre, clipe: 'broll/aula-6301.mp4', pos: '50% 38%'},
  {de: T.cofre, ate: T.aceleradores, clipe: 'broll/cofre-logo.mp4', vel: 1.3, pos: '50% 50%'},
  {de: T.aceleradores, ate: T.calculadoras, clipe: 'broll/ferramentas.mp4', pos: '50% 45%'},
  {de: T.calculadoras, ate: T.contratos, clipe: 'broll/calculadora.mp4', vel: 1.3, pos: '50% 75%'}, // gráfico de custos inteiro
  {de: T.contratos, ate: FIM_DIVIDIDA, clipe: 'broll/aula-0833.mp4', pos: '50% 32%'},
];

// ---------- Juh ----------

// Metade de baixo: largura inteira do master; a janela de 1920 px do master assenta pelo queixo
// (20 px de folga) e pode perder no máximo 220 px de cabelo, que fica sob a legenda.
const janelaDividida = (p: Plano) => {
  const cabe = p.rosto.y1 - p.rosto.y0 + 40 <= JANELA;
  const topo = Math.max(0, cabe ? (p.rosto.y0 + p.rosto.y1 - JANELA) / 2 : p.rosto.y1 + 20 - JANELA);
  if (p.rosto.y1 > topo + JANELA || p.rosto.y0 < topo - 220) {
    throw new Error(`Cabeça não cabe na metade de baixo no plano ${p.de.toFixed(2)}s.`);
  }
  return -topo * COBRE;
};

// Tela cheia: escala 1,0 (o master cobre o quadro). Erro cedo se o queixo descer até a tarja do plano.
const conferirCheia = (p: Plano & {limite: number}) => {
  if (p.rosto.y1 * COBRE > p.limite) throw new Error(`Queixo sob a tarja no plano ${p.de.toFixed(2)}s.`);
};
CHEIA.forEach(conferirCheia);
DIVIDIDA.forEach(janelaDividida);

const Master: React.FC<{y?: number}> = ({y = 0}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, height: MASTER.h * COBRE}}>
    <OffthreadVideo src={arq('video/master.mp4')} muted style={{width: '100%', height: '100%'}} />
  </div>
);

const emDividida = (t: number) => t < FIM_DIVIDIDA;

const Juh: React.FC = () => {
  const t = useT();
  if (emDividida(t)) {
    const p = DIVIDIDA.find((k) => t >= k.de && t < k.ate) ?? DIVIDIDA[DIVIDIDA.length - 1];
    return (
      <div style={{position: 'absolute', left: 0, top: EMENDA, width: W, height: H - EMENDA, overflow: 'hidden'}}>
        <Master y={janelaDividida(p)} />
      </div>
    );
  }
  return <Master />;
};

const Clipe: React.FC<{i: Imagem}> = ({i}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: EMENDA, overflow: 'hidden', background: '#000'}}>
    <OffthreadVideo src={arq(i.clipe)} muted playbackRate={i.vel ?? 1} style={{width: W, height: EMENDA, objectFit: 'cover', objectPosition: i.pos ?? '50% 50%'}} />
  </div>
);

// ---------- Tarjas ----------

const entrada = (t: number, em: number) => ({
  opacity: interpolate(t, [em, em + 0.12], [0, 1], clamp),
  translate: `0 ${interpolate(t, [em, em + 0.15], [14, 0], clamp)}px`,
});

type Trecho = string | {d: string}; // {d} = destaque (dourado na caixa preta, vinho na tarja de meio)

const Linha: React.FC<{partes: Trecho[]; destaque: string}> = ({partes, destaque}) => (
  <>
    {partes.map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} style={{color: destaque}}>{p.d}</span>))}
  </>
);

// Caixa branca + caixa preta com borda vinho, ancoradas pela base (`base`).
const TarjaDupla: React.FC<{em: number; base: number; branca: string; preta: Trecho[][]}> = ({em, base, branca, preta}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - base, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...entrada(t, em)}}>
      <div style={{background: COR.branco, color: COR.preto, fontFamily: SERIFA, fontWeight: 700, fontSize: 54, lineHeight: 1, padding: '20px 30px 16px', textTransform: 'uppercase', textAlign: 'center'}}>
        {branca}
      </div>
      <div
        style={{
          background: COR.preto,
          color: COR.branco,
          border: `4px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.12,
          padding: '14px 30px 12px',
          textAlign: 'center',
          textTransform: 'uppercase',
          maxWidth: 900,
        }}
      >
        {preta.map((l, k) => (
          <div key={k}>
            <Linha partes={l} destaque={COR.dourado} />
          </div>
        ))}
      </div>
    </div>
  );
};

// Tarja de meio: branca com destaque vinho, base logo acima da legenda.
const TarjaMeio: React.FC<{em: number; linhas: Trecho[][]}> = ({em, linhas}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: H - TARJA_BASE, display: 'flex', justifyContent: 'center', ...entrada(t, em)}}>
      <div
        style={{
          background: COR.branco,
          color: COR.preto,
          borderLeft: `10px solid ${COR.vinho}`,
          fontFamily: SERIFA,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.12,
          padding: '16px 30px 13px',
          textAlign: 'center',
          textTransform: 'uppercase',
          boxShadow: '0 6px 18px rgba(0,0,0,.3)',
        }}
      >
        {linhas.map((l, k) => (
          <div key={k}>
            <Linha partes={l} destaque={COR.vinho} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- Legenda palavra a palavra ----------

// Grupos de até 3 palavras e 24 caracteres; pausa > 0,3 s abre grupo novo.
const GRUPOS: number[][] = (() => {
  const g: number[][] = [];
  PALAVRAS.forEach(([p, s], i) => {
    const atual = g[g.length - 1];
    const texto = atual ? [...atual.map((k) => PALAVRAS[k][0]), p].join(' ') : '';
    const pausa = i > 0 ? s - PALAVRAS[i - 1][2] : 0;
    // a tela muda de layout: o grupo não atravessa a troca
    const troca = atual && emDividida(PALAVRAS[atual[0]][1]) !== emDividida(s);
    if (!atual || atual.length >= 3 || texto.length > 24 || pausa > 0.3 || troca) g.push([i]);
    else atual.push(i);
  });
  return g;
})();

const Legenda: React.FC = () => {
  const t = useT();
  const gi = GRUPOS.findIndex((g, k) => t >= PALAVRAS[g[0]][1] && t < (GRUPOS[k + 1] ? PALAVRAS[GRUPOS[k + 1][0]][1] : Infinity));
  if (gi < 0) return null;
  const g = GRUPOS[gi];
  const fim = PALAVRAS[g[g.length - 1]][2];
  if (t > fim + 0.6) return null;
  // tela cheia: centro em y 1365; tela dividida: topo da metade da Juh (≈ 1000–1060)
  const centro = emDividida(t) ? 1030 : 1365;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: centro - 35,
        height: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 13,
        fontFamily: SFPRO,
        fontWeight: 700,
        fontSize: 49,
        color: COR.branco,
        // sombra escura forte: a parede do salão atrás do cabelo é clara
        textShadow: '0 2px 12px rgba(0,0,0,.85), 0 0 4px rgba(0,0,0,.8), 0 0 2px rgba(0,0,0,.9)',
      }}
    >
      {g.map((k) => {
        const [p, s] = PALAVRAS[k];
        if (t < s) return null; // a palavra nunca aparece antes de ser dita
        return (
          <span key={k} style={{display: 'inline-block', opacity: interpolate(t, [s, s + 0.06], [0, 1], clamp), translate: `0 ${interpolate(t, [s, s + 0.1], [8, 0], clamp)}px`}}>
            {p}
          </span>
        );
      })}
    </div>
  );
};

export const Juh1784: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fontes />
    <Audio src={arq('audio/voz.wav')} />
    <Juh />
    {TOPO.map((i) => (
      <Cena key={i.clipe} de={i.de} ate={i.ate}>
        <Clipe i={i} />
      </Cena>
    ))}

    {/* abertura (copy): "ÚLTIMA CHAMADA: SEGUNDA, 9/11, 10H", na base da imagem de cima */}
    <Cena de={0} ate={T.todas}>
      <TarjaDupla em={0} base={ETIQUETA_BASE} branca="Última chamada:" preta={[['segunda, ', {d: '9/11, 10H'}]]} />
    </Cena>
    {/* meio (copy): "AINDA NÃO SE INSCREVEU? É AGORA" em "Se você ainda não recebeu, o seu momento é agora" */}
    <Cena de={T.se} ate={T.final}>
      <TarjaMeio em={T.se} linhas={[['Ainda não se inscreveu?'], [{d: 'É agora'}]]} />
    </Cena>
    {/* final (copy), últimos 5 s: "ÚLTIMA CHAMADA: CLIQUE EM SAIBA MAIS" */}
    <Cena de={T.final} ate={DURACAO}>
      <TarjaDupla em={T.final} base={TARJA_BASE} branca="Última chamada:" preta={[['clique em ', {d: 'saiba mais'}]]} />
    </Cena>
    <Legenda />
  </AbsoluteFill>
);
