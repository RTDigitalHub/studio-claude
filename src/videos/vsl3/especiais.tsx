import React from 'react';
import {interpolate} from 'remotion';
import {COR, FONTE, clamp, suave, useMola, useT} from './base';
import {Ico, type NomeIcone} from './icones';
import {Boneco, Entra, Ic, Logo} from './pecas';
import {useTema} from './tema';

// ---------- Espelho VOCÊ │ CONCORRENTE só com ícones ----------

export const EspelhoIcones: React.FC<{em: number; emConc?: number; itens: {ic: NomeIcone; rotulo: string; em: number}[]; carimbo?: number}> = ({em, emConc, itens, carimbo}) => {
  const t = useT();
  const tm = useTema();
  const kc = carimbo === undefined ? 0 : interpolate(t, [carimbo, carimbo + 0.25], [0, 1], {...clamp, easing: suave});
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end'}}>
        <Ic nome="propagandista" em={em} tamanho={170} estado="aceso" rotulo="VOCÊ" tamRotulo={46} />
        <Ic nome="propagandista" em={emConc ?? em + 0.15} tamanho={170} rotulo="CONCORRENTE" tamRotulo={46} />
      </div>
      <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, background: tm.linha}} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40}}>
        {itens.map((x, i) => (
          <Entra key={i} em={x.em} de={30}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 70px'}}>
              <Ico nome={x.ic} tamanho={84} cor={tm.destaque} recorte={tm.recorte} />
              <div style={{fontFamily: FONTE, fontSize: 42, color: tm.texto, background: tm.fundo, padding: '0 14px'}}>{x.rotulo}</div>
              <Ico nome={x.ic} tamanho={84} cor={tm.texto} recorte={tm.recorte} />
            </div>
          </Entra>
        ))}
      </div>
      {kc > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '60%',
            translate: '-50% -50%',
            rotate: '-8deg',
            scale: String(interpolate(kc, [0, 1], [1.7, 1])),
            opacity: kc,
            fontFamily: FONTE,
            fontSize: 96,
            color: tm.nome === 'branco' ? COR.fundo : COR.amarelo,
            border: `7px solid ${tm.nome === 'branco' ? COR.fundo : COR.amarelo}`,
            borderRadius: 14,
            padding: '4px 34px',
            background: tm.nome === 'branco' ? COR.amarelo : 'rgba(11,11,12,.92)',
            whiteSpace: 'nowrap',
            boxShadow: '0 20px 50px rgba(0,0,0,.35)',
          }}
        >
          ELE TAMBÉM
        </div>
      )}
    </div>
  );
};

// ---------- Balões de pensamento sobre o propagandista ----------

export const Pensamentos: React.FC<{em: number; baloes: {ic: NomeIcone; rotulo: string; em: number}[]}> = ({em, baloes}) => {
  const t = useT();
  const tm = useTema();
  const pos = [
    {x: 120, y: 40},
    {x: 600, y: 20},
    {x: 60, y: 300},
    {x: 640, y: 290},
  ];
  const tremor = Math.sin(t * 13) * 3 * interpolate(t, [baloes[baloes.length - 1].em, baloes[baloes.length - 1].em + 0.5], [0, 1], clamp);
  return (
    <div style={{position: 'relative', width: 960, height: 760}}>
      <div style={{position: 'absolute', left: 480, top: 360, translate: `calc(-50% + ${tremor}px) 0`}}>
        <Ic nome="propagandista" em={em} tamanho={300} />
      </div>
      {baloes.map((b, i) => {
        const m = useMola(b.em, 13);
        if (t < b.em - 0.05) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: pos[i].x,
              top: pos[i].y,
              width: 270,
              padding: '22px 20px',
              borderRadius: 44,
              background: tm.nome === 'branco' ? '#ffffff' : '#1c1c1f',
              boxShadow: tm.sombra,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              scale: String(m),
              opacity: Math.min(1, m * 1.5),
            }}
          >
            <Ico nome={b.ic} tamanho={92} cor={tm.destaque} recorte={tm.nome === 'branco' ? '#fff' : '#1c1c1f'} />
            <div style={{fontFamily: FONTE, fontSize: 34, color: tm.texto, textAlign: 'center', lineHeight: 1.05}}>{b.rotulo}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Pilares que sobem ----------

export const Pilares: React.FC<{pilares: {ic: NomeIcone; titulo: string; sub: string; em: number}[]; atual: number[]}> = ({pilares, atual}) => {
  const t = useT();
  const tm = useTema();
  // índice do pilar em foco no tempo t
  let foco = -1;
  atual.forEach((em, i) => {
    if (t >= em) foco = i;
  });
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 36, height: 820}}>
      {pilares.map((p, i) => {
        const sobe = interpolate(t, [p.em, p.em + 0.8], [0, 1], {...clamp, easing: suave});
        const aceso = foco === i;
        const h = 300 + 120 * i;
        return (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: 280, opacity: sobe > 0 ? 1 : 0}}>
            <div style={{opacity: interpolate(sobe, [0.5, 1], [0, 1])}}>
              <Ico nome={p.ic} tamanho={120} cor={aceso ? tm.destaque : tm.texto} recorte={tm.recorte} />
            </div>
            <div style={{fontFamily: FONTE, fontSize: 40, color: aceso ? tm.destaqueTexto : tm.texto, textAlign: 'center', lineHeight: 1.05, opacity: sobe}}>
              {p.titulo}
            </div>
            <div style={{fontFamily: FONTE, fontSize: 28, color: tm.suave, textAlign: 'center', lineHeight: 1.1, minHeight: 64, opacity: interpolate(sobe, [0.6, 1], [0, 1])}}>{p.sub}</div>
            <div
              style={{
                width: 200,
                height: h * sobe,
                borderRadius: '10px 10px 0 0',
                background: aceso ? `linear-gradient(${COR.amarelo}, #d99a00)` : tm.nome === 'branco' ? '#e4e4e6' : '#1c1c1f',
                boxShadow: aceso ? '0 0 60px rgba(247,182,18,.45)' : 'none',
                display: 'flex',
                justifyContent: 'center',
                paddingTop: 20,
                fontFamily: FONTE,
                fontSize: 90,
                color: aceso ? COR.fundo : tm.apagado,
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

// ---------- Área de membros (estilo Hotmart: tela escura, módulos, progresso, certificado) ----------

const HM = {fundo: '#14161b', barra: '#1c1f26', card: '#22262f', texto: '#f2f3f5', suave: '#9aa1ad', laranja: '#f04e23'};

export const AreaMembros: React.FC<{
  em: number;
  aulas: {titulo: string; ic: NomeIcone; em: number}[];
  emBotao: number;
  emClique: number;
}> = ({em, aulas, emBotao, emClique}) => {
  const t = useT();
  const m = useMola(em, 18);
  // cursor: vai a cada módulo no tempo da fala e depois ao botão
  const alvos = [
    ...aulas.map((a, i) => ({em: a.em, x: 250 + (i % 2) * 430, y: 470 + Math.floor(i / 2) * 250})),
    {em: emBotao, x: 640, y: 845},
  ];
  let cx = 820;
  let cy = 980;
  alvos.forEach((a, i) => {
    const anterior = i === 0 ? {x: 820, y: 980} : alvos[i - 1];
    const k = interpolate(t, [a.em - 0.45, a.em], [0, 1], {...clamp, easing: suave});
    if (t >= a.em - 0.45) {
      cx = anterior.x + (a.x - anterior.x) * k;
      cy = anterior.y + (a.y - anterior.y) * k;
    }
  });
  const clique = interpolate(t, [emClique, emClique + 0.12, emClique + 0.25], [1, 0.85, 1], clamp);
  const cert = useMola(emClique + 0.25, 15);
  const concluidas = aulas.filter((a) => t >= a.em + 0.3).length;
  return (
    <div
      style={{
        position: 'relative',
        width: 960,
        height: 1000,
        borderRadius: 34,
        overflow: 'hidden',
        background: HM.fundo,
        boxShadow: '0 40px 100px rgba(0,0,0,.45)',
        opacity: Math.min(1, m * 1.5),
        scale: String(0.92 + 0.08 * m),
        fontFamily: FONTE,
      }}
    >
      {/* barra superior */}
      <div style={{height: 92, background: HM.barra, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 24}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 7}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 34, height: 4, borderRadius: 2, background: HM.suave}} />
          ))}
        </div>
        <div style={{fontSize: 30, color: HM.texto, flex: 1}}>Área de membros</div>
        <div style={{width: 52, height: 52, borderRadius: '50%', background: '#3a3f4b', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Ico nome="pessoa" tamanho={34} cor={HM.suave} recorte="#3a3f4b" />
        </div>
      </div>
      {/* banner do curso */}
      <div style={{height: 200, background: `radial-gradient(ellipse at 30% 40%, #2a2a2e, ${COR.fundo})`, display: 'flex', alignItems: 'center', paddingLeft: 30}}>
        <Logo em={em - 1} largura={560} />
      </div>
      {/* progresso */}
      <div style={{padding: '22px 34px 8px', display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{fontSize: 28, color: HM.texto}}>Seu progresso</div>
        <div style={{flex: 1, height: 12, borderRadius: 6, background: '#2c313b'}}>
          <div style={{height: '100%', width: `${(concluidas / aulas.length) * 100}%`, borderRadius: 6, background: HM.laranja}} />
        </div>
        <div style={{fontSize: 28, color: HM.suave}}>{Math.round((concluidas / aulas.length) * 100)}%</div>
      </div>
      {/* módulos */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, padding: '18px 34px'}}>
        {aulas.map((a, i) => {
          const ativa = t >= a.em && (i === aulas.length - 1 || t < aulas[i + 1].em);
          const feita = t >= a.em + 0.3;
          return (
            <div
              key={i}
              style={{
                height: 226,
                borderRadius: 18,
                background: HM.card,
                overflow: 'hidden',
                outline: ativa ? `4px solid ${HM.laranja}` : 'none',
                scale: String(ativa ? 1.03 : 1),
              }}
            >
              <div style={{height: 130, background: `linear-gradient(135deg, #2a2a2e, ${COR.fundo})`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
                <Ico nome={a.ic} tamanho={84} cor={COR.amarelo} recorte="#1c1c1f" />
                {feita && (
                  <div style={{position: 'absolute', right: 14, top: 14}}>
                    <Ico nome="ok" tamanho={46} cor="#2fbf71" recorte={HM.card} />
                  </div>
                )}
              </div>
              <div style={{padding: '14px 18px'}}>
                <div style={{fontSize: 22, color: HM.suave}}>AULA {i + 1}</div>
                <div style={{fontSize: 28, color: HM.texto, lineHeight: 1.1}}>{a.titulo}</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* botão do certificado */}
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 10}}>
        <div
          style={{
            padding: '22px 46px',
            borderRadius: 14,
            background: concluidas === aulas.length ? HM.laranja : '#3a3f4b',
            color: '#fff',
            fontSize: 36,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            scale: String(clique),
          }}
        >
          <Ico nome="certificado" tamanho={46} cor="#fff" recorte={concluidas === aulas.length ? HM.laranja : '#3a3f4b'} />
          Emitir certificado
        </div>
      </div>
      {/* cursor */}
      {t >= alvos[0].em - 0.45 && (
        <svg width="56" height="56" viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.6))'}}>
          <path d="M3 2l7 19 2.5-7.5L20 11z" fill="#fff" stroke="#111" strokeWidth="1.2" />
        </svg>
      )}
      {/* certificado */}
      {cert > 0.01 && (
        <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.55 * Math.min(1, cert)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div
            style={{
              width: 760,
              padding: '46px 50px',
              borderRadius: 16,
              background: '#fffdf6',
              border: `8px double ${COR.amarelo}`,
              textAlign: 'center',
              scale: String(cert),
              rotate: `${-3 * cert}deg`,
              boxShadow: '0 30px 80px rgba(0,0,0,.5)',
            }}
          >
            <div style={{fontSize: 28, letterSpacing: 6, color: '#8a6a10'}}>CERTIFICADO</div>
            <div style={{fontSize: 54, color: COR.fundo, lineHeight: 1.05, marginTop: 14}}>Propagandista Consultivo</div>
            <div style={{height: 3, background: '#e7dcc0', margin: '30px 60px 14px'}} />
            <div style={{fontSize: 26, color: '#6b6b6b'}}>Meeting Propaganda Consultiva · 4 horas</div>
            <div style={{display: 'flex', justifyContent: 'center', marginTop: 22}}>
              <Ico nome="medalha" tamanho={110} cor={COR.amarelo} recorte="#fffdf6" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- Aulas em carrossel: a aula falada vem para o centro ----------

export const Aulas: React.FC<{aulas: {titulo: string; ic: NomeIcone; em: number}[]; em: number}> = ({aulas, em}) => {
  const t = useT();
  const tm = useTema();
  let atual = 0;
  aulas.forEach((a, i) => {
    if (t >= a.em) atual = i;
  });
  // posição contínua do carrossel
  let pos = 0;
  aulas.forEach((a, i) => {
    if (i > 0) pos += interpolate(t, [a.em - 0.2, a.em + 0.35], [0, 1], {...clamp, easing: suave});
  });
  const m = useMola(em);
  return (
    <div style={{position: 'relative', width: 960, height: 330, opacity: Math.min(1, m * 1.5)}}>
      {aulas.map((a, i) => {
        const d = i - pos;
        const ativa = i === atual && t >= aulas[0].em;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 480 + d * 330,
              top: 165,
              translate: '-50% -50%',
              width: 300,
              height: 300,
              borderRadius: 26,
              background: ativa ? COR.amarelo : tm.nome === 'branco' ? '#fff' : '#1c1c1f',
              boxShadow: ativa ? '0 0 70px rgba(247,182,18,.5)' : tm.sombra,
              scale: String(ativa ? 1.06 : 0.82),
              opacity: Math.abs(d) > 1.6 ? 0 : 1 - Math.abs(d) * 0.35,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontFamily: FONTE,
            }}
          >
            <div style={{fontSize: 30, color: ativa ? COR.fundo : tm.suave}}>AULA {i + 1}</div>
            <Ico nome={a.ic} tamanho={110} cor={ativa ? COR.fundo : tm.texto} recorte={ativa ? COR.amarelo : tm.nome === 'branco' ? '#fff' : '#1c1c1f'} />
            <div style={{fontSize: 30, color: ativa ? COR.fundo : tm.texto, textAlign: 'center', lineHeight: 1.05, padding: '0 16px'}}>{a.titulo}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Caixa de bônus que se abre e solta os itens ----------

export const Bonus: React.FC<{em: number; itens: {ic: NomeIcone; rotulo: string; em: number}[]}> = ({em, itens}) => {
  const t = useT();
  const tm = useTema();
  const abre = interpolate(t, [em + 0.2, em + 0.6], [0, 1], {...clamp, easing: suave});
  return (
    <div style={{position: 'relative', width: 960, height: 320, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
      <div style={{position: 'absolute', left: 40, bottom: 30, rotate: `${-8 * Math.sin(abre * Math.PI)}deg`}}>
        <Ic nome="presente" em={em} tamanho={190} estado="aceso" rotulo="bônus" tamRotulo={36} />
      </div>
      <div style={{display: 'flex', gap: 30, marginLeft: 220}}>
        {itens.map((x, i) => (
          <Ic key={i} nome={x.ic} em={x.em} tamanho={120} estado="aceso" rotulo={x.rotulo} tamRotulo={32} style={{width: 210}} />
        ))}
      </div>
    </div>
  );
};

// ---------- Linha do tempo horizontal com ícones e pontos de luz (referência "GOAL") ----------

export const LinhaIcones: React.FC<{pontos: {ic: NomeIcone; rotulo: string; sub?: string; em: number}[]; tamanho?: number; altura?: number; tamRotulo?: number}> = ({pontos, tamanho = 96, altura = 320, tamRotulo = 42}) => {
  const t = useT();
  const tm = useTema();
  const n = pontos.length;
  const largura = 960;
  const xs = pontos.map((_, i) => ((i + 0.5) / n) * largura);
  const yIc = tamanho / 2 + 6;
  return (
    <div style={{position: 'relative', width: largura, height: altura}}>
      <svg width={largura} height={altura} style={{position: 'absolute', inset: 0}}>
        {pontos.slice(1).map((p, i) => {
          const k = interpolate(t, [p.em - 0.4, p.em], [0, 1], {...clamp, easing: suave});
          const x0 = xs[i] + tamanho * 0.6;
          const x1 = xs[i + 1] - tamanho * 0.6;
          return <line key={i} x1={x0} y1={yIc} x2={x0 + (x1 - x0) * k} y2={yIc} stroke={tm.suave} strokeWidth={4} strokeDasharray="10 12" strokeLinecap="round" />;
        })}
      </svg>
      {pontos.map((p, i) => {
        const atual = t >= p.em && (i === n - 1 || t < pontos[i + 1].em);
        return (
          <div key={i} style={{position: 'absolute', left: xs[i], top: 0, translate: '-50% 0', width: largura / n, display: 'flex', justifyContent: 'center'}}>
            <Ic
              nome={p.ic}
              em={p.em}
              tamanho={atual ? tamanho * 1.1 : tamanho}
              estado={atual ? 'aceso' : 'normal'}
              rotulo={p.rotulo}
              tamRotulo={tamRotulo}
            />
            {p.sub && (
              <div
                style={{
                  position: 'absolute',
                  top: tamanho + 78,
                  width: largura / n - 12,
                  textAlign: 'center',
                  fontFamily: FONTE,
                  fontSize: 31,
                  lineHeight: 1.1,
                  color: tm.suave,
                  opacity: interpolate(t, [p.em + 0.15, p.em + 0.45], [0, 1], clamp),
                }}
              >
                {p.sub}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Passos 1-2-3-4 em caminho horizontal (as 4 competências do Meeting) ----------

export const Passos: React.FC<{passos: {ic: NomeIcone; rotulo: string; em: number}[]; em: number}> = ({passos, em}) => {
  const t = useT();
  const tm = useTema();
  const n = passos.length;
  const largura = 960;
  const xs = passos.map((_, i) => ((i + 0.5) / n) * largura);
  const kLinha = interpolate(t, [em, em + 0.6], [0, 1], {...clamp, easing: suave});
  let acesos = 0;
  passos.forEach((p) => {
    if (t >= p.em) acesos++;
  });
  const prog = acesos <= 1 ? 0 : (acesos - 1) / (n - 1);
  return (
    <div style={{position: 'relative', width: largura, height: 230}}>
      <svg width={largura} height={230} style={{position: 'absolute', inset: 0}}>
        <line x1={xs[0]} y1={70} x2={xs[0] + (xs[n - 1] - xs[0]) * kLinha} y2={70} stroke={tm.linha} strokeWidth={10} strokeLinecap="round" />
        <line x1={xs[0]} y1={70} x2={xs[0] + (xs[n - 1] - xs[0]) * prog} y2={70} stroke={tm.destaque} strokeWidth={10} strokeLinecap="round" />
      </svg>
      {passos.map((p, i) => {
        const aceso = t >= p.em;
        const m = useMola(Math.max(em, p.em - 0.8), 14);
        return (
          <div key={i} style={{position: 'absolute', left: xs[i], top: 0, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, scale: String(m)}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                background: aceso ? tm.destaque : tm.nome === 'branco' ? '#fff' : '#1c1c1f',
                border: `4px solid ${aceso ? tm.destaque : tm.linha}`,
                boxShadow: aceso ? '0 0 50px rgba(247,182,18,.55)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <Ico nome={p.ic} tamanho={76} cor={aceso ? COR.fundo : tm.apagado} recorte={aceso ? tm.destaque : tm.nome === 'branco' ? '#fff' : '#1c1c1f'} />
              <div
                style={{
                  position: 'absolute',
                  top: -12,
                  right: -10,
                  width: 50,
                  height: 50,
                  borderRadius: '50%',
                  background: tm.texto,
                  color: tm.nome === 'branco' ? '#fff' : COR.fundo,
                  fontFamily: FONTE,
                  fontSize: 30,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {i + 1}
              </div>
            </div>
            <div style={{fontFamily: FONTE, fontSize: 28, color: aceso ? tm.texto : tm.apagado, textAlign: 'center', width: 220, lineHeight: 1.05}}>{p.rotulo}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Ícone que é "copiado": uma cópia fantasma desliza para o lado ----------

export const Copia: React.FC<{ic: NomeIcone; rotulo: string; em: number}> = ({ic, rotulo, em}) => {
  const t = useT();
  const tm = useTema();
  const k = interpolate(t, [em + 0.25, em + 0.8], [0, 1], {...clamp, easing: suave});
  return (
    <div style={{position: 'relative', width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 0, left: '50%', translate: `${-50 + 40 * k}% ${-10 * k}px`, opacity: t >= em ? 0.4 * k : 0}}>
        <Ico nome={ic} tamanho={120} cor={tm.apagado} recorte={tm.recorte} />
      </div>
      <Ic nome={ic} em={em} tamanho={120} rotulo={rotulo} tamRotulo={32} />
    </div>
  );
};

// ---------- Boneco que caminha (usado em transições curtas) ----------

export const BonecoAndando: React.FC<{de: number; ate: number; x0: number; x1: number; altura?: number}> = ({de, ate, x0, x1, altura = 200}) => {
  const t = useT();
  const k = interpolate(t, [de, ate], [0, 1], {...clamp, easing: suave});
  const passo = Math.sin(t * 14) * 4;
  return (
    <div style={{position: 'absolute', left: x0 + (x1 - x0) * k, bottom: 0, translate: `-50% ${Math.abs(passo)}px`, rotate: `${passo * 0.6}deg`}}>
      <Boneco altura={altura} aceso={1} />
    </div>
  );
};
