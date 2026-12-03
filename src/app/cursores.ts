import type { Cor } from "../nucleo/cores";
import type { Ferramenta } from "./Ferramentas";

/**
 * Cursores das ferramentas: SVGs montados na hora, porque a cor da caneta muda com o tema e
 * `var()` não entra num data URI. Traço escuro com halo claro, pra aparecer em qualquer fundo.
 */

const halo = (d: string) =>
  `<path d="${d}" fill="none" stroke="#fffefc" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="#1f1b16" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;

const svg = (corpo: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${corpo}</svg>`;
const url = (s: string, x: number, y: number, reserva: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}") ${x} ${y}, ${reserva}`;

// Caneta marca-texto (desenho do lucide "highlighter"), com a ponta pintada na cor ativa.
const CANETA = ["m9 11-6 6v3h9l3-3", "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"];
// Borracha (lucide "eraser").
const BORRACHA = ["m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21", "M22 21H7", "m5 11 9 9"];
// Cursor de texto com um selo embaixo: etiqueta pra tag, balão pra nota.
const CURSOR_DE_TEXTO = "M5 2h4M7 2v15M5 17h4";
const ETIQUETA = "M15 11h4.2l3.8 3.8-4.2 4.2-3.8-3.8z";
const BALAO = "M23 19a1 1 0 0 1-1 1h-5l-2.5 2.5V13a1 1 0 0 1 1-1H22a1 1 0 0 1 1 1z";

export function cursorDaFerramenta(ferramenta: Ferramenta, corHex: string): string | undefined {
  switch (ferramenta) {
    case "caneta":
      return url(svg(`<path d="M9 11 3 17v3h9l3-3z" fill="${corHex}"/>` + CANETA.map(halo).join("")), 3, 20, "text");
    case "borracha":
      return url(svg(BORRACHA.map(halo).join("")), 4, 19, "pointer");
    case "tag":
      return url(svg(halo(CURSOR_DE_TEXTO) + `<path d="${ETIQUETA}" fill="${corHex}"/>` + halo(ETIQUETA)), 7, 10, "text");
    case "nota":
      return url(svg(halo(CURSOR_DE_TEXTO) + `<path d="${BALAO}" fill="${corHex}"/>` + halo(BALAO)), 7, 10, "text");
    default:
      return undefined;
  }
}

/** A cor de tag do tema atual, lida do <html>. */
export function corDoTema(cor: Cor): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--tag-${cor}`).trim() || "#d9a12b";
}
