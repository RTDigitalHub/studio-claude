import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BRANCO, FonteLogo, LogoEntrevista, PRETO} from './logo';

// Prancha de conferência da logo nos dois fundos da VSL3 (preto e branco). Não entra no vídeo.
export const PranchaLogo: React.FC = () => (
  <AbsoluteFill style={{flexDirection: 'row'}}>
    <FonteLogo />
    {(['preto', 'branco'] as const).map((fundo) => (
      <div
        key={fundo}
        style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: fundo === 'preto' ? PRETO : BRANCO}}
      >
        <LogoEntrevista fundo={fundo} largura={640} />
      </div>
    ))}
  </AbsoluteFill>
);
