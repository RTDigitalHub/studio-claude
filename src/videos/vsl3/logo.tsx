import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// Logo do curso Entrevista de Sucesso (VSL3), desenhada em código em Cal Sans.
// Proposta escolhida em 22/10/2026: "Conversa", dois balões frente a frente (recrutador e candidato),
// o do candidato aceso em amarelo com ✓. Fundos da VSL3: preto ou branco; o amarelo é sempre acento.

export const PRETO = '#0b0b0c';
export const BRANCO = '#ffffff';
export const AMARELO = '#f7b612';
const FONTE = "'Cal Sans', 'Helvetica Neue', Arial, sans-serif";

export const FonteLogo: React.FC = () => {
  const [h] = useState(() => delayRender('Cal Sans'));
  useEffect(() => {
    const fonte = new FontFace('Cal Sans', `url('${staticFile('003. VSL3/fonte/CalSans-Regular.ttf')}')`);
    fonte
      .load()
      .then((f) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};

// No preto: balão e texto brancos, "Sucesso" amarelo. No branco: balão e texto pretos, "Sucesso" preto
// sobre marcador amarelo (amarelo puro em texto no branco não tem contraste).
// `anim` (0 → 1 cada): balão do recrutador, balão do candidato, ✓ se desenhando e nome revelado da esquerda.
export type AnimLogo = {rec: number; cand: number; ok: number; nome: number};
const PRONTA: AnimLogo = {rec: 1, cand: 1, ok: 1, nome: 1};

export const LogoEntrevista: React.FC<{fundo: 'preto' | 'branco'; largura?: number; anim?: AnimLogo}> = ({fundo, largura = 520, anim = PRONTA}) => {
  const k = largura / 520;
  const texto = fundo === 'preto' ? BRANCO : PRETO;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k, fontFamily: FONTE}}>
      <svg width={190 * k} height={130 * k} viewBox="0 0 190 130">
        <path
          opacity={Math.min(1, anim.rec * 1.5)}
          transform={`translate(57 57) scale(${0.6 + 0.4 * anim.rec}) translate(-57 -57)`}
          d="M8 14 h88 a10 10 0 0 1 10 10 v46 a10 10 0 0 1-10 10 h-52 l-22 20 v-20 h-14 a10 10 0 0 1-10-10 v-46 a10 10 0 0 1 10-10z"
          fill="none"
          stroke={texto}
          strokeWidth={8}
        />
        <path
          opacity={Math.min(1, anim.cand * 1.5)}
          transform={`translate(133 83) scale(${0.6 + 0.4 * anim.cand}) translate(-133 -83)`}
          d="M84 40 h88 a10 10 0 0 1 10 10 v46 a10 10 0 0 1-10 10 h-14 v20 l-22-20 h-52 a10 10 0 0 1-10-10 v-46 a10 10 0 0 1 10-10z"
          fill={AMARELO}
        />
        <path
          d="M108 74 l14 14 30-30"
          fill="none"
          stroke={PRETO}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={64}
          strokeDashoffset={64 * (1 - anim.ok)}
        />
      </svg>
      <div style={{textAlign: 'center', lineHeight: 0.95, clipPath: `inset(-10% ${100 - anim.nome * 100}% -10% -10%)`}}>
        <div style={{fontSize: 34 * k, color: texto, letterSpacing: 10 * k}}>ENTREVISTA DE</div>
        {fundo === 'preto' ? (
          <div style={{fontSize: 96 * k, color: AMARELO}}>Sucesso</div>
        ) : (
          <div
            style={{
              fontSize: 96 * k,
              color: PRETO,
              backgroundImage: `linear-gradient(transparent 55%, ${AMARELO} 55%, ${AMARELO} 92%, transparent 92%)`,
              padding: `0 ${10 * k}px`,
            }}
          >
            Sucesso
          </div>
        )}
      </div>
    </div>
  );
};
