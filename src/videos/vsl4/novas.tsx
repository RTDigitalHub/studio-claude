import React from 'react';
import {interpolate} from 'remotion';
import {COR, FONTE, clamp, suave, useEm, useMola, useT} from './base';
import {Ico, type NomeIcone} from './icones';
import {Entra, Ic} from './pecas';
import {Destaque, TEMAS, TEMAS_MEETING, usePaleta, useTema} from './tema';

// Peças novas do VSL2 (plano.md). Mesmo vocabulário das peças do VSL1: mola sem quique, ícones sólidos,
// amarelo como luz, cinza como "apagado".

// Seta horizontal que entra na fala.
export const Seta: React.FC<{em: number; largura?: number}> = ({em, largura = 90}) => {
  const tm = useTema();
  return (
    <Entra em={em}>
      <svg width={largura} height={largura * 0.66} viewBox="0 0 90 60">
        <path d="M6 30h66M56 14l18 16-18 16" fill="none" stroke={tm.destaque} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Entra>
  );
};

// #2: "você" × "outro propagandista" com a interrogação amarela entre os dois (faixa do topo, sobre o vídeo).
export const Duo: React.FC<{em: number; emPergunta: number}> = ({em, emPergunta}) => {
  const tm = useTema();
  const m = useMola(emPergunta, 12);
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, height: '100%'}}>
      <Caixa em={em}>
        <Ic nome="propagandista" em={em} tamanho={70} estado="aceso" />
        <span style={{fontFamily: FONTE, fontSize: 34, color: tm.texto}}>você</span>
      </Caixa>
      <div style={{fontFamily: FONTE, fontSize: 92, color: COR.amarelo, scale: String(m), opacity: Math.min(1, m * 1.5), textShadow: '0 6px 20px rgba(0,0,0,.7)'}}>?</div>
      <Caixa em={em + 0.25}>
        <Ic nome="propagandista" em={em + 0.25} tamanho={70} />
        <span style={{fontFamily: FONTE, fontSize: 34, color: tm.texto}}>outro propagandista</span>
      </Caixa>
    </div>
  );
};

// Fundo translúcido (preto, ou azul na Nova lead) + sombra para tudo que fica sobre o vídeo (identidade, seção 2).
export const Caixa: React.FC<{em: number; children: React.ReactNode; style?: React.CSSProperties}> = ({em, children, style}) => {
  const fundo = usePaleta() === 'meeting' ? TEMAS_MEETING.camera.cartao : TEMAS.camera.cartao;
  return (
    <Entra em={em}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          background: fundo,
          borderRadius: 22,
          padding: '10px 24px 10px 14px',
          boxShadow: '0 8px 26px rgba(0,0,0,.65)',
          ...style,
        }}
      >
        {children}
      </div>
    </Entra>
  );
};

// #8: a rotina vira um loop: os ícones giram em volta das setas e vão ficando cinza.
export const Loop: React.FC<{em: number; emApaga: number; itens: NomeIcone[]; raio?: number}> = ({em, emApaga, itens, raio = 250}) => {
  const t = useT();
  const tm = useTema();
  const k = useEm(em, 0.6);
  const apaga = interpolate(t, [emApaga, emApaga + 0.8], [0, 1], {...clamp, easing: suave});
  const giro = (t - em) * (0.9 + 1.4 * apaga); // acelera no "piloto automático"
  const tam = 620;
  return (
    <div style={{position: 'relative', width: tam, height: tam, opacity: k}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%', rotate: `${giro * 40}deg`}}>
        <Ico nome="ciclo" tamanho={200} cor={apaga > 0.5 ? tm.apagado : tm.destaque} recorte={tm.recorte} />
      </div>
      {itens.map((ic, i) => {
        const a = giro + (i / itens.length) * Math.PI * 2;
        const cor = apaga > 0.5 ? tm.apagado : tm.texto;
        return (
          <div key={i} style={{position: 'absolute', left: tam / 2 + raio * Math.cos(a), top: tam / 2 + raio * Math.sin(a), translate: '-50% -50%'}}>
            <Entra em={em + i * 0.12} de={20}>
              <Ico nome={ic} tamanho={118} cor={cor} recorte={tm.recorte} />
            </Entra>
          </div>
        );
      })}
    </div>
  );
};

// #20: perfis comportamentais. Quatro pessoas; a partir de `emAdapta`, o balão passa de uma para outra
// e muda de forma, como a comunicação que se adapta a cada perfil.
export const Perfis: React.FC<{em: number; emAdapta: number}> = ({em, emAdapta}) => {
  const t = useT();
  const tm = useTema();
  const n = 4;
  const passo = 0.9;
  const ativo = t < emAdapta ? -1 : Math.floor((t - emAdapta) / passo) % n;
  const formas = ['50%', '14px', '50% 50% 50% 8px', '30px 30px 30px 30px'];
  const icones: NomeIcone[] = ['relogio', 'balao', 'alvo', 'coracao'];
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 70, height: '100%', paddingBottom: 10}}>
      {Array.from({length: n}, (_, i) => {
        const aceso = i === ativo;
        return (
          <div key={i} style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div
              style={{
                width: 96,
                height: 80,
                marginBottom: 12,
                borderRadius: formas[i],
                background: aceso ? tm.destaque : 'transparent',
                border: `3px solid ${aceso ? tm.destaque : 'transparent'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: aceso ? 1 : 0,
              }}
            >
              <Ico nome={icones[i]} tamanho={52} cor={COR.fundo} recorte={tm.destaque} />
            </div>
            <Ic nome="pessoa" em={em + i * 0.15} tamanho={150} estado={aceso ? 'aceso' : 'normal'} />
          </div>
        );
      })}
    </div>
  );
};

// #18: os dois métodos da formação como cards vazios que acendem; o primeiro ganha o nome na fala.
export const Metodos: React.FC<{em: number; nome1?: [string, number]; nome2?: [string, number]}> = ({em, nome1, nome2}) => {
  const t = useT();
  const tm = useTema();
  const card = (i: number, nome?: [string, number]) => {
    const temNome = nome && t >= nome[1];
    const kNome = nome ? interpolate(t, [nome[1], nome[1] + 0.35], [0, 1], {...clamp, easing: suave}) : 0;
    return (
      <Entra em={em + i * 0.2}>
        <div
          style={{
            width: 400,
            height: 300,
            borderRadius: 26,
            background: temNome ? tm.destaque : tm.cartao,
            border: `3px solid ${temNome ? tm.destaque : tm.linha}`,
            boxShadow: temNome ? '0 0 70px rgba(247,182,18,.45)' : tm.sombra,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            fontFamily: FONTE,
            scale: String(1 + 0.06 * kNome),
          }}
        >
          <div style={{fontSize: 34, letterSpacing: 3, color: temNome ? COR.fundo : tm.suave}}>MÉTODO {i + 1}</div>
          <div style={{fontSize: 70, color: temNome ? COR.fundo : tm.apagado, opacity: temNome ? kNome : 0.6}}>{temNome ? nome![0] : '?'}</div>
        </div>
      </Entra>
    );
  };
  return (
    <div style={{display: 'flex', justifyContent: 'center', gap: 50}}>
      {card(0, nome1)}
      {card(1, nome2)}
    </div>
  );
};

// #22: três médicos, cada um acende com o seu jeito (ícone pequeno em cima e rótulo embaixo).
export const Medicos: React.FC<{medicos: {em: number; acende: number; ic: NomeIcone; rotulo: string}[]}> = ({medicos}) => {
  const t = useT();
  const tm = useTema();
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 40}}>
      {medicos.map((m, i) => {
        const k = interpolate(t, [m.acende, m.acende + 0.35], [0, 1], {...clamp, easing: suave});
        return (
          <div key={i} style={{width: 290, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
            <div style={{height: 110, opacity: k, scale: String(0.6 + 0.4 * k)}}>
              <div
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: '50%',
                  background: tm.destaque,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 50px rgba(247,182,18,.5)',
                }}
              >
                <Ico nome={m.ic} tamanho={64} cor={COR.fundo} recorte={tm.destaque} />
              </div>
            </div>
            <Ic nome="medico" em={m.em} tamanho={200} acende={m.acende} />
            <div style={{fontFamily: FONTE, fontSize: 44, lineHeight: 1.05, textAlign: 'center', color: tm.texto, opacity: k}}>{m.rotulo}</div>
          </div>
        );
      })}
    </div>
  );
};

// Linha tracejada que se desenha entre dois ícones (gestor → propagandista).
export const Ligacao: React.FC<{em: number; largura?: number}> = ({em, largura = 220}) => {
  const tm = useTema();
  const k = useEm(em, 0.6);
  return (
    <svg width={largura} height={20} style={{marginBottom: 90}}>
      <line x1={6} y1={10} x2={6 + (largura - 12) * k} y2={10} stroke={tm.destaque} strokeWidth={5} strokeDasharray="12 12" strokeLinecap="round" />
    </svg>
  );
};

// #39: preço em card de contorno fino (referência "95%"): "R$" em cinza, número contando.
export const Preco: React.FC<{em: number; valor: number; emSimbolo: number; rotulo: string; emRotulo: number}> = ({em, valor, emSimbolo, rotulo, emRotulo}) => {
  const t = useT();
  const tm = useTema();
  const v = Math.round(interpolate(t, [em, em + 0.6], [0, valor], {...clamp, easing: suave}));
  const kS = useEm(emSimbolo, 0.3);
  return (
    <Entra em={emRotulo}>
      <div
        style={{
          position: 'relative',
          border: `2px solid ${tm.linha}`,
          borderRadius: 6,
          padding: '34px 70px 38px',
          textAlign: 'center',
          fontFamily: FONTE,
          color: tm.texto,
          background: tm.cartao,
          boxShadow: tm.nome === 'branco' ? tm.sombra : undefined,
        }}
      >
        <div style={{position: 'absolute', right: -2, top: -2, width: 5, height: '45%', background: tm.destaque}} />
        <div style={{position: 'absolute', right: -2, top: -2, height: 5, width: '60%', background: tm.destaque}} />
        <div style={{fontSize: 44, color: tm.suave, marginBottom: 6}}>{rotulo}</div>
        <div style={{fontSize: 200, lineHeight: 1, whiteSpace: 'nowrap'}}>
          <span style={{color: tm.apagado, fontSize: 110, opacity: kS, marginRight: 18}}>R$</span>
          {t >= em - 0.05 ? v.toLocaleString('pt-BR') : ''}
        </div>
      </div>
    </Entra>
  );
};

// #40: o valor investido "abatido": card −100% que desce e se encaixa.
export const Abate: React.FC<{em: number; emTexto: number}> = ({em, emTexto}) => {
  const tm = useTema();
  const m = useMola(em, 14);
  const t = useT();
  if (t < em - 0.05) return null;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: Math.min(1, m * 1.5), translate: `0px ${-70 * (1 - m)}px`}}>
      <div
        style={{
          fontFamily: FONTE,
          fontSize: 150,
          lineHeight: 1,
          color: COR.fundo,
          background: tm.destaque,
          borderRadius: 24,
          padding: '18px 54px 22px',
          boxShadow: '0 0 80px rgba(247,182,18,.5)',
        }}
      >
        −100%
      </div>
      <Entra em={emTexto}>
        <div style={{fontFamily: FONTE, fontSize: 48, color: tm.texto, textAlign: 'center', lineHeight: 1.1}}>
          do valor que você investiu,
          <br />
          <Destaque>abatido</Destaque> da formação
        </div>
      </Entra>
    </div>
  );
};

// #42: pílula que pisca e apaga ("se você sair, não vai continuar disponível").
export const PilulaApaga: React.FC<{texto: string; em: number; emApaga: number; ic?: NomeIcone}> = ({texto, em, emApaga, ic}) => {
  const t = useT();
  const k = interpolate(t, [emApaga, emApaga + 0.15, emApaga + 0.3, emApaga + 0.45, emApaga + 0.8], [0, 1, 0, 1, 1], clamp);
  const apagada = t >= emApaga + 0.6;
  const fundo = apagada ? '#6e6e74' : COR.amarelo;
  return (
    <Entra em={em} style={{display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: FONTE,
          fontSize: 46,
          padding: '12px 30px',
          borderRadius: 999,
          background: fundo,
          color: COR.fundo,
          opacity: 1 - 0.5 * k * (apagada ? 0 : 1),
          boxShadow: apagada ? '0 8px 26px rgba(0,0,0,.55)' : '0 0 40px rgba(247,182,18,.4), 0 8px 24px rgba(0,0,0,.35)',
          textDecoration: apagada ? 'line-through' : 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {ic && <Ico nome={ic} tamanho={48} cor={COR.fundo} recorte={fundo} />}
        {texto}
      </div>
    </Entra>
  );
};

// Faixa do topo com ícones pequenos em sequência (estudar → campo → voltar), sobre o vídeo.
export const Ciclo3: React.FC<{passos: {ic: NomeIcone; rotulo: string; em: number}[]}> = ({passos}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, height: '100%'}}>
    {passos.map((p, i) => (
      <React.Fragment key={i}>
        {i > 0 && <Seta em={p.em} largura={60} />}
        <Caixa em={p.em} style={{padding: '8px 20px 8px 10px'}}>
          <Ico nome={p.ic} tamanho={56} cor={COR.amarelo} recorte={COR.fundo} />
          <span style={{fontFamily: FONTE, fontSize: 32, color: '#fff'}}>{p.rotulo}</span>
        </Caixa>
      </React.Fragment>
    ))}
  </div>
);
