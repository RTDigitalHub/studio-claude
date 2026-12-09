import React from 'react';
import {interpolate} from 'remotion';
import {COR, FONTE, clamp, suave, useEm, useMola, useT} from './base';
import {Ico, type NomeIcone} from './icones';
import {Entra, Ic, Palco} from './pecas';
import {useTema} from './tema';

// Peças novas da VSL5 (plano.md): fios condutores da aula (os 4 pilares, o espelho, a escada)
// e as peças da VSL3 trazidas para a paleta azul (Chip, Coracao).

// ---------- As 4 competências ----------

export const COMPETENCIAS: {ic: NomeIcone; curto: string}[] = [
  {ic: 'cabeca', curto: 'inteligência emocional'},
  {ic: 'balao', curto: 'comunicação eficaz'},
  {ic: 'pergunta', curto: 'perguntas intencionais'},
  {ic: 'orelha', curto: 'escuta ativa'},
];

// Fio condutor: os 4 pilares pequenos em fila; `atual` (1–4) aceso, os vistos no tom do texto, os próximos apagados.
export const PilaresTopo: React.FC<{atual: number; em: number; tamanho?: number; rotulos?: boolean}> = ({atual, em, tamanho = 64, rotulos = true}) => {
  const t = useT();
  const tm = useTema();
  const m = useMola(em);
  if (t < em - 0.05) return null;
  const fundo = tm.nome === 'branco' ? '#ffffff' : tm.nome === 'camera' ? 'rgba(9,24,40,.9)' : '#132b48';
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 26, opacity: Math.min(1, m * 1.6)}}>
      {COMPETENCIAS.map((c, i) => {
        const n = i + 1;
        const aceso = n === atual;
        const cor = aceso ? COR.fundo : n < atual ? tm.texto : tm.apagado;
        return (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: tamanho * 3}}>
            <div
              style={{
                width: tamanho * 1.45,
                height: tamanho * 1.45,
                borderRadius: '50%',
                background: aceso ? tm.destaque : fundo,
                border: `3px solid ${aceso ? tm.destaque : tm.linha}`,
                boxShadow: aceso ? '0 0 40px rgba(247,182,18,.6)' : tm.nome === 'camera' ? '0 4px 14px rgba(0,0,0,.6)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                scale: String(aceso ? 1.12 : 1),
              }}
            >
              <Ico nome={c.ic} tamanho={tamanho * 0.85} cor={cor} recorte={aceso ? tm.destaque : fundo.startsWith('rgba') ? COR.fundo : fundo} />
            </div>
            {rotulos && (
              <div
                style={{
                  fontFamily: FONTE,
                  fontSize: tamanho * 0.42,
                  lineHeight: 1.05,
                  textAlign: 'center',
                  color: aceso ? tm.destaqueTexto : n < atual ? tm.suave : tm.apagado,
                  textShadow: tm.nome === 'camera' ? '0 3px 10px rgba(0,0,0,.8)' : undefined,
                }}
              >
                {c.curto}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Faixa dos pilares no alto de uma tela cheia ou da dividida (ocupa ~120 px do palco).
export const FaixaPilares: React.FC<{atual: number; em: number}> = ({atual, em}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
    <PilaresTopo atual={atual} em={em} tamanho={44} rotulos={false} />
  </div>
);

// ---------- Chip sobre o vídeo: ícone pequeno + texto curto, com fundo azul translúcido ----------

export const Chip: React.FC<{em: number; ic: NomeIcone; texto: string; selo?: 'ok' | 'x'; acende?: boolean; apagado?: boolean; tamanho?: number}> = ({
  em,
  ic,
  texto,
  selo,
  acende = true,
  apagado = false,
  tamanho = 36,
}) => (
  <Entra em={em}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: 'rgba(9,24,40,.82)',
        borderRadius: 22,
        padding: '10px 26px 10px 14px',
        boxShadow: '0 8px 26px rgba(0,0,0,.65)',
      }}
    >
      <Ic nome={ic} em={em} tamanho={tamanho * 1.8} estado={apagado ? 'apagado' : acende ? 'aceso' : 'normal'} selo={selo} emSelo={selo ? em + 0.35 : undefined} />
      <span style={{fontFamily: FONTE, fontSize: tamanho, color: apagado ? '#b9c3d1' : '#fff', whiteSpace: 'nowrap', textDecoration: selo === 'x' ? 'line-through' : 'none'}}>{texto}</span>
    </div>
  </Entra>
);

// Faixa do topo (sobre o vídeo) com chips centralizados.
export const ChipsTopo: React.FC<{ate: number; children: React.ReactNode; area?: 'topo' | 'tronco'}> = ({ate, children, area = 'topo'}) => (
  <Palco area={area} ate={ate}>
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, height: '100%', flexWrap: 'wrap'}}>{children}</div>
  </Palco>
);

// ---------- Coração que acelera e acalma ----------

export const Coracao: React.FC<{em: number; emCalma?: number; tamanho?: number; rotulo?: string}> = ({em, emCalma, tamanho = 150, rotulo}) => {
  const t = useT();
  const tm = useTema();
  const calmo = emCalma !== undefined ? interpolate(t, [emCalma, emCalma + 1.2], [0, 1], {...clamp, easing: suave}) : 1;
  const rapido = Math.abs(Math.sin((t - em) * 7)) * 0.12 * (1 - calmo);
  const lento = (0.5 + 0.5 * Math.sin((t - em) * 1.6)) * 0.05 * calmo;
  const cor = calmo > 0.5 ? tm.destaque : tm.texto;
  return (
    <Entra em={em}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <div style={{position: 'relative', scale: String(1 + rapido + lento)}}>
          {calmo > 0.5 && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: tamanho * 2.2,
                height: tamanho * 2.2,
                translate: '-50% -50%',
                background: 'radial-gradient(circle, rgba(247,182,18,.35), transparent 62%)',
              }}
            />
          )}
          <Ico nome="coracao" tamanho={tamanho} cor={cor} recorte={tm.recorte} style={{position: 'relative'}} />
        </div>
        {rotulo && <div style={{fontFamily: FONTE, fontSize: Math.max(30, tamanho * 0.26), color: tm.texto}}>{rotulo}</div>}
      </div>
    </Entra>
  );
};

// ---------- Escada: degraus que sobem na fala; o último aceso e maior (#42) ----------

export const Escada: React.FC<{degraus: {ic: NomeIcone; rotulo: string; em: number}[]; emCheck?: number[]}> = ({degraus, emCheck = []}) => {
  const t = useT();
  const tm = useTema();
  const n = degraus.length;
  const larg = 300;
  return (
    <div style={{position: 'relative', width: 960, height: 760}}>
      {degraus.map((d, i) => {
        const ultimo = i === n - 1;
        const sobe = interpolate(t, [d.em - 0.05, d.em + 0.5], [0, 1], {...clamp, easing: suave});
        const h = 170 + i * 190;
        const ks = emCheck[i] !== undefined ? interpolate(t, [emCheck[i], emCheck[i] + 0.3], [0, 1], clamp) : 0;
        const fundo = ultimo ? tm.destaque : tm.nome === 'branco' ? '#dfe5ed' : '#173253';
        if (t < d.em - 0.05) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 30 + i * (larg + 15), bottom: 0, width: larg, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{opacity: sobe, translate: `0px ${30 * (1 - sobe)}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 18}}>
              <div style={{position: 'relative'}}>
                <Ic nome={d.ic} em={d.em} tamanho={ultimo ? 150 : 110} estado={ultimo ? 'aceso' : 'normal'} />
                {ks > 0 && (
                  <div style={{position: 'absolute', right: -24, bottom: -6, scale: String(ks)}}>
                    <Ico nome="ok" tamanho={52} cor={tm.destaque} recorte={tm.recorte} />
                  </div>
                )}
              </div>
              <div style={{fontFamily: FONTE, fontSize: ultimo ? 50 : 40, lineHeight: 1.05, textAlign: 'center', color: ultimo ? tm.destaqueTexto : tm.texto, maxWidth: larg}}>
                {d.rotulo}
              </div>
            </div>
            <div
              style={{
                width: larg,
                height: h * sobe,
                borderRadius: '12px 12px 0 0',
                background: fundo,
                boxShadow: ultimo ? '0 0 70px rgba(247,182,18,.5)' : tm.nome === 'branco' ? tm.sombra : 'none',
                display: 'flex',
                justifyContent: 'center',
                paddingTop: 16,
                fontFamily: FONTE,
                fontSize: 70,
                color: ultimo ? COR.fundo : tm.apagado,
              }}
            >
              {i + 1}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Círculo das 4 competências: pontos de luz que acendem e se ligam (#65–66) ----------

export const Circulo4: React.FC<{em: number; acende: number[]; fecha: number; tamanho?: number}> = ({em, acende, fecha, tamanho = 760}) => {
  const t = useT();
  const tm = useTema();
  const m = useMola(em);
  const r = tamanho * 0.34;
  const c = tamanho / 2;
  const pts = COMPETENCIAS.map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    return {x: c + r * Math.cos(a), y: c + r * Math.sin(a)};
  });
  const brilho = interpolate(t, [fecha, fecha + 0.8], [0, 1], {...clamp, easing: suave});
  // arco de um ponto ao próximo: desenha quando o próximo acende (o último fecha no primeiro)
  const arco = (i: number) => {
    const p = pts[i];
    const q = pts[(i + 1) % 4];
    return `M${p.x} ${p.y} A${r} ${r} 0 0 1 ${q.x} ${q.y}`;
  };
  const comp = (Math.PI * r) / 2;
  return (
    <div style={{position: 'relative', width: tamanho, height: tamanho, opacity: Math.min(1, m * 1.5)}}>
      <div style={{position: 'absolute', inset: 0, opacity: brilho, background: 'radial-gradient(circle, rgba(247,182,18,.32), transparent 62%)'}} />
      <svg width={tamanho} height={tamanho} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <circle cx={c} cy={c} r={r} fill="none" stroke={tm.linha} strokeWidth={4} strokeDasharray="10 12" />
        {pts.map((_, i) => {
          const alvo = i < 3 ? acende[i + 1] : fecha;
          const k = interpolate(t, [alvo - 0.5, alvo], [0, 1], {...clamp, easing: suave});
          return <path key={i} d={arco(i)} fill="none" stroke={tm.destaque} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${comp * k} ${comp}`} />;
        })}
      </svg>
      {COMPETENCIAS.map((cp, i) => {
        const aceso = t >= acende[i];
        const ka = interpolate(t, [acende[i], acende[i] + 0.3], [0, 1], clamp);
        const fundo = tm.nome === 'branco' ? '#ffffff' : '#132b48';
        return (
          <div key={i} style={{position: 'absolute', left: pts[i].x, top: pts[i].y, translate: '-50% -50%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: '50%',
                background: aceso ? tm.destaque : fundo,
                border: `4px solid ${aceso ? tm.destaque : tm.linha}`,
                boxShadow: aceso ? `0 0 ${50 + 30 * brilho}px rgba(247,182,18,.65)` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                scale: String(1 + 0.1 * ka),
              }}
            >
              <Ico nome={cp.ic} tamanho={86} cor={aceso ? COR.fundo : tm.apagado} recorte={aceso ? tm.destaque : fundo} />
            </div>
            <div
              style={{
                position: 'absolute',
                top: i === 0 ? -66 : 166,
                left: '50%',
                translate: '-50% 0',
                width: 300,
                fontFamily: FONTE,
                fontSize: 36,
                lineHeight: 1.05,
                textAlign: 'center',
                color: aceso ? tm.texto : tm.apagado,
              }}
            >
              {cp.curto}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Pilha de cards que entram um por vez; o anterior recua e escurece (#26) ----------

export const Pilha: React.FC<{cards: {em: number; giro?: number; conteudo: React.ReactNode}[]; largura?: number}> = ({cards, largura = 860}) => {
  const t = useT();
  const tm = useTema();
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      {cards.map((c, i) => {
        const m = useMola(c.em, 20);
        if (t < c.em - 0.05) return null;
        const prox = cards[i + 1]?.em;
        const recua = prox === undefined ? 0 : interpolate(t, [prox, prox + 0.5], [0, 1], {...clamp, easing: suave});
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: largura,
              translate: `-50% ${-50 + 30 * (1 - m) - 9 * recua}%`,
              rotate: `${c.giro ?? 0}deg`,
              scale: String((0.9 + 0.1 * m) * (1 - 0.1 * recua)),
              opacity: Math.min(1, m * 1.5) * (1 - 0.6 * recua),
              borderRadius: 26,
              background: tm.nome === 'branco' ? '#ffffff' : '#10243d',
              border: `2px solid ${tm.linha}`,
              boxShadow: '0 40px 90px rgba(0,0,0,.4)',
              padding: '44px 50px',
            }}
          >
            {c.conteudo}
          </div>
        );
      })}
    </div>
  );
};

// Conteúdo de um card de credencial: ícone aceso + linhas de texto.
export const Credencial: React.FC<{ic: NomeIcone; em: number; linhas: React.ReactNode[]; numero?: string}> = ({ic, em, linhas, numero}) => {
  const tm = useTema();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
      <Ic nome={ic} em={em} tamanho={170} estado="aceso" />
      <div style={{display: 'flex', flexDirection: 'column', gap: 10, fontFamily: FONTE}}>
        {numero && <div style={{fontSize: 120, lineHeight: 1, color: tm.destaqueTexto}}>{numero}</div>}
        {linhas.map((l, i) => (
          <div key={i} style={{fontSize: i === 0 && !numero ? 54 : 42, lineHeight: 1.08, color: i === 0 ? tm.texto : tm.suave}}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- Espelho VOCÊ │ CONCORRENTE: o concorrente copia tudo, menos a confiança (#11, #33, #43) ----------

export const Espelho: React.FC<{
  em: number;
  itens: {ic: NomeIcone; rotulo: string; em: number}[];
  igual?: number; // "=" amarelo entre os dois
  confianca?: number; // a ligação de confiança: o seu lado acende com cadeado, a cópia falha
  tamanho?: number;
}> = ({em, itens, igual, confianca, tamanho = 84}) => {
  const t = useT();
  const tm = useTema();
  const kIgual = igual === undefined ? 0 : interpolate(t, [igual, igual + 0.3], [0, 1], {...clamp, easing: suave});
  const mConf = useMola(confianca ?? 1e9, 13);
  const xConf = useMola((confianca ?? 1e9) + 0.6, 12);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end'}}>
        <Ic nome="propagandista" em={em} tamanho={150} estado="aceso" rotulo="VOCÊ" tamRotulo={42} />
        <Ic nome="propagandista" em={em + 0.15} tamanho={150} rotulo="CONCORRENTE" tamRotulo={42} />
      </div>
      <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, background: tm.linha}} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 34}}>
        {itens.map((x, i) => (
          <Entra key={i} em={x.em} de={30}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 90px'}}>
              <Ico nome={x.ic} tamanho={tamanho} cor={tm.texto} recorte={tm.recorte} />
              <div style={{fontFamily: FONTE, fontSize: 40, color: tm.texto, background: tm.nome === 'branco' ? '#f4f6f9' : COR.fundo, padding: '0 14px'}}>{x.rotulo}</div>
              <Ico nome={x.ic} tamanho={tamanho} cor={tm.texto} recorte={tm.recorte} />
            </div>
          </Entra>
        ))}
        {confianca !== undefined && t >= confianca - 0.05 && (
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 70px', marginTop: 10}}>
            <div style={{position: 'relative', scale: String(mConf)}}>
              <div style={{position: 'absolute', left: '50%', top: '50%', width: 280, height: 280, translate: '-50% -50%', background: 'radial-gradient(circle, rgba(247,182,18,.4), transparent 62%)'}} />
              <Ico nome="coracao" tamanho={130} cor={tm.destaque} recorte={tm.recorte} style={{position: 'relative'}} />
              <div style={{position: 'absolute', right: -30, bottom: -10}}>
                <Ico nome="cadeado" tamanho={64} cor={tm.texto} recorte={tm.recorte} />
              </div>
            </div>
            <div style={{fontFamily: FONTE, fontSize: 46, color: tm.destaqueTexto, opacity: mConf, textAlign: 'center', lineHeight: 1.05}}>
              relação de
              <br />
              confiança
            </div>
            <div style={{position: 'relative', opacity: 0.45 * mConf}}>
              <Ico nome="coracao" tamanho={130} cor={tm.apagado} recorte={tm.recorte} />
              <div style={{position: 'absolute', right: -24, bottom: -10, scale: String(xConf), opacity: 1 / Math.max(0.45, 0.45 * mConf)}}>
                <Ico nome="x" tamanho={70} cor="#e5484d" recorte={tm.recorte} />
              </div>
            </div>
          </div>
        )}
      </div>
      {kIgual > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 70,
            translate: '-50% 0',
            width: 110,
            height: 110,
            borderRadius: '50%',
            background: tm.destaque,
            color: COR.fundo,
            fontFamily: FONTE,
            fontSize: 96,
            lineHeight: '104px',
            textAlign: 'center',
            scale: String(0.5 + 0.5 * kIgual),
            opacity: kIgual,
            boxShadow: '0 0 60px rgba(247,182,18,.6)',
          }}
        >
          =
        </div>
      )}
    </div>
  );
};

// ---------- Ícones que vão se acumulando em volta do propagandista (#29) ----------

export const Acumulo: React.FC<{em: number; itens: {ic: NomeIcone; em: number}[]; rotulo?: [string, number]}> = ({em, itens, rotulo}) => {
  const t = useT();
  const tm = useTema();
  const n = itens.length;
  const peso = interpolate(t, [itens[0].em, itens[n - 1].em + 0.5], [0, 1], clamp);
  const kR = useEm(rotulo ? rotulo[1] : 1e9, 0.4);
  return (
    <div style={{position: 'relative', width: 960, height: 320}}>
      <div style={{position: 'absolute', left: 480, top: 160, translate: `-50% -50%`, rotate: `${Math.sin(t * 9) * 1.5 * peso}deg`}}>
        <Ic nome="propagandista" em={em} tamanho={170} />
      </div>
      {itens.map((x, i) => {
        const lado = i % 2 === 0 ? -1 : 1;
        const fila = Math.floor(i / 2);
        const left = 480 + lado * (170 + fila * 110);
        const top = 70 + (fila % 2) * 130 + (lado > 0 ? 20 : 0);
        return (
          <div key={i} style={{position: 'absolute', left, top, translate: '-50% 0'}}>
            <Ic nome={x.ic} em={x.em} tamanho={86} estado={i === n - 1 || t < (itens[i + 1]?.em ?? 1e9) ? 'aceso' : 'normal'} />
          </div>
        );
      })}
      {rotulo && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -10, textAlign: 'center', fontFamily: FONTE, fontSize: 46, color: tm.destaqueTexto, opacity: kR}}>{rotulo[0]}</div>
      )}
    </div>
  );
};
