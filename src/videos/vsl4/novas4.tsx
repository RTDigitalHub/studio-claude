import React from 'react';
import {Img, interpolate} from 'remotion';
import {FONTE, arq, clamp, suave, useEm, useMola, useT} from './base';
import {Boneco, Entra, Ic} from './pecas';
import {useTema} from './tema';

// Peças novas da VSL4 (plano.md). Mesmo vocabulário das VSLs anteriores: mola sem quique, ícones sólidos,
// amarelo como luz, cinza como "apagado".

// ---------- #9: as duas fotos do Euber, inclinadas como os depoimentos, com o nome ----------

// Posição de cada foto no palco da tela cheia (960×900), pelo centro: a do palco no alto à esquerda e a do
// atendimento embaixo à direita, sobrepondo só o canto, para as duas ficarem visíveis.
const FOTOS = [
  {src: 'depoimentos/euber palestrando.png', w: 1536, h: 1024, giro: -2.5, larg: 700, cx: 380, cy: 270},
  {src: 'depoimentos/euber mentorando (1800px).jpg', w: 1800, h: 2696, giro: 3, larg: 380, cy: 480, cx: 720},
];

export const FotosEuber: React.FC<{tempos: number[]; emNome: number}> = ({tempos, emNome}) => {
  const t = useT();
  const tm = useTema();
  const kNome = useEm(emNome, 0.9);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      {FOTOS.map((f, i) => {
        const m = useMola(tempos[i], 20);
        if (t < tempos[i] - 0.05) return null;
        const prox = tempos[i + 1];
        const recua = prox === undefined ? 0 : interpolate(t, [prox, prox + 0.5], [0, 1], {...clamp, easing: suave});
        const alt = (f.larg * f.h) / f.w;
        const zoom = 1 + 0.04 * interpolate(t, [tempos[i], tempos[i] + 4], [0, 1], clamp);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: f.cx,
              top: f.cy,
              width: f.larg,
              height: alt,
              translate: `-50% ${-50 + 30 * (1 - m)}%`,
              rotate: `${f.giro}deg`,
              scale: String((0.9 + 0.1 * m) * (1 - 0.04 * recua)),
              opacity: Math.min(1, m * 1.5) * (1 - 0.3 * recua),
              overflow: 'hidden',
              borderRadius: 26,
              boxShadow: '0 40px 90px rgba(0,0,0,.55)',
            }}
          >
            <Img src={arq(f.src)} style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(zoom)}} />
          </div>
        );
      })}
      {/* nome revelado da esquerda para a direita, embaixo das fotos */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 790,
          textAlign: 'center',
          fontFamily: FONTE,
          fontSize: 96,
          color: tm.texto,
          clipPath: `inset(0 ${100 - kNome * 100}% 0 0)`,
          textShadow: '0 6px 30px rgba(0,0,0,.6)',
        }}
      >
        Euber <span style={{color: tm.destaqueTexto}}>Lisboa</span>
      </div>
    </div>
  );
};

// ---------- #2: seta de tendência que sobe e vira de direção (o mercado mudou) ----------

export const SetaVira: React.FC<{
  em: number;
  emVira: number;
  largura?: number;
}> = ({em, emVira, largura = 520}) => {
  const tm = useTema();
  const k1 = useEm(em, 0.7);
  const k2 = useEm(emVira, 0.6);
  const alt = largura * 0.55;
  // primeiro trecho sobe na diagonal; na virada, quebra para a direita e volta a subir mais íngreme
  const p1 = {x: largura * 0.05, y: alt * 0.9};
  const p2 = {x: largura * 0.5, y: alt * 0.55};
  const p3 = {x: largura * 0.9, y: alt * 0.05};
  const x2 = p1.x + (p2.x - p1.x) * k1;
  const y2 = p1.y + (p2.y - p1.y) * k1;
  const x3 = p2.x + (p3.x - p2.x) * k2;
  const y3 = p2.y + (p3.y - p2.y) * k2;
  const ang = k2 > 0 ? Math.atan2(y3 - p2.y, x3 - p2.x) : Math.atan2(y2 - p1.y, x2 - p1.x);
  const ponta = k2 > 0 ? {x: x3, y: y3} : {x: x2, y: y2};
  return (
    <svg width={largura} height={alt} viewBox={`0 0 ${largura} ${alt}`} style={{overflow: 'visible', opacity: Math.min(1, k1 * 3)}}>
      <polyline points={`${p1.x},${p1.y} ${x2},${y2}`} fill="none" stroke={k2 > 0 ? tm.apagado : tm.texto} strokeWidth={14} strokeLinecap="round" />
      {k2 > 0 && <polyline points={`${p2.x},${p2.y} ${x3},${y3}`} fill="none" stroke={tm.destaque} strokeWidth={16} strokeLinecap="round" />}
      <g transform={`translate(${ponta.x} ${ponta.y}) rotate(${(ang * 180) / Math.PI})`}>
        <path d="M-8 -22 L22 0 L-8 22 Z" fill={k2 > 0 ? tm.destaque : tm.texto} />
      </g>
      {k2 > 0 && <circle cx={p2.x} cy={p2.y} r={14 * k2} fill={tm.destaque} />}
    </svg>
  );
};

// ---------- #12: profissionais com potencial (luz no peito) que apagam diante da porta ----------

export const Potenciais: React.FC<{
  em: number;
  emPorta: number;
  emApaga: number;
  n?: number;
  altura?: number;
}> = ({em, emPorta, emApaga, n = 4, altura = 230}) => {
  const t = useT();
  const apaga = interpolate(t, [emApaga, emApaga + 0.8], [0, 1], {
    ...clamp,
    easing: suave,
  });
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 70,
      }}
    >
      <div style={{display: 'flex', alignItems: 'flex-end', gap: altura * 0.18}}>
        {Array.from({length: n}, (_, i) => (
          <Entra key={i} em={em + i * 0.1}>
            <Boneco altura={altura} aceso={0.8 * (1 - apaga)} />
          </Entra>
        ))}
      </div>
      <Ic nome="porta" em={emPorta} tamanho={190} rotulo="entrevista" tamRotulo={38} />
    </div>
  );
};

// ---------- #13: relógio de 40 minutos correndo para baixo ----------

export const Contagem: React.FC<{
  em: number;
  minutos: number;
  dur?: number;
  tamanho?: number;
  rotulo?: string;
}> = ({em, minutos, dur = 4, tamanho = 300, rotulo}) => {
  const t = useT();
  const tm = useTema();
  const m = useMola(em, 16);
  // o relógio corre acelerado: os 40 minutos passam em `dur` segundos, e para em 0
  const resto = interpolate(t, [em + 0.3, em + 0.3 + dur], [minutos * 60, 0], {
    ...clamp,
    easing: suave,
  });
  const mm = Math.floor(resto / 60);
  const ss = Math.floor(resto % 60);
  const r = 44;
  const c = 2 * Math.PI * r;
  if (t < em - 0.05) return null;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        opacity: Math.min(1, m * 1.6),
        scale: String(0.8 + 0.2 * m),
      }}
    >
      <div style={{position: 'relative', width: tamanho, height: tamanho}}>
        <svg viewBox="0 0 100 100" width={tamanho} height={tamanho} style={{rotate: '-90deg'}}>
          <circle cx="50" cy="50" r={r} fill="none" stroke={tm.linha} strokeWidth="5" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={tm.destaque}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - resto / (minutos * 60))}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONTE,
            fontSize: tamanho * 0.22,
            color: tm.texto,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </div>
      </div>
      {rotulo && <div style={{fontFamily: FONTE, fontSize: 40, color: tm.suave}}>{rotulo}</div>}
    </div>
  );
};

// ---------- Texto riscado sobre o vídeo (chips "experiência", "formação", "sorte") ----------

export const Riscado: React.FC<{
  em: number;
  emRisco: number;
  texto: string;
  tamanho?: number;
}> = ({em, emRisco, texto, tamanho = 40}) => {
  const tm = useTema();
  const k = useEm(emRisco, 0.35);
  return (
    <Entra em={em}>
      <div
        style={{
          position: 'relative',
          background: tm.nome === 'camera' ? tm.cartao : 'transparent',
          border: tm.nome === 'camera' ? 'none' : `2px solid ${tm.linha}`,
          borderRadius: 22,
          padding: '10px 28px',
          boxShadow: tm.nome === 'camera' ? '0 8px 26px rgba(0,0,0,.65)' : undefined,
          fontFamily: FONTE,
          fontSize: tamanho,
          color: k > 0.5 ? tm.apagado : tm.texto,
          whiteSpace: 'nowrap',
        }}
      >
        {texto}
        <div
          style={{
            position: 'absolute',
            left: 18,
            top: '52%',
            height: 5,
            width: `calc(${k} * (100% - 36px))`,
            background: '#e5484d',
            borderRadius: 3,
          }}
        />
      </div>
    </Entra>
  );
};
