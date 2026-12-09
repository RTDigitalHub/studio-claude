import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COR} from './base';
import {Ico, type NomeIcone} from './icones';

// Prancha de conferência dos ícones nos dois fundos (azul e branco). Não entra no vídeo.
const NOMES: NomeIcone[] = [
  'predio', 'pessoa', 'medico', 'propagandista', 'maleta', 'livro', 'roteiro', 'alvo', 'lampada', 'relogio',
  'balao', 'pergunta', 'orelha', 'cabeca', 'coracao', 'cadeado', 'certificado', 'play', 'megafone', 'parede',
  'grafico', 'medalha', 'presente', 'lapis', 'peca', 'copiar', 'amostra', 'cifrao', 'calendario', 'pino',
  'ok', 'x', 'porta', 'perfil', 'ciclo', 'escudo', 'trofeu', 'prancheta', 'grupo', 'gestor', 'subir',
];

export const PranchaIcones: React.FC = () => (
  <AbsoluteFill style={{flexDirection: 'row'}}>
    {[COR.fundo, '#f4f6f9'].map((fundo, i) => (
      <div key={fundo} style={{flex: 1, background: fundo, display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 28, padding: 40}}>
        {NOMES.map((n) => (
          <Ico key={n} nome={n} tamanho={96} cor={i === 0 ? COR.branco : COR.fundo} recorte={fundo} />
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
