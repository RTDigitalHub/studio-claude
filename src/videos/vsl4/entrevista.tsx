import React from 'react';
import {interpolate} from 'remotion';
import {COR, FONTE, clamp, suave, useEm, useMola, useT} from './base';
import {Ico, type NomeIcone} from './icones';
import {LogoEntrevista} from './logo';
import {Entra, Ic} from './pecas';
import {TEMAS, TEMAS_MEETING, usePaleta, useTema} from './tema';

// Peças novas da VSL3 (plano.md): Entrevista de Sucesso, em preto, branco e amarelo.
// Mesmo vocabulário das VSLs anteriores: mola sem quique, ícones sólidos, amarelo como luz.

// ---------- Logo animada: balão do recrutador, balão do candidato, ✓ e nome ----------

export const LogoAnimada: React.FC<{em: number; largura?: number}> = ({em, largura = 640}) => {
  const tm = useTema();
  const t = useT();
  const rec = useMola(em, 16);
  const cand = useMola(em + 0.25, 13);
  const ok = useEm(em + 0.45, 0.3);
  const nome = useEm(em + 0.15, 0.6);
  if (t < em - 0.05) return null;
  return <LogoEntrevista fundo={tm.nome === 'branco' ? 'branco' : 'preto'} largura={largura} anim={{rec, cand, ok, nome}} />;
};

// ---------- Trilha dos 7 passos: pontos de luz ligados por tracejado ----------
// `atual`: passo da vez (aceso); os anteriores ficam no tom do texto e os próximos apagados.
// `acendeEm`: na apresentação, cada ponto acende no seu tempo (substitui `atual`).

export const Trilha7: React.FC<{atual?: number; acendeEm?: number[]; em: number; largura?: number; tamanho?: number}> = ({
  atual = 0,
  acendeEm,
  em,
  largura = 900,
  tamanho = 58,
}) => {
  const t = useT();
  const tm = useTema();
  const kLinha = useEm(em, 0.6);
  const m = useMola(em);
  const xs = Array.from({length: 7}, (_, i) => tamanho / 2 + (i * (largura - tamanho)) / 6);
  const y = tamanho / 2;
  const fundoPonto = tm.nome === 'branco' ? '#ffffff' : tm.nome === 'camera' ? 'rgba(11,11,12,.9)' : '#1c1c1f';
  if (t < em - 0.05) return null;
  return (
    <div style={{position: 'relative', width: largura, height: tamanho, opacity: Math.min(1, m * 1.6)}}>
      <svg width={largura} height={tamanho} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <line
          x1={xs[0]}
          y1={y}
          x2={xs[0] + (xs[6] - xs[0]) * kLinha}
          y2={y}
          stroke={tm.suave}
          strokeWidth={Math.max(3, tamanho * 0.07)}
          strokeDasharray={`${tamanho * 0.2} ${tamanho * 0.22}`}
          strokeLinecap="round"
        />
      </svg>
      {xs.map((x, i) => {
        const n = i + 1;
        const kAc = acendeEm ? interpolate(t, [acendeEm[i], acendeEm[i] + 0.25], [0, 1], clamp) : n === atual ? 1 : 0;
        const visto = !acendeEm && n < atual;
        const proximo = !acendeEm && n > atual;
        const aceso = kAc > 0.5;
        const cor = aceso ? tm.destaque : visto ? tm.texto : tm.apagado;
        const escala = n === atual ? 1.25 : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: tamanho,
              height: tamanho,
              translate: '-50% -50%',
              scale: String(escala),
              borderRadius: '50%',
              background: aceso ? tm.destaque : fundoPonto,
              border: `${Math.max(3, tamanho * 0.07)}px solid ${cor}`,
              boxShadow: aceso ? `0 0 ${tamanho * 0.9}px rgba(247,182,18,.75)` : tm.nome === 'camera' ? '0 4px 14px rgba(0,0,0,.6)' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONTE,
              fontSize: tamanho * 0.5,
              color: aceso ? COR.fundo : proximo ? tm.apagado : tm.texto,
            }}
          >
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Recrutador × candidato: perguntas saem do recrutador; a resposta sai embaralhada ----------

export const Recrutador: React.FC<{em: number; perguntas: number[]; emResposta: number}> = ({em, perguntas, emResposta}) => {
  const t = useT();
  const tm = useTema();
  const kResp = useMola(emResposta, 16);
  return (
    <div style={{position: 'relative', width: 960, height: 640}}>
      <div style={{position: 'absolute', left: 40, bottom: 0}}>
        <Ic nome="gestor" em={em} tamanho={230} rotulo="recrutador" tamRotulo={40} />
      </div>
      <div style={{position: 'absolute', right: 40, bottom: 0}}>
        <Ic nome="pessoa" em={em + 0.15} tamanho={230} rotulo="você" tamRotulo={40} />
      </div>
      {perguntas.map((p, i) => (
        <div key={i} style={{position: 'absolute', left: 150 + i * 150, top: 40 + i * 70}}>
          <Entra em={p} de={30}>
            <Ico nome="pergunta" tamanho={130 - i * 10} cor={tm.texto} recorte={tm.recorte} />
          </Entra>
        </div>
      ))}
      {t >= emResposta - 0.05 && (
        <div
          style={{
            position: 'absolute',
            right: 150,
            top: 170,
            width: 330,
            padding: '30px 30px',
            borderRadius: 30,
            background: tm.destaque,
            opacity: Math.min(1, kResp * 1.5),
            scale: String(0.7 + 0.3 * kResp),
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            boxShadow: tm.sombra,
          }}
        >
          {/* traços desencontrados: a resposta que não se organiza */}
          {[0.8, 0.55, 0.9, 0.45].map((l, i) => (
            <div
              key={i}
              style={{
                height: 16,
                width: `${l * 100}%`,
                borderRadius: 8,
                background: COR.fundo,
                translate: `${Math.sin(t * 9 + i * 2) * 14}px ${Math.cos(t * 7 + i) * 3}px`,
                rotate: `${Math.sin(t * 5 + i * 3) * 6}deg`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- Coração: acelerado (pulso rápido e tremor) até `emCalma`, depois calmo e aceso ----------

export const Coracao: React.FC<{em: number; emCalma?: number; tamanho?: number; rotulo?: string; rotuloCalmo?: string}> = ({
  em,
  emCalma,
  tamanho = 150,
  rotulo,
  rotuloCalmo,
}) => {
  const t = useT();
  const tm = useTema();
  const calmo = emCalma !== undefined ? interpolate(t, [emCalma, emCalma + 1.2], [0, 1], {...clamp, easing: suave}) : 0;
  const rapido = Math.abs(Math.sin((t - em) * 7)) * 0.12 * (1 - calmo);
  const lento = (0.5 + 0.5 * Math.sin((t - em) * 1.6)) * 0.05 * calmo;
  const tremor = Math.sin(t * 47) * 4 * (1 - calmo);
  const cor = calmo > 0.5 ? tm.destaque : tm.texto;
  return (
    <Entra em={em}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <div style={{position: 'relative', translate: `${tremor}px 0px`, scale: String(1 + rapido + lento)}}>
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
        {(rotulo || rotuloCalmo) && (
          <div style={{fontFamily: FONTE, fontSize: Math.max(30, tamanho * 0.26), color: tm.texto}}>{calmo > 0.5 && rotuloCalmo ? rotuloCalmo : rotulo}</div>
        )}
      </div>
    </Entra>
  );
};

// ---------- Respiração consciente: anel que expande e contrai devagar, com o coração dentro ----------

export const Respiracao: React.FC<{em: number; emCoracao: number; emCalma: number; tamanho?: number}> = ({em, emCoracao, emCalma, tamanho = 520}) => {
  const t = useT();
  const tm = useTema();
  const m = useMola(em);
  const ciclo = 0.5 - 0.5 * Math.cos(((t - em) * 2 * Math.PI) / 4); // 4 s por respiração
  const r = 0.72 + 0.28 * ciclo;
  if (t < em - 0.05) return null;
  return (
    <div style={{position: 'relative', width: tamanho, height: tamanho, opacity: Math.min(1, m * 1.6)}}>
      {[1, 0.78].map((f, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: tamanho * f * r,
            height: tamanho * f * r,
            translate: '-50% -50%',
            borderRadius: '50%',
            border: `${i === 0 ? 6 : 3}px solid ${i === 0 ? tm.destaque : tm.linha}`,
            background: i === 0 ? `radial-gradient(circle, rgba(247,182,18,${0.05 + 0.12 * ciclo}), transparent 70%)` : 'transparent',
          }}
        />
      ))}
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Coracao em={emCoracao} emCalma={emCalma} tamanho={150} />
      </div>
    </div>
  );
};

// ---------- Linha do tempo: a preparação sai de depois do convite e vai para antes ----------

export const LinhaConvite: React.FC<{em: number; emConvite: number; emBloco: number; emAntes: number}> = ({em, emConvite, emBloco, emAntes}) => {
  const t = useT();
  const tm = useTema();
  const kLinha = useEm(em, 0.7);
  const mBloco = useMola(emBloco);
  const vai = interpolate(t, [emAntes, emAntes + 0.9], [0, 1], {...clamp, easing: suave});
  const largura = 960;
  const xConvite = 640;
  const blocoX = interpolate(vai, [0, 1], [xConvite + 10, 40]);
  const blocoW = interpolate(vai, [0, 1], [250, 540]);
  return (
    <div style={{position: 'relative', width: largura, height: 520}}>
      {/* eixo do tempo */}
      <div style={{position: 'absolute', left: 0, top: 330, height: 8, width: (largura - 20) * kLinha, borderRadius: 4, background: tm.linha}} />
      <svg width="40" height="40" viewBox="0 0 40 40" style={{position: 'absolute', left: largura - 34, top: 314, opacity: kLinha}}>
        <path d="M8 6l20 14-20 14" fill="none" stroke={tm.linha} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: largura - 160, top: 370, fontFamily: FONTE, fontSize: 32, color: tm.suave, opacity: kLinha}}>tempo</div>
      {/* convite */}
      <div style={{position: 'absolute', left: xConvite, top: 50, translate: '-50% 0'}}>
        <Ic nome="envelope" em={em + 0.2} tamanho={150} acende={emConvite} rotulo="o convite" tamRotulo={40} />
      </div>
      <div style={{position: 'absolute', left: xConvite - 3, top: 300, width: 6, height: 70, borderRadius: 3, background: tm.texto, opacity: kLinha}} />
      {/* bloco "preparação" */}
      {t >= emBloco - 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: blocoX,
            top: 420,
            width: blocoW,
            height: 84,
            borderRadius: 18,
            background: vai > 0.5 ? tm.destaque : tm.apagado,
            boxShadow: vai > 0.5 ? '0 0 50px rgba(247,182,18,.45)' : 'none',
            opacity: Math.min(1, mBloco * 1.6),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONTE,
            fontSize: 44,
            color: COR.fundo,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          preparação
        </div>
      )}
    </div>
  );
};

// ---------- Fileira de portas (processos seletivos); a última acende ----------

export const Portas: React.FC<{em: number; n?: number; emAcende: number; tamanho?: number}> = ({em, n = 4, emAcende, tamanho = 90}) => (
  <div style={{display: 'flex', alignItems: 'flex-end', gap: tamanho * 0.35}}>
    {Array.from({length: n}, (_, i) => (
      <Ic key={i} nome="porta" em={em + i * 0.18} tamanho={i === n - 1 ? tamanho * 1.2 : tamanho} acende={i === n - 1 ? emAcende : undefined} estado={i === n - 1 ? 'normal' : 'apagado'} />
    ))}
  </div>
);

// ---------- Chip sobre o vídeo: ícone pequeno + texto curto, com fundo preto translúcido ----------

export const Chip: React.FC<{em: number; ic: NomeIcone; texto: string; selo?: 'ok' | 'x'; acende?: boolean; tamanho?: number}> = ({em, ic, texto, selo, acende = true, tamanho = 36}) => {
  const fundo = usePaleta() === 'meeting' ? TEMAS_MEETING.camera.cartao : TEMAS.camera.cartao;
  return (
    <Entra em={em}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          background: fundo,
          borderRadius: 22,
          padding: '10px 26px 10px 14px',
          boxShadow: '0 8px 26px rgba(0,0,0,.65)',
        }}
      >
        <Ic nome={ic} em={em} tamanho={tamanho * 1.8} estado={acende ? 'aceso' : 'normal'} selo={selo} emSelo={selo ? em + 0.35 : undefined} />
        <span style={{fontFamily: FONTE, fontSize: tamanho, color: '#fff', whiteSpace: 'nowrap'}}>{texto}</span>
      </div>
    </Entra>
  );
};
