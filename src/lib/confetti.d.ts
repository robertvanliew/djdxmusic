/** [front colour, back colour, foil 1 or paper 0] */
export type Paper = [[number, number, number], [number, number, number], 0 | 1];
export interface Confetti { drop(seconds?: number): void; measure(): void; destroy(): void }
export function createConfetti(
  canvas: HTMLCanvasElement,
  opts: { palette: Paper[]; card?: () => Element | null; onEnd?: () => void; onError?: (why: string) => void },
): Confetti | null;
