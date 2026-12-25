export type Mark = { kind: 'booked' | 'held'; text: string } | null;
export type Options = { theme?: Record<string, string>; min?: string; max?: string; value?: string; status?: (iso: string) => Mark; free?: string; compact?: boolean; onPick?: (iso: string) => void };
export function mount(el: HTMLElement, options?: Options): { redraw(): void; set(iso: string): void; destroy(): void };
export function enhance(input: HTMLInputElement, options?: Options): { redraw(): void } | null;
