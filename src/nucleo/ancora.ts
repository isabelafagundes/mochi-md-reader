/**
 * Âncora de um grifo, no modelo W3C Web Annotation (TextQuoteSelector + TextPositionSelector).
 *
 * Guarda o texto visível grifado, um pouco de contexto antes e depois e a posição onde ele
 * estava. Não depende do código-fonte do Markdown, então funciona igual para qualquer formato
 * que vire texto na tela (HTML, EPUB, PDF com camada de texto).
 */
export interface Ancora {
  exato: string;
  prefixo: string;
  sufixo: string;
  /** Posição do início no texto quando o grifo foi criado. É só uma dica pra desempatar. */
  inicio: number;
}

export interface Intervalo {
  inicio: number;
  fim: number;
}

export const CONTEXTO = 32;

export function criarAncora(texto: string, inicio: number, fim: number): Ancora {
  if (inicio < 0 || fim > texto.length || inicio >= fim) {
    throw new RangeError(`Intervalo inválido: ${inicio}..${fim} num texto de ${texto.length} caracteres`);
  }
  return {
    exato: texto.slice(inicio, fim),
    prefixo: texto.slice(Math.max(0, inicio - CONTEXTO), inicio),
    sufixo: texto.slice(fim, fim + CONTEXTO),
    inicio,
  };
}

/**
 * Acha onde a âncora está no texto atual. Devolve `null` quando o trecho sumiu (grifo órfão).
 *
 * Se o trecho aparece mais de uma vez, ganha a ocorrência cujo contexto bate melhor com o
 * prefixo e o sufixo guardados. Em empate, ganha a mais perto da posição original.
 */
export function resolverAncora(texto: string, ancora: Ancora): Intervalo | null {
  const { exato } = ancora;
  if (!exato) return null;

  let melhor: Intervalo | null = null;
  let melhorContexto = -1;
  let melhorDistancia = Infinity;

  for (let i = texto.indexOf(exato); i !== -1; i = texto.indexOf(exato, i + 1)) {
    const antes = texto.slice(Math.max(0, i - ancora.prefixo.length), i);
    const depois = texto.slice(i + exato.length, i + exato.length + ancora.sufixo.length);
    const contexto = fimEmComum(antes, ancora.prefixo) + inicioEmComum(depois, ancora.sufixo);
    const distancia = Math.abs(i - ancora.inicio);

    if (contexto > melhorContexto || (contexto === melhorContexto && distancia < melhorDistancia)) {
      melhor = { inicio: i, fim: i + exato.length };
      melhorContexto = contexto;
      melhorDistancia = distancia;
    }
  }
  return melhor;
}

function inicioEmComum(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
}

function fimEmComum(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}
