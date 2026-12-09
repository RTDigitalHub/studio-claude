import React from 'react';
import {AbsoluteFill, Img, interpolate} from 'remotion';
import {COR, FONTE, H, W, arq, clamp, suave, useEm, useMola, useT} from './base';
import {Ico, type NomeIcone} from './icones';
import {ComTema, Destaque, TEMAS, useTema, type NomeTema} from './tema';

// ---------- Áreas de palco por layout (plano.md) ----------

export const PALCO = {
  dividida: {left: 60, top: 215, width: 960, height: 320}, // B: acima da legenda e da cabeça
  cheia: {left: 60, top: 230, width: 960, height: 900}, // C (a legenda fica em 1215–1400)
  topo: {left: 60, top: 212, width: 960, height: 110}, // A: faixa acima da cabeça
  tronco: {left: 60, top: 962, width: 960, height: 150}, // A: entre o queixo (≤ 948 mesmo no A+) e a legenda (1130)
};
export type Area = keyof typeof PALCO;

const temaDaArea = (area: Area): NomeTema => (area === 'topo' || area === 'tronco' ? 'camera' : 'azul');

// `de`: quando o layout muda junto com a cena, o palco só aparece com a câmera ~70% assentada.
export const Palco: React.FC<{area: Area; tema?: NomeTema; de?: number; ate?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  area,
  tema,
  de,
  ate,
  children,
  style,
}) => {
  const t = useT();
  const entra = de === undefined ? 1 : interpolate(t, [de + 0.5, de + 0.85], [0, 1], {...clamp, easing: suave});
  const sai = ate === undefined ? 1 : interpolate(t, [ate - 0.3, ate], [1, 0], {...clamp, easing: suave});
  return (
    <ComTema tema={tema ?? temaDaArea(area)}>
      <div style={{position: 'absolute', ...PALCO[area], opacity: entra * sai, ...style}}>{children}</div>
    </ComTema>
  );
};

// Fundo da tela cheia no tema da cena (azul com brilho quente, ou branco limpo), com entrada e saída suaves.
export const FundoCheio: React.FC<{tema: NomeTema; de: number; ate: number; entrada?: boolean}> = ({tema, de, ate, entrada = true}) => {
  const t = useT();
  const k = Math.min(
    entrada ? interpolate(t, [de + 0.15, de + 0.75], [0, 1], {...clamp, easing: suave}) : 1,
    interpolate(t, [ate - 0.35, ate], [1, 0], {...clamp, easing: suave}),
  );
  const fundo =
    tema === 'branco'
      ? 'radial-gradient(ellipse 90% 60% at 50% 35%, #ffffff 0%, #eef1f6 70%, #e3e8ef 100%)'
      : `radial-gradient(ellipse 70% 40% at 50% 30%, rgba(247,182,18,.10), transparent 70%), radial-gradient(ellipse 120% 80% at 50% 45%, #0f2440 0%, ${COR.fundo} 65%, #050e19 100%)`;
  return <AbsoluteFill style={{width: W, height: H, background: fundo, opacity: k}} />;
};

// Entrada com mola (sobe, cresce e aparece).
export const Entra: React.FC<{em: number; de?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({em, de = 50, style, children}) => {
  const m = useMola(em);
  const t = useT();
  if (t < em - 0.05) return null;
  return <div style={{opacity: Math.min(1, m * 1.6), translate: `0px ${de * (1 - m)}px`, scale: String(0.9 + 0.1 * m), ...style}}>{children}</div>;
};

export const Coluna: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 26, style}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap, width: '100%', height: '100%', ...style}}>
    {children}
  </div>
);

export const Fila: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 40, style}) => (
  <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap, width: '100%', ...style}}>{children}</div>
);

// ---------- Ícone animado ----------

export type EstadoIcone = 'aceso' | 'normal' | 'apagado';

// Ícone que entra com mola. Estados mudam no tempo: acende (amarelo com brilho) ou apaga; selo ✓/✗ opcional.
export const Ic: React.FC<{
  nome: NomeIcone;
  em: number;
  tamanho?: number;
  estado?: EstadoIcone;
  acende?: number;
  apaga?: number;
  selo?: 'ok' | 'x';
  emSelo?: number;
  rotulo?: string;
  tamRotulo?: number;
  style?: React.CSSProperties;
}> = ({nome, em, tamanho = 150, estado = 'normal', acende, apaga, selo, emSelo, rotulo, tamRotulo, style}) => {
  const tm = useTema();
  const t = useT();
  const m = useMola(em, 14);
  let est = estado;
  if (acende !== undefined && t >= acende) est = 'aceso';
  if (apaga !== undefined && t >= apaga) est = 'apagado';
  const kAc = acende !== undefined ? interpolate(t, [acende, acende + 0.35], [0, 1], clamp) : est === 'aceso' ? 1 : 0;
  const cor = est === 'aceso' ? tm.destaque : est === 'apagado' ? tm.apagado : tm.texto;
  const ks = useMola(emSelo ?? 1e9, 12);
  if (t < em - 0.05) return null;
  return (
    <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: Math.min(1, m * 1.6), scale: String(0.6 + 0.4 * m), ...style}}>
      {est === 'aceso' && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: tamanho / 2,
            width: tamanho * 2.2,
            height: tamanho * 2.2,
            translate: '-50% -50%',
            opacity: kAc,
            background: `radial-gradient(circle, rgba(247,182,18,${tm.nome === 'branco' ? 0.28 : 0.35}), transparent 62%)`,
          }}
        />
      )}
      <div style={{position: 'relative', filter: tm.nome === 'camera' ? 'drop-shadow(0 4px 12px rgba(0,0,0,.7))' : undefined}}>
        <Ico nome={nome} tamanho={tamanho} cor={cor} recorte={tm.nome === 'camera' ? COR.fundo : tm.recorte} />
        {selo && ks > 0 && (
          <div style={{position: 'absolute', right: -tamanho * 0.12, bottom: -tamanho * 0.06, scale: String(ks)}}>
            <Ico nome={selo} tamanho={tamanho * 0.45} cor={selo === 'ok' ? tm.destaque : '#e5484d'} recorte={tm.nome === 'branco' ? '#fff' : COR.fundo} />
          </div>
        )}
      </div>
      {rotulo && (
        <div
          style={{
            fontFamily: FONTE,
            fontSize: tamRotulo ?? Math.max(30, tamanho * 0.26),
            color: est === 'apagado' ? tm.apagado : tm.texto,
            textAlign: 'center',
            lineHeight: 1.05,
            textShadow: tm.nome === 'camera' ? '0 3px 12px rgba(0,0,0,.8)' : undefined,
            maxWidth: Math.max(tamanho * 1.8, 240),
          }}
        >
          {rotulo}
        </div>
      )}
    </div>
  );
};

// ---------- Texto ----------

// Título que entra palavra por palavra (cada palavra no tempo em que é dita).
export const Titulo: React.FC<{partes: [string, number][]; tamanho?: number; destaque?: string[]; style?: React.CSSProperties}> = ({
  partes,
  tamanho = 96,
  destaque = [],
  style,
}) => {
  const t = useT();
  const tm = useTema();
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignContent: 'center',
        gap: `0 ${tamanho * 0.26}px`,
        fontFamily: FONTE,
        fontSize: tamanho,
        lineHeight: 1.1,
        color: tm.texto,
        textAlign: 'center',
        width: '100%',
        ...style,
      }}
    >
      {partes.map(([p, em], i) => {
        const k = interpolate(t, [em - 0.04, em + 0.3], [0, 1], {...clamp, easing: suave});
        return (
          <span key={i} style={{display: 'inline-block', opacity: k, translate: `0px ${24 * (1 - k)}px`}}>
            {destaque.includes(p) ? <Destaque k={k}>{p}</Destaque> : p}
          </span>
        );
      })}
    </div>
  );
};

export const frase = (texto: string, tempos: number[]): [string, number][] => texto.split(' ').map((p, i) => [p, tempos[Math.min(i, tempos.length - 1)]]);

export const Texto: React.FC<{em: number; tamanho?: number; cor?: 'texto' | 'suave' | 'apagado' | 'destaque'; children: React.ReactNode; style?: React.CSSProperties}> = ({
  em,
  tamanho = 52,
  cor = 'texto',
  children,
  style,
}) => {
  const tm = useTema();
  const c = cor === 'destaque' ? tm.destaqueTexto : tm[cor];
  return (
    <Entra em={em}>
      <div
        style={{
          fontFamily: FONTE,
          fontSize: tamanho,
          color: c,
          textAlign: 'center',
          lineHeight: 1.1,
          textShadow: tm.nome === 'camera' ? '0 3px 14px rgba(0,0,0,.85)' : undefined,
          ...style,
        }}
      >
        {children}
      </div>
    </Entra>
  );
};

export const Pilula: React.FC<{texto: string; em: number; cheia?: boolean; tamanho?: number; ic?: NomeIcone; style?: React.CSSProperties}> = ({
  texto,
  em,
  cheia = true,
  tamanho = 46,
  ic,
  style,
}) => {
  const tm = useTema();
  const fundo = cheia ? tm.destaque : tm.nome === 'branco' ? '#ffffff' : 'rgba(9,24,40,.86)';
  const cor = cheia ? COR.fundo : tm.nome === 'branco' ? COR.fundo : COR.amarelo;
  return (
    <Entra em={em} style={{display: 'flex', justifyContent: 'center', ...style}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: tamanho * 0.3,
          fontFamily: FONTE,
          fontSize: tamanho,
          padding: `${tamanho * 0.26}px ${tamanho * 0.65}px`,
          borderRadius: 999,
          background: fundo,
          color: cor,
          border: cheia ? 'none' : `3px solid ${COR.amarelo}`,
          boxShadow: cheia ? '0 0 40px rgba(247,182,18,.4), 0 8px 24px rgba(0,0,0,.35)' : '0 8px 26px rgba(0,0,0,.5)',
          whiteSpace: 'nowrap',
        }}
      >
        {ic && <Ico nome={ic} tamanho={tamanho * 1.05} cor={cor} recorte={fundo.startsWith('rgba') ? COR.fundo : fundo} />}
        {texto}
      </div>
    </Entra>
  );
};

// ---------- Um item de cada vez (palco baixo da tela dividida) ----------

export type Item = {t: string; em: number; ic?: NomeIcone; estado?: 'ok' | 'x' | 'aceso' | 'apagado' | 'risco'};
export const it = (t: string, em: number, ic?: NomeIcone, estado?: Item['estado']): Item => ({t, em, ic, estado});

// Ícone grande + texto curto; o item da vez entra subindo, o anterior sai; pontos marcam o progresso.
export const Sequencia: React.FC<{itens: Item[]; titulos?: [string, number, boolean?][]; tamanho?: number}> = ({itens, titulos = [], tamanho = 60}) => {
  const t = useT();
  const tm = useTema();
  let atual = -1;
  itens.forEach((x, i) => {
    if (t >= x.em - 0.05) atual = i;
  });
  const titulo = [...titulos].reverse().find(([, em]) => t >= em);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      {titulo && (
        <div style={{fontFamily: FONTE, fontSize: 40, letterSpacing: 3, color: titulo[2] === false ? tm.apagado : tm.destaqueTexto}}>{titulo[0]}</div>
      )}
      <div style={{position: 'relative', width: '100%', height: Math.max(tamanho * 3.5, 150)}}>
        {itens.map((x, i) => {
          if (i !== atual && i !== atual - 1) return null;
          const prox = itens[i + 1];
          const sai = prox ? interpolate(t, [prox.em - 0.05, prox.em + 0.25], [0, 1], {...clamp, easing: suave}) : 0;
          const entra = interpolate(t, [x.em - 0.05, x.em + 0.3], [0, 1], {...clamp, easing: suave});
          const estado = x.estado ?? 'aceso';
          const negativo = estado === 'apagado' || estado === 'risco' || estado === 'x';
          const corIc = negativo ? tm.apagado : estado === 'aceso' || estado === 'ok' ? tm.destaque : tm.texto;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 30,
                opacity: entra * (1 - sai),
                translate: `0px ${40 * (1 - entra) - 40 * sai}px`,
              }}
            >
              {x.ic && (
                <div style={{position: 'relative'}}>
                  <Ico nome={x.ic} tamanho={tamanho * 2} cor={corIc} recorte={tm.recorte} />
                  {(estado === 'ok' || estado === 'x') && (
                    <div style={{position: 'absolute', right: -16, bottom: -8}}>
                      <Ico nome={estado} tamanho={tamanho * 0.85} cor={estado === 'ok' ? tm.destaque : '#e5484d'} recorte={tm.recorte} />
                    </div>
                  )}
                </div>
              )}
              <span
                style={{
                  maxWidth: x.ic ? 640 : 880,
                  fontFamily: FONTE,
                  fontSize: tamanho,
                  lineHeight: 1.06,
                  textAlign: x.ic ? 'left' : 'center',
                  color: negativo ? tm.apagado : tm.texto,
                  textDecoration: estado === 'risco' ? 'line-through' : 'none',
                }}
              >
                {x.t}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', gap: 14}}>
        {itens.map((x, i) => (
          <div
            key={i}
            style={{
              width: i === atual ? 34 : 14,
              height: 14,
              borderRadius: 7,
              background: i <= atual ? (x.estado === 'x' || x.estado === 'apagado' || x.estado === 'risco' ? tm.apagado : tm.destaque) : tm.linha,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ---------- Números, relógio, medidor, barras ----------

// Card de contorno fino com número grande (referência "95%"): número no tom do texto, sufixo apagado.
export const Numero: React.FC<{em: number; para: number; de?: number; sufixo?: string; rotulo?: string; dur?: number; tamanho?: number; style?: React.CSSProperties}> = ({
  em,
  para,
  de = 0,
  sufixo = '',
  rotulo,
  dur = 0.9,
  tamanho = 190,
  style,
}) => {
  const t = useT();
  const tm = useTema();
  const v = Math.round(interpolate(t, [em, em + dur], [de, para], {...clamp, easing: suave}));
  return (
    <Entra em={em} style={style}>
      <div
        style={{
          position: 'relative',
          border: `2px solid ${tm.linha}`,
          borderRadius: 6,
          padding: '24px 50px 26px',
          textAlign: 'center',
          fontFamily: FONTE,
          color: tm.texto,
          background: tm.cartao,
          boxShadow: tm.nome === 'branco' ? tm.sombra : undefined,
        }}
      >
        <div style={{position: 'absolute', right: -2, top: -2, width: 5, height: '45%', background: tm.destaque}} />
        <div style={{position: 'absolute', right: -2, top: -2, height: 5, width: '60%', background: tm.destaque}} />
        <div style={{fontSize: tamanho, lineHeight: 1}}>
          {v}
          <span style={{color: tm.apagado}}>{sufixo}</span>
        </div>
        {rotulo && <div style={{fontSize: tamanho * 0.2, color: tm.suave, marginTop: 12}}>{rotulo}</div>}
      </div>
    </Entra>
  );
};

export const Relogio: React.FC<{em: number; dur?: number; de?: number; para?: number; texto: string; tamanho?: number}> = ({em, dur = 1.6, de = 0, para = 1, texto, tamanho = 260}) => {
  const t = useT();
  const tm = useTema();
  const p = interpolate(t, [em, em + dur], [de, para], {...clamp, easing: suave});
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <Entra em={em}>
      <div style={{position: 'relative', width: tamanho, height: tamanho, filter: tm.nome === 'camera' ? 'drop-shadow(0 4px 14px rgba(0,0,0,.7))' : undefined}}>
        <svg viewBox="0 0 100 100" width={tamanho} height={tamanho} style={{rotate: '-90deg'}}>
          <circle cx="50" cy="50" r={r} fill={tm.nome === 'camera' ? 'rgba(9,24,40,.8)' : 'none'} stroke={tm.linha} strokeWidth="5" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={tm.destaque} strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTE, fontSize: tamanho * 0.24, color: tm.texto}}>
          {texto}
        </div>
      </div>
    </Entra>
  );
};

export const Medidor: React.FC<{em: number; de?: number; para: number; dur?: number; rotulo: string; tamanho?: number}> = ({em, de = 0.1, para, dur = 1.5, rotulo, tamanho = 300}) => {
  const t = useT();
  const tm = useTema();
  const v = interpolate(t, [em, em + dur], [de, para], {...clamp, easing: suave});
  const tremor = v > 0.8 ? Math.sin(t * 40) * 2.5 : 0;
  const ang = -90 + 180 * v + tremor;
  return (
    <Entra em={em - 0.2}>
      <div style={{position: 'relative', width: tamanho, height: tamanho * 0.66, textAlign: 'center'}}>
        <svg viewBox="0 0 100 60" width={tamanho} height={tamanho * 0.6}>
          <path d="M8 54 A42 42 0 0 1 92 54" fill="none" stroke={tm.linha} strokeWidth="8" strokeLinecap="round" />
          <path d="M8 54 A42 42 0 0 1 92 54" fill="none" stroke={v > 0.75 ? '#e5484d' : tm.destaque} strokeWidth="8" strokeLinecap="round" strokeDasharray={132} strokeDashoffset={132 * (1 - v)} />
          <line x1="50" y1="54" x2={50 + 34 * Math.sin((ang * Math.PI) / 180)} y2={54 - 34 * Math.cos((ang * Math.PI) / 180)} stroke={tm.texto} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="54" r="4.5" fill={tm.texto} />
        </svg>
        <div style={{fontFamily: FONTE, fontSize: tamanho * 0.14, color: tm.texto}}>{rotulo}</div>
      </div>
    </Entra>
  );
};

export const Barras: React.FC<{barras: {rotulo: string; ic?: NomeIcone; de: number; para: number; em: number; acesa?: boolean}[]; tamanho?: number}> = ({barras, tamanho = 44}) => {
  const t = useT();
  const tm = useTema();
  return (
    <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30, height: '100%'}}>
      {barras.map((b, i) => {
        const v = interpolate(t, [b.em, b.em + 0.8], [b.de, b.para], {...clamp, easing: suave});
        return (
          <Entra key={i} em={Math.min(...barras.map((x) => x.em)) - 0.3}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              {b.ic && <Ico nome={b.ic} tamanho={tamanho * 1.9} cor={b.acesa ? tm.destaque : tm.texto} recorte={tm.recorte} />}
              <div style={{flex: 1}}>
                <div style={{fontFamily: FONTE, fontSize: tamanho, color: b.acesa ? tm.destaqueTexto : tm.texto, marginBottom: 10}}>{b.rotulo}</div>
                <div style={{height: 30, borderRadius: 15, background: tm.linha}}>
                  <div style={{height: '100%', width: `${v * 100}%`, borderRadius: 15, background: b.acesa ? tm.destaque : tm.apagado}} />
                </div>
              </div>
            </div>
          </Entra>
        );
      })}
    </div>
  );
};

// ---------- Bonecos (referência "se destacar") ----------

export const Boneco: React.FC<{aceso?: number; altura?: number; cor?: string; style?: React.CSSProperties}> = ({aceso = 0, altura = 260, cor, style}) => {
  const tm = useTema();
  const base = cor ?? (tm.nome === 'branco' ? '#9aa6b6' : '#4a5668');
  const c = aceso > 0 ? mistura(base, '#ffe28a', aceso) : base;
  return (
    <div style={{position: 'relative', width: altura * 0.42, height: altura, flex: 'none', ...style}}>
      <div style={{position: 'absolute', inset: -altura * 0.3, background: `radial-gradient(circle at 50% 55%, rgba(247,182,18,${0.5 * aceso}), transparent 60%)`}} />
      <svg viewBox="0 0 42 100" width={altura * 0.42} height={altura} style={{position: 'absolute'}}>
        <circle cx="21" cy="13" r="12" fill={c} />
        <rect x="3" y="29" width="36" height="40" rx="6" fill={c} />
        <rect x="9" y="64" width="11" height="34" rx="4" fill={c} />
        <rect x="22" y="64" width="11" height="34" rx="4" fill={c} />
      </svg>
    </div>
  );
};

const mistura = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((x, i) => Math.round(x + (pb[i] - x) * k)).join(',')})`;
};

export const Bonecos: React.FC<{em: number; n?: number; aceso?: number; emAceso?: number; altura?: number}> = ({em, n = 3, aceso = 1, emAceso, altura = 300}) => {
  const t = useT();
  const k = emAceso === undefined ? 0 : interpolate(t, [emAceso, emAceso + 0.6], [0, 1], {...clamp, easing: suave});
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: altura * 0.16}}>
      {Array.from({length: n}, (_, i) => (
        <Entra key={i} em={em + i * 0.08}>
          <Boneco altura={altura} aceso={i === aceso ? k : 0} style={{scale: String(i === aceso ? 1 + 0.08 * k : 1)}} />
        </Entra>
      ))}
    </div>
  );
};

// ---------- Linha tracejada animada entre dois pontos (referência "GOAL") ----------

export const Tracejado: React.FC<{x1: number; y1: number; x2: number; y2: number; em: number; dur?: number; cor?: string; largura?: number}> = ({x1, y1, x2, y2, em, dur = 0.5, cor, largura = 4}) => {
  const tm = useTema();
  const k = useEm(em, dur);
  return (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={cor ?? tm.suave} strokeWidth={largura} strokeDasharray="12 12" strokeLinecap="round" />
  );
};

// Ponto de luz (referência "GOAL").
export const PontoLuz: React.FC<{em: number; tamanho?: number; aceso?: boolean}> = ({em, tamanho = 46, aceso = true}) => {
  const m = useMola(em, 12);
  const tm = useTema();
  return (
    <div
      style={{
        width: tamanho,
        height: tamanho,
        borderRadius: '50%',
        scale: String(m),
        background: aceso ? tm.destaque : tm.apagado,
        boxShadow: aceso ? `0 0 0 ${tamanho * 0.22}px rgba(247,182,18,.18), 0 0 ${tamanho * 1.4}px rgba(247,182,18,.8)` : 'none',
      }}
    />
  );
};

// ---------- Roadmap: caminho tracejado com paradas numeradas que acendem na fala ----------

export const Roadmap: React.FC<{
  paradas: {n: string; ic: NomeIcone; rotulo: string; em: number}[];
  em: number;
  altura?: number;
  andarilho?: boolean; // boneco que caminha até a parada da vez
}> = ({paradas, em, altura = 860, andarilho = true}) => {
  const t = useT();
  const tm = useTema();
  const largura = 960;
  // pontos em zigue-zague de cima para baixo
  const pts = paradas.map((_, i) => ({x: i % 2 === 0 ? 230 : 730, y: 90 + (i * (altura - 200)) / Math.max(1, paradas.length - 1)}));
  const d = pts.map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `C${pts[i - 1].x} ${(pts[i - 1].y + p.y) / 2} ${p.x} ${(pts[i - 1].y + p.y) / 2} ${p.x} ${p.y}`)).join(' ');
  // quanto do caminho já foi percorrido
  let alvo = -1;
  paradas.forEach((p, i) => {
    if (t >= p.em - 0.1) alvo = i;
  });
  const seg = (i: number) => (i <= 0 ? 0 : i / (paradas.length - 1));
  const prog =
    alvo < 0
      ? 0
      : interpolate(t, [paradas[alvo].em - 0.5, paradas[alvo].em], [seg(alvo - 1), seg(alvo)], {...clamp, easing: suave});
  const kLinha = useEm(em, 0.6);
  const comp = 3000;
  const posBoneco = (() => {
    const f = prog * (paradas.length - 1);
    const i = Math.min(paradas.length - 2, Math.floor(f));
    const r = f - i;
    if (paradas.length < 2) return pts[0];
    const a = pts[i];
    const b = pts[i + 1];
    const y = a.y + (b.y - a.y) * r;
    const ease = r * r * (3 - 2 * r);
    return {x: a.x + (b.x - a.x) * ease, y};
  })();
  return (
    <div style={{position: 'relative', width: largura, height: altura}}>
      <svg width={largura} height={altura} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={d} fill="none" stroke={tm.linha} strokeWidth="10" strokeLinecap="round" strokeDasharray={comp} strokeDashoffset={comp * (1 - kLinha)} />
        <path d={d} fill="none" stroke={tm.destaque} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${comp * prog * 0.98} ${comp}`} />
        <path d={d} fill="none" stroke={tm.nome === 'branco' ? '#fff' : COR.fundo} strokeWidth="3" strokeDasharray="14 16" opacity={0.9} />
      </svg>
      {paradas.map((p, i) => {
        const aceso = t >= p.em;
        const lado = i % 2 === 0 ? 1 : -1;
        return (
          <div key={i} style={{position: 'absolute', left: pts[i].x, top: pts[i].y, translate: '-50% -50%'}}>
            <Entra em={Math.max(em, p.em - 0.6)} de={20}>
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: aceso ? tm.destaque : tm.nome === 'branco' ? '#fff' : '#132b48',
                  border: `4px solid ${aceso ? tm.destaque : tm.linha}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: aceso ? '0 0 60px rgba(247,182,18,.6)' : tm.nome === 'branco' ? tm.sombra : 'none',
                }}
              >
                <Ico nome={p.ic} tamanho={66} cor={aceso ? COR.fundo : tm.apagado} recorte={aceso ? tm.destaque : tm.nome === 'branco' ? '#fff' : '#132b48'} />
              </div>
            </Entra>
            <div
              style={{
                position: 'absolute',
                top: '50%',
                [lado > 0 ? 'left' : 'right']: 150,
                translate: '0 -50%',
                width: 360,
                textAlign: lado > 0 ? 'left' : 'right',
                opacity: interpolate(t, [p.em - 0.05, p.em + 0.3], [0, 1], clamp),
                fontFamily: FONTE,
              }}
            >
              <div style={{fontSize: 34, color: tm.destaqueTexto === COR.fundo ? tm.suave : tm.destaque}}>{p.n}</div>
              <div style={{fontSize: 48, color: tm.texto, lineHeight: 1.05}}>{p.rotulo}</div>
            </div>
          </div>
        );
      })}
      {andarilho && alvo >= 0 && (
        <div style={{position: 'absolute', left: posBoneco.x, top: posBoneco.y - 120, translate: '-50% 0'}}>
          <Boneco altura={110} aceso={1} />
        </div>
      )}
    </div>
  );
};

// ---------- Cabo de guerra: os dois puxam, um vence e o outro cai ----------

export const CaboDeGuerra: React.FC<{em: number; vence: number; cai: number}> = ({em, vence, cai}) => {
  const t = useT();
  const tm = useTema();
  const balanço = t < vence ? Math.sin((t - em) * 7) * 18 : 0;
  const puxa = interpolate(t, [vence, vence + 0.9], [0, 1], {...clamp, easing: suave});
  const queda = interpolate(t, [cai, cai + 0.6], [0, 1], {...clamp, easing: suave});
  const dx = balanço - 80 * puxa; // a corda corre para a esquerda (quem vence)
  const k = useMola(em);
  const corV = tm.destaque;
  return (
    <div style={{position: 'relative', width: 960, height: 420, opacity: Math.min(1, k * 1.5)}}>
      {/* chão */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 380, height: 4, background: tm.linha, borderRadius: 2}} />
      {/* corda */}
      <svg width="960" height="420" style={{position: 'absolute', inset: 0}}>
        <path
          d={`M${300 + dx} 215 Q ${480 + dx} ${230 + 25 * queda} ${660 + dx - 50 * queda} ${215 + 120 * queda}`}
          fill="none"
          stroke={tm.texto}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <rect x={472 + dx} y={200} width="16" height="34" rx="4" fill={tm.destaque} />
      </svg>
      {/* quem vence (esquerda), inclinado para trás */}
      <div style={{position: 'absolute', left: 190 + dx, top: 110, rotate: `${-14 - 6 * puxa}deg`, transformOrigin: '50% 100%'}}>
        <Boneco altura={270} aceso={puxa} cor={tm.nome === 'branco' ? '#7d8a9c' : '#6d7b90'} />
      </div>
      {/* quem perde (direita): é puxado e cai */}
      <div
        style={{
          position: 'absolute',
          left: 650 + dx - 70 * queda,
          top: 110 + 150 * queda,
          rotate: `${14 - 98 * queda}deg`,
          transformOrigin: '50% 100%',
        }}
      >
        <Boneco altura={270} cor={tm.nome === 'branco' ? '#a3adbb' : '#4a5668'} />
      </div>
      {queda > 0.6 && (
        <div style={{position: 'absolute', left: 560, top: 300, fontFamily: FONTE, fontSize: 44, color: corV, opacity: interpolate(queda, [0.6, 1], [0, 1])}}>
          ✕
        </div>
      )}
    </div>
  );
};

// ---------- Ondas de som: falar para a parede (voltam) × escutar (entram) ----------

export const Ondas: React.FC<{em: number; modo: 'parede' | 'escuta'; ate: number}> = ({em, modo, ate}) => {
  const t = useT();
  const tm = useTema();
  const fase = (t - em) * 1.4;
  return (
    <Entra em={em}>
      <div style={{position: 'relative', width: 900, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <Ico nome={modo === 'parede' ? 'megafone' : 'orelha'} tamanho={190} cor={modo === 'parede' ? tm.texto : tm.destaque} recorte={tm.recorte} />
        <svg width="460" height="300" viewBox="0 0 460 300" style={{position: 'absolute', left: 220}}>
          {[0, 1, 2, 3].map((i) => {
            const p = (fase + i * 0.25) % 1;
            const x = modo === 'parede' ? 20 + (p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3) * 380 : 420 - p * 380;
            const op = t > ate - 0.3 ? 0 : modo === 'parede' && p > 0.7 ? 0.35 : 1 - p * 0.4;
            return (
              <path
                key={i}
                d={`M${x} 90 Q ${x + 30} 150 ${x} 210`}
                fill="none"
                stroke={modo === 'parede' && p > 0.7 ? tm.apagado : tm.destaque}
                strokeWidth="9"
                strokeLinecap="round"
                opacity={op}
                transform={modo === 'escuta' ? `rotate(180 ${x + 15} 150)` : undefined}
              />
            );
          })}
        </svg>
        {modo === 'parede' ? <Ico nome="parede" tamanho={190} cor={tm.apagado} recorte={tm.recorte} /> : <Ico nome="medico" tamanho={190} cor={tm.texto} recorte={tm.recorte} />}
      </div>
    </Entra>
  );
};

// ---------- "EXPOSITIVA" cortada ao meio; "CONSULTIVA" maior, amarela, embaixo ----------

export const Corte: React.FC<{emA: number; emCorte: number; emB: number}> = ({emA, emCorte, emB}) => {
  const t = useT();
  const tm = useTema();
  const kA = interpolate(t, [emA - 0.05, emA + 0.3], [0, 1], {...clamp, easing: suave});
  const c = interpolate(t, [emCorte, emCorte + 0.5], [0, 1], {...clamp, easing: suave});
  const lamina = interpolate(t, [emCorte - 0.25, emCorte + 0.05], [-60, 1080], clamp);
  const mB = useMola(emB, 13);
  const metade = (cima: boolean): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    clipPath: cima ? 'polygon(0 0, 100% 0, 100% 46%, 0 54%)' : 'polygon(0 54%, 100% 46%, 100% 100%, 0 100%)',
    translate: `${(cima ? -1 : 1) * 46 * c}px ${(cima ? -1 : 1) * 16 * c}px`,
    rotate: `${(cima ? -1 : 1) * 3 * c}deg`,
  });
  const palavra = (
    <span style={{fontFamily: FONTE, fontSize: 132, color: c > 0 ? tm.apagado : tm.texto, letterSpacing: 2}}>EXPOSITIVA</span>
  );
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 290, height: 200, opacity: kA}}>
        <div style={metade(true)}>{palavra}</div>
        <div style={metade(false)}>{palavra}</div>
        {lamina > -60 && lamina < 1080 && (
          <div style={{position: 'absolute', left: lamina - 1080, width: 1080, top: '50%', height: 6, background: `linear-gradient(90deg, transparent, ${tm.destaque})`, rotate: '-4deg'}} />
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 520,
          textAlign: 'center',
          fontFamily: FONTE,
          fontSize: 168,
          color: tm.destaque,
          opacity: Math.min(1, mB * 1.5),
          scale: String(0.7 + 0.3 * mB),
          textShadow: tm.nome === 'branco' ? '0 6px 0 rgba(9,24,40,.12)' : '0 0 60px rgba(247,182,18,.55)',
          WebkitTextStroke: tm.nome === 'branco' ? '2px #091828' : undefined,
        }}
      >
        CONSULTIVA
      </div>
    </div>
  );
};

// ---------- Fotos e marcas ----------

export const Foto: React.FC<{src: string; em: number; largura: number; altura: number; giro?: number; pb?: boolean; style?: React.CSSProperties}> = ({src, em, largura, altura, giro = 0, pb, style}) => {
  const t = useT();
  const m = useMola(em, 16);
  const zoom = 1 + 0.05 * interpolate(t, [em, em + 5], [0, 1], clamp);
  if (t < em - 0.05) return null;
  return (
    <div
      style={{
        width: largura,
        height: altura,
        overflow: 'hidden',
        borderRadius: 10,
        border: '10px solid #ffffff',
        boxShadow: '0 30px 70px rgba(0,0,0,.45)',
        rotate: `${giro * m}deg`,
        opacity: Math.min(1, m * 1.5),
        scale: String(0.85 + 0.15 * m),
        ...style,
      }}
    >
      <Img src={arq(src)} style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(zoom), filter: pb ? 'grayscale(1) contrast(1.05)' : undefined}} />
    </div>
  );
};

// Logo do evento (PNG 1080², texto branco e arcos amarelos): recorte da área útil, revelado da esquerda.
export const Logo: React.FC<{em: number; largura?: number}> = ({em, largura = 860}) => {
  const t = useT();
  const k = interpolate(t, [em, em + 0.9], [0, 1], {...clamp, easing: suave});
  const esc = largura / 940;
  return (
    <div style={{position: 'relative', width: largura, height: 270 * esc, overflow: 'hidden', clipPath: `inset(0 ${100 - k * 100}% 0 0)`}}>
      <Img src={arq('depoimentos/LOGOS meeting.png')} style={{position: 'absolute', left: -70 * esc, top: -395 * esc, width: 1080 * esc, height: 1080 * esc}} />
    </div>
  );
};

// ---------- Depoimentos (prints já grifados) ----------

const DEPOIMENTOS = [
  {src: 'depoimentos/01.png', x: 156, y: 195, w: 768, h: 690, giro: -3},
  {src: 'depoimentos/02.png', x: 181, y: 95, w: 718, h: 890, giro: 2.5},
  {src: 'depoimentos/03.png', x: 33, y: 208, w: 1014, h: 664, giro: -2},
  {src: 'depoimentos/04.png', x: 139, y: 236, w: 802, h: 608, giro: 3},
];

export const Depoimentos: React.FC<{tempos: number[]}> = ({tempos}) => {
  const t = useT();
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      {DEPOIMENTOS.map((d, i) => {
        const m = useMola(tempos[i], 20);
        if (t < tempos[i] - 0.05) return null;
        const prox = tempos[i + 1];
        const recua = prox === undefined ? 0 : interpolate(t, [prox, prox + 0.5], [0, 1], {...clamp, easing: suave});
        const escala = Math.min(940 / d.w, 860 / d.h);
        const zoom = 1 + 0.04 * interpolate(t, [tempos[i], tempos[i] + 3], [0, 1], clamp);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: d.w * escala,
              height: d.h * escala,
              translate: `-50% ${-50 + 40 * (1 - m) - 6 * recua}%`,
              rotate: `${d.giro}deg`,
              scale: String((0.9 + 0.1 * m) * zoom * (1 - 0.08 * recua)),
              opacity: Math.min(1, m * 1.5) * (1 - 0.55 * recua),
              overflow: 'hidden',
              borderRadius: 26,
              boxShadow: '0 40px 90px rgba(0,0,0,.45)',
            }}
          >
            <Img src={arq(d.src)} style={{position: 'absolute', left: -d.x * escala, top: -d.y * escala, width: 1080 * escala, height: 1080 * escala}} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- Botão de CTA ----------

export const BotaoCTA: React.FC<{em: number; texto: string; seta?: boolean; cor?: string; corTexto?: string}> = ({em, texto, seta = true, cor = COR.amarelo, corTexto = COR.fundo}) => {
  const t = useT();
  const pulso = 1 + 0.035 * Math.sin((t - em) * 5);
  const dy = 14 * Math.sin((t - em) * 6);
  return (
    <Entra em={em} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
      <div
        style={{
          fontFamily: FONTE,
          fontSize: 54,
          color: corTexto,
          background: cor,
          borderRadius: 999,
          padding: '24px 58px',
          scale: String(pulso),
          boxShadow: `0 0 60px ${cor}99, 0 10px 30px rgba(0,0,0,.4)`,
          whiteSpace: 'nowrap',
        }}
      >
        {texto}
      </div>
      {seta && (
        <svg width="80" height="80" viewBox="0 0 40 40" style={{translate: `0px ${dy}px`, filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.7))'}}>
          <path d="M20 4 V32 M8 21 L20 33 L32 21" fill="none" stroke={cor} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </Entra>
  );
};

export const Brilho: React.FC<{em: number; tamanho?: number; style?: React.CSSProperties}> = ({em, tamanho = 600, style}) => {
  const k = useEm(em, 0.8);
  return (
    <div
      style={{
        position: 'absolute',
        width: tamanho,
        height: tamanho,
        left: '50%',
        top: '50%',
        translate: '-50% -50%',
        opacity: k,
        background: 'radial-gradient(circle, rgba(247,182,18,.35), transparent 65%)',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};

export {TEMAS};
