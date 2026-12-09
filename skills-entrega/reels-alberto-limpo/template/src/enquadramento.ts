// Zona da cabeça medida nos quadros reais (scripts/medir_cabeca.py), em pixels do master.
export type ZonaRosto = {x0: number; y0: number; x1: number; y1: number};

// Escala e posição do master dentro de uma área w×h para a cabeça caber inteira, com margem,
// sem borda preta. Dá erro cedo se a área não comporta a cabeça: nunca recorte com escala e deslocamento fixos.
export const enquadrarRosto = (
  area: {w: number; h: number},
  rosto: ZonaRosto,
  {margem = 4, videoWidth = 720, videoHeight = 1280} = {},
) => {
  // A escala é a que cobre a largura (master 720 → 1,5): o vídeo nunca deixa borda preta.
  const scale = Math.max(area.w / videoWidth, area.h / videoHeight);
  const cx = (rosto.x0 + rosto.x1) / 2;
  const cy = (rosto.y0 + rosto.y1) / 2;
  const x = Math.min(0, Math.max(area.w - videoWidth * scale, area.w / 2 - cx * scale));
  const y = Math.min(0, Math.max(area.h - videoHeight * scale, area.h / 2 - cy * scale));
  const dentro =
    x + (rosto.x0 - margem) * scale >= -0.5 &&
    x + (rosto.x1 + margem) * scale <= area.w + 0.5 &&
    y + (rosto.y0 - margem) * scale >= -0.5 &&
    y + (rosto.y1 + margem) * scale <= area.h + 0.5;
  if (!dentro) {
    throw new Error(
      `A cabeça não cabe inteira na área ${area.w}×${area.h} (escala ${scale.toFixed(2)}). ` +
        'Tire o banner deste trecho ou use o layout full, e avise a pessoa.',
    );
  }
  return {scale, x, y};
};

// Câmera cheia: o vídeo AMPLIADO cobre o quadro inteiro. A cabeça fica centrada na horizontal e a base dela
// assenta em `rostoBase`. Dá erro se a cabeça passar de `cabecaMaxY` ou sair pelos lados.
export const enquadrarRostoVertical = (
  rosto: ZonaRosto,
  {
    escala,
    rostoBase,
    cabecaMaxY,
    canvasWidth = 1080,
    canvasHeight = 1920,
    videoWidth = 720,
    videoHeight = 1280,
  }: {
    escala: number;
    rostoBase: number;
    cabecaMaxY: number;
    canvasWidth?: number;
    canvasHeight?: number;
    videoWidth?: number;
    videoHeight?: number;
  },
) => {
  if (videoWidth * escala < canvasWidth - 0.5 || videoHeight * escala < canvasHeight - 0.5) {
    throw new Error(`Escala ${escala} não cobre o quadro ${canvasWidth}×${canvasHeight}.`);
  }
  const cx = (rosto.x0 + rosto.x1) / 2;
  const x = Math.min(0, Math.max(canvasWidth - videoWidth * escala, canvasWidth / 2 - cx * escala));
  let y = rostoBase - rosto.y1 * escala;
  y = Math.min(0, Math.max(canvasHeight - videoHeight * escala, y));
  const topo = y + rosto.y0 * escala;
  const base = y + rosto.y1 * escala;
  const dentro = x + rosto.x0 * escala >= -0.5 && x + rosto.x1 * escala <= canvasWidth + 0.5 && topo >= -0.5 && base <= cabecaMaxY + 0.5;
  if (!dentro) {
    throw new Error(
      `Cabeça fora do quadro no zoom ${escala.toFixed(2)}: y ${Math.round(topo)}–${Math.round(base)} (limite 0–${cabecaMaxY}). Reduza o zoom.`,
    );
  }
  return {scale: escala, x, y};
};
