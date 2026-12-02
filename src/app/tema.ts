import type { Tema } from "../nucleo/preferencias";

/**
 * Cópia do tema no localStorage, só pra o `index.html` pintar a cor certa antes de a config
 * carregar. Quem manda é a config; isto é um atalho e pode sumir sem problema.
 */
export const CHAVE_DO_TEMA = "mochi:tema";

/** Põe o tema no <html> (o CSS troca as cores por `data-tema`) e lembra dele pra próxima abertura. */
export function aplicarTema(tema: Tema) {
  const raiz = document.documentElement;
  if (raiz.dataset.tema !== tema) raiz.dataset.tema = tema;
  try {
    if (localStorage.getItem(CHAVE_DO_TEMA) !== tema) localStorage.setItem(CHAVE_DO_TEMA, tema);
  } catch {
    // Sem localStorage o tema ainda vale; só pode piscar o claro na próxima abertura.
  }
}
