import React from 'react';

// Ícones sólidos (preenchidos, cantos simples) no estilo de prints/icones.jpg.
// Desenhados em viewBox 64×64 com fill = currentColor; a cor vem do tema da cena.

const desenhos = (r: string) => ({
  // consultório: prédio com cruz no topo e janelas
  predio: (
    <>
      <path d="M12 58V18h40v40H38V46H26v12z" />
      <rect x="28" y="4" width="8" height="14" rx="1" />
      <rect x="25" y="7" width="14" height="8" rx="1" />
      <g fill={r}>
        <rect x="18" y="24" width="7" height="6" />
        <rect x="28.5" y="24" width="7" height="6" />
        <rect x="39" y="24" width="7" height="6" />
        <rect x="18" y="34" width="7" height="6" />
        <rect x="28.5" y="34" width="7" height="6" />
        <rect x="39" y="34" width="7" height="6" />
      </g>
      <rect x="6" y="56" width="52" height="4" rx="1" />
    </>
  ),
  pessoa: (
    <>
      <circle cx="32" cy="20" r="12" />
      <path d="M10 60c0-14 10-22 22-22s22 8 22 22z" />
    </>
  ),
  // médico: pessoa com estetoscópio
  medico: (
    <>
      <circle cx="32" cy="18" r="11" />
      <path d="M10 60c0-13 9-21 22-21s22 8 22 21z" />
      <path d="M24 40v8a8 8 0 0 0 16 0v-8" fill="none" stroke={r} strokeWidth="3" />
      <circle cx="40" cy="40" r="3" fill={r} />
    </>
  ),
  // propagandista: pessoa de gravata
  propagandista: (
    <>
      <circle cx="32" cy="18" r="11" />
      <path d="M10 60c0-13 9-21 22-21s22 8 22 21z" />
      <path d="M29 40h6l-1.5 5 3 11-4.5 4-4.5-4 3-11z" fill={r} />
    </>
  ),
  maleta: (
    <>
      <path d="M24 14h16a3 3 0 0 1 3 3v5h-5v-3H26v3h-5v-5a3 3 0 0 1 3-3z" />
      <rect x="6" y="22" width="52" height="34" rx="4" />
      <rect x="28" y="32" width="8" height="7" rx="1" fill={r} />
    </>
  ),
  livro: (
    <>
      <path d="M8 12c8-3 16-3 23 2v42c-7-4-15-4-23-1z" />
      <path d="M56 12c-8-3-16-3-23 2v42c7-4 15-4 23-1z" />
    </>
  ),
  roteiro: (
    <>
      <path d="M14 4h26l12 12v44H14z" />
      <path d="M40 4v12h12" fill={r} />
      <g fill={r}>
        <rect x="20" y="24" width="24" height="3" />
        <rect x="20" y="32" width="24" height="3" />
        <rect x="20" y="40" width="24" height="3" />
        <rect x="20" y="48" width="14" height="3" />
      </g>
    </>
  ),
  alvo: (
    <>
      <circle cx="30" cy="34" r="26" />
      <circle cx="30" cy="34" r="18" fill={r} />
      <circle cx="30" cy="34" r="11" />
      <circle cx="30" cy="34" r="4" fill={r} />
      <path d="M31 33L52 12" stroke="currentColor" strokeWidth="4" />
      <path d="M50 4l2 8 8 2-6 6-8-2-2-8z" />
    </>
  ),
  lampada: (
    <>
      <path d="M32 4a19 19 0 0 0-11 34c3 2 4 5 4 8h14c0-3 1-6 4-8A19 19 0 0 0 32 4z" />
      <rect x="25" y="49" width="14" height="4" rx="1" />
      <rect x="27" y="55" width="10" height="5" rx="2" />
    </>
  ),
  relogio: (
    <>
      <circle cx="32" cy="32" r="28" />
      <path d="M32 14v19l12 8" fill="none" stroke={r} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  balao: (
    <>
      <path d="M8 10h48a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H26L12 58V46H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" />
      <g fill={r}>
        <circle cx="20" cy="28" r="4" />
        <circle cx="32" cy="28" r="4" />
        <circle cx="44" cy="28" r="4" />
      </g>
    </>
  ),
  pergunta: (
    <>
      <path d="M8 10h48a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H26L12 58V46H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" />
      <path d="M26 22a6 6 0 1 1 9 5c-2 1-3 2-3 5" fill="none" stroke={r} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="32" cy="38.5" r="2.8" fill={r} />
    </>
  ),
  // escuta: orelha
  orelha: (
    <>
      <path d="M34 4c-12 0-21 9-21 21 0 6 2 10 5 14 2 3 3 5 3 9 0 7 5 12 12 12 6 0 11-4 12-10h-7c-1 2-3 3-5 3-3 0-5-2-5-5 0-6-2-9-4-12-2-3-4-6-4-11 0-8 6-14 14-14s14 6 14 14h7C55 13 46 4 34 4z" />
      <path d="M34 16c-5 0-9 4-9 9 0 3 1 5 3 7 1 1 2 3 2 5h7c0-4-1-6-3-8-1-1-2-2-2-4 0-1 1-2 2-2s2 1 2 2h7c0-5-4-9-9-9z" />
    </>
  ),
  // inteligência emocional: cabeça de perfil com coração
  cabeca: (
    <>
      <path d="M30 4C17 4 8 13 8 26c0 7 3 12 7 16v18h22v-8h7a4 4 0 0 0 4-4v-8l5-2-5-10C48 13 40 4 30 4z" />
      <path d="M27 33l-7-7a4.5 4.5 0 0 1 7-5.5 4.5 4.5 0 0 1 7 5.5z" fill={r} />
    </>
  ),
  coracao: <path d="M32 56L10 34A12 12 0 0 1 32 16a12 12 0 0 1 22 18z" />,
  cadeado: (
    <>
      <path d="M20 28v-8a12 12 0 0 1 24 0v8h-6v-8a6 6 0 0 0-12 0v8z" />
      <rect x="12" y="28" width="40" height="30" rx="4" />
      <rect x="30" y="38" width="4" height="10" rx="2" fill={r} />
    </>
  ),
  certificado: (
    <>
      <rect x="4" y="8" width="56" height="40" rx="3" />
      <g fill={r}>
        <rect x="12" y="16" width="26" height="3" />
        <rect x="12" y="24" width="20" height="3" />
        <rect x="12" y="32" width="16" height="3" />
      </g>
      <circle cx="46" cy="36" r="9" />
      <circle cx="46" cy="36" r="5" fill={r} />
      <path d="M40 43l-3 15 9-5 9 5-3-15z" />
    </>
  ),
  play: (
    <>
      <rect x="4" y="10" width="56" height="40" rx="5" />
      <path d="M27 21l14 9-14 9z" fill={r} />
      <rect x="18" y="54" width="28" height="4" rx="2" />
    </>
  ),
  megafone: (
    <>
      <path d="M8 26h10l26-14v40L18 38H8z" />
      <path d="M14 40h8l4 16h-8z" />
      <path d="M50 22a10 10 0 0 1 0 20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  parede: (
    <g>
      {[0, 1, 2, 3, 4].map((l) =>
        [0, 1, 2].map((c) => <rect key={`${l}${c}`} x={4 + c * 19 + (l % 2 ? -9 : 0)} y={6 + l * 11} width="17" height="9" rx="1" />),
      )}
    </g>
  ),
  grafico: (
    <>
      <rect x="8" y="38" width="10" height="18" />
      <rect x="24" y="28" width="10" height="28" />
      <rect x="40" y="18" width="10" height="38" />
      <path d="M8 24L26 12l10 6L56 4" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M48 2h10v10z" />
      <rect x="4" y="58" width="56" height="3" />
    </>
  ),
  medalha: (
    <>
      <path d="M18 4h10l6 14h-10zM46 4H36l-6 14h10z" />
      <circle cx="32" cy="40" r="20" />
      <path d="M32 28l3.5 7.5 8 1-6 5.5 1.5 8-7-4-7 4 1.5-8-6-5.5 8-1z" fill={r} />
    </>
  ),
  presente: (
    <>
      <rect x="6" y="24" width="52" height="12" rx="2" />
      <rect x="10" y="36" width="44" height="22" rx="2" />
      <rect x="28" y="24" width="8" height="34" fill={r} />
      <path d="M32 24c-4-10-16-12-16-5 0 4 8 5 16 5zM32 24c4-10 16-12 16-5 0 4-8 5-16 5z" />
    </>
  ),
  lapis: (
    <>
      <path d="M44 6l14 14-30 30-16 4 4-16z" />
      <path d="M40 10l14 14" stroke={r} strokeWidth="3" />
      <rect x="6" y="56" width="52" height="3" />
    </>
  ),
  peca: (
    <path d="M10 16h14a7 7 0 1 1 14 0h14v14a7 7 0 1 1 0 14v14H38a7 7 0 1 0-14 0H10V44a7 7 0 1 0 0-14z" />
  ),
  copiar: (
    <>
      <rect x="20" y="4" width="36" height="42" rx="3" />
      <rect x="8" y="18" width="36" height="42" rx="3" stroke={r} strokeWidth="3" />
    </>
  ),
  amostra: (
    <>
      <rect x="10" y="20" width="44" height="36" rx="4" />
      <rect x="18" y="8" width="28" height="12" rx="2" />
      <path d="M28 30h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill={r} />
    </>
  ),
  cifrao: (
    <>
      <circle cx="32" cy="32" r="28" />
      <path d="M40 22c-2-3-5-4-8-4-5 0-8 3-8 6 0 9 16 5 16 14 0 3-3 6-8 6-4 0-7-2-9-5M32 12v40" fill="none" stroke={r} strokeWidth="4.5" strokeLinecap="round" />
    </>
  ),
  calendario: (
    <>
      <rect x="6" y="10" width="52" height="48" rx="4" />
      <rect x="6" y="10" width="52" height="12" rx="4" />
      <rect x="16" y="4" width="5" height="12" rx="2" />
      <rect x="43" y="4" width="5" height="12" rx="2" />
      <g fill={r}>
        {[0, 1, 2].map((l) => [0, 1, 2, 3].map((c) => <rect key={`${l}${c}`} x={13 + c * 11} y={28 + l * 9} width="6" height="5" />))}
      </g>
    </>
  ),
  pino: (
    <>
      <path d="M32 4a18 18 0 0 0-18 18c0 14 18 36 18 36s18-22 18-36A18 18 0 0 0 32 4z" />
      <circle cx="32" cy="22" r="7" fill={r} />
    </>
  ),
  ok: (
    <>
      <circle cx="32" cy="32" r="28" />
      <path d="M19 33l9 9 18-20" fill="none" stroke={r} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  x: (
    <>
      <circle cx="32" cy="32" r="28" />
      <path d="M22 22l20 20M42 22L22 42" fill="none" stroke={r} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  // ---------- novos no VSL2 ----------
  // ciclo: duas setas em círculo (rotina repetida, "piloto automático")
  ciclo: (
    <>
      <path d="M32 6a26 26 0 0 1 24 16l5-3-2 16-14-7 5-3a18 18 0 0 0-18-11z" />
      <path d="M32 58A26 26 0 0 1 8 42l-5 3 2-16 14 7-5 3a18 18 0 0 0 18 11z" />
    </>
  ),
  // escudo com check (garantia)
  escudo: (
    <>
      <path d="M32 4l24 8v16c0 16-10 26-24 32C18 54 8 44 8 28V12z" />
      <path d="M21 31l8 8 14-15" fill="none" stroke={r} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  trofeu: (
    <>
      <path d="M18 6h28v14a14 14 0 0 1-28 0z" />
      <path d="M18 10H6v4a12 12 0 0 0 12 12M46 10h12v4a12 12 0 0 1-12 12" fill="none" stroke="currentColor" strokeWidth="4.5" />
      <rect x="28" y="34" width="8" height="12" />
      <rect x="18" y="46" width="28" height="8" rx="2" />
      <rect x="12" y="54" width="40" height="5" rx="2" />
    </>
  ),
  // prancheta com checklist
  prancheta: (
    <>
      <rect x="10" y="8" width="44" height="52" rx="4" />
      <rect x="22" y="4" width="20" height="10" rx="3" />
      <g fill="none" stroke={r} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 26l3 3 5-6M17 38l3 3 5-6M17 50l3 3 5-6" />
        <path d="M31 27h16M31 39h16M31 51h12" />
      </g>
    </>
  ),
  // grupo: três pessoas
  grupo: (
    <>
      <circle cx="32" cy="16" r="9" />
      <path d="M16 46c0-11 7-17 16-17s16 6 16 17z" />
      <circle cx="12" cy="24" r="7" />
      <path d="M0 52c0-9 5-14 12-14 3 0 6 1 8 3-3 3-5 7-5 11z" />
      <circle cx="52" cy="24" r="7" />
      <path d="M64 52c0-9-5-14-12-14-3 0-6 1-8 3 3 3 5 7 5 11z" />
    </>
  ),
  // gestor: pessoa de terno (lapelas vazadas)
  gestor: (
    <>
      <circle cx="32" cy="18" r="11" />
      <path d="M10 60c0-13 9-21 22-21s22 8 22 21z" />
      <path d="M24 41l8 11 8-11-3 19h-10z" fill={r} />
      <path d="M30 42h4l-1 5h-2z" />
    </>
  ),
  // celular com notificação (o chamado para a entrevista)
  celular: (
    <>
      <rect x="16" y="4" width="32" height="56" rx="6" />
      <rect x="20" y="12" width="24" height="38" rx="2" fill={r} />
      <rect x="22" y="18" width="20" height="10" rx="3" />
      <rect x="22" y="32" width="14" height="3" rx="1.5" />
      <circle cx="32" cy="55" r="2.2" fill={r} />
      <circle cx="48" cy="8" r="7" />
    </>
  ),
  // envelope (o convite)
  envelope: (
    <>
      <rect x="4" y="14" width="56" height="38" rx="4" />
      <path d="M8 18l24 18 24-18" fill="none" stroke={r} strokeWidth="4" strokeLinejoin="round" />
    </>
  ),
  // mão aberta (comunicação não verbal)
  mao: (
    <>
      <rect x="14" y="20" width="7" height="22" rx="3.5" />
      <rect x="22" y="8" width="7" height="30" rx="3.5" />
      <rect x="30" y="6" width="7" height="32" rx="3.5" />
      <rect x="38" y="10" width="7" height="28" rx="3.5" />
      <path d="M14 34h31v8c0 10-7 18-16 18s-15-6-15-14z" />
      <rect x="44" y="30" width="7" height="16" rx="3.5" transform="rotate(30 47 38)" />
    </>
  ),
  // nuvem (o que não depende de você)
  nuvem: (
    <>
      <circle cx="22" cy="36" r="12" />
      <circle cx="36" cy="28" r="15" />
      <circle cx="47" cy="38" r="10" />
      <rect x="10" y="36" width="46" height="14" rx="7" />
    </>
  ),
  // subir: seta para cima em degraus (promoção)
  subir: (
    <>
      <path d="M32 4l20 20H40v10H24V24H12z" />
      <rect x="6" y="42" width="16" height="16" rx="2" />
      <rect x="24" y="36" width="16" height="22" rx="2" />
      <rect x="42" y="30" width="16" height="28" rx="2" />
    </>
  ),
  porta: (
    <>
      <rect x="14" y="4" width="36" height="54" rx="2" />
      <rect x="20" y="10" width="24" height="48" fill={r} />
      <circle cx="39" cy="34" r="2.5" />
      <rect x="6" y="56" width="52" height="4" />
    </>
  ),
  perfil: (
    <>
      <rect x="4" y="8" width="56" height="48" rx="5" />
      <circle cx="22" cy="26" r="7" fill={r} />
      <path d="M10 46c0-8 5-12 12-12s12 4 12 12z" fill={r} />
      <g fill={r}>
        <rect x="38" y="20" width="16" height="3" />
        <rect x="38" y="28" width="12" height="3" />
        <rect x="38" y="36" width="16" height="3" />
      </g>
    </>
  ),
  // VSL5: receita médica (o momento da prescrição)
  receita: (
    <>
      <rect x="12" y="4" width="40" height="56" rx="4" />
      <path d="M20 14h7a6 6 0 0 1 0 12h-7zM20 14v20M26 26l10 12M36 28l-8 10" fill="none" stroke={r} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <g fill={r}>
        <rect x="20" y="44" width="24" height="3" rx="1.5" />
        <rect x="20" y="50" width="16" height="3" rx="1.5" />
      </g>
    </>
  ),
  // VSL5: ampulheta (esperando a vez de falar)
  ampulheta: (
    <>
      <rect x="12" y="4" width="40" height="6" rx="2" />
      <rect x="12" y="54" width="40" height="6" rx="2" />
      <path d="M16 10h32c0 12-10 16-10 22s10 10 10 22H16c0-12 10-16 10-22s-10-10-10-22z" />
      <path d="M24 16h16l-8 10zM22 50l10-9 10 9z" fill={r} />
    </>
  ),
  // VSL5: aperto de mãos (negociar, relacionamento)
  aperto: (
    <>
      <path d="M2 24l12-8 10 4 8-4 10 2 20 6v4l-6 2-14-6-8 4-6-2-8 4z" />
      <path d="M8 30l8-4 10 6 8-4 8 6 10-4 6 6-20 16-8-2-8 2-8-8-8-4z" />
      <g fill="none" stroke={r} strokeWidth="2.6" strokeLinecap="round">
        <path d="M24 40l6 6M30 36l7 7M36 34l6 6" />
      </g>
    </>
  ),
  // VSL5: lupa (descobrir)
  lupa: (
    <>
      <circle cx="26" cy="26" r="20" />
      <circle cx="26" cy="26" r="12" fill={r} />
      <rect x="40" y="38" width="10" height="24" rx="4" transform="rotate(-45 45 50)" />
    </>
  ),
  // VSL5: frasco de laboratório (a parte técnica que o laboratório entrega)
  frasco: (
    <>
      <rect x="22" y="4" width="20" height="6" rx="2" />
      <path d="M26 10h12v14l16 28c2 4 0 8-5 8H15c-5 0-7-4-5-8l16-28z" />
      <path d="M17 46h30l3 6c1 2 0 3-2 3H16c-2 0-3-1-2-3z" fill={r} />
    </>
  ),
});

export type NomeIcone = keyof ReturnType<typeof desenhos>;

// `recorte`: cor dos detalhes vazados (normalmente a cor do fundo da cena).
export const Ico: React.FC<{nome: NomeIcone; tamanho?: number; cor?: string; recorte?: string; style?: React.CSSProperties}> = ({
  nome,
  tamanho = 120,
  cor = '#fff',
  recorte = '#091828',
  style,
}) => (
  <svg
    viewBox="0 0 64 64"
    width={tamanho}
    height={tamanho}
    style={{color: cor, fill: 'currentColor', flex: 'none', overflow: 'visible', ...style}}
  >
    {desenhos(recorte)[nome]}
  </svg>
);
