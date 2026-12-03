/**
 * Desfazer e refazer das anotações de um documento. Guarda os estados inteiros (são pequenos e
 * imutáveis), não as operações: desfazer é só voltar pro estado anterior.
 */
export interface Historico<T> {
  passado: T[];
  futuro: T[];
}

/** Quantos passos ficam guardados. O mais antigo sai quando passa disso. */
export const LIMITE_DO_HISTORICO = 100;

export function historicoVazio<T>(): Historico<T> {
  return { passado: [], futuro: [] };
}

/** Uma mudança nova: o estado de antes entra no passado e o futuro some. */
export function registrarMudanca<T>(h: Historico<T>, anterior: T): Historico<T> {
  const passado = [...h.passado, anterior];
  if (passado.length > LIMITE_DO_HISTORICO) passado.shift();
  return { passado, futuro: [] };
}

/** Volta um passo. `null` quando não há o que desfazer. */
export function desfazer<T>(h: Historico<T>, atual: T): { historico: Historico<T>; estado: T } | null {
  if (!h.passado.length) return null;
  const estado = h.passado[h.passado.length - 1];
  return { historico: { passado: h.passado.slice(0, -1), futuro: [atual, ...h.futuro] }, estado };
}

/** Refaz o último passo desfeito. `null` quando não há o que refazer. */
export function refazer<T>(h: Historico<T>, atual: T): { historico: Historico<T>; estado: T } | null {
  if (!h.futuro.length) return null;
  const [estado, ...futuro] = h.futuro;
  return { historico: { passado: [...h.passado, atual], futuro }, estado };
}
