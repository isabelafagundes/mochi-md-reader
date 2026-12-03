import type { Intervalo } from "./ancora";

/**
 * Peças das ferramentas da leitura que não dependem de React: a frase sob um clique da caneta,
 * o texto de "copiar como citação" e o filtro de "só os grifos".
 */

// Fim de frase: pontuação final, aspas ou parêntese que fecham, e depois espaço ou o fim do texto.
const FIM_DE_FRASE = /[.!?…]+["'”’)\]]*(?=\s|$)/g;

/**
 * A frase que contém a posição `pos` de `texto` (o texto de um bloco só, como um parágrafo ou
 * item de lista). Sem pontuação final, é o bloco inteiro. `null` se só sobrar espaço.
 */
export function fraseEm(texto: string, pos: number): Intervalo | null {
  let inicio = 0;
  let fim = texto.length;
  for (const m of texto.matchAll(FIM_DE_FRASE)) {
    const depois = m.index + m[0].length;
    if (depois <= pos) inicio = depois;
    else {
      fim = depois;
      break;
    }
  }
  while (inicio < fim && /\s/.test(texto[inicio])) inicio++;
  while (fim > inicio && /\s/.test(texto[fim - 1])) fim--;
  return fim > inicio ? { inicio, fim } : null;
}

/**
 * O trecho como citação em Markdown, com a fonte na última linha da própria citação:
 *
 *     > trecho
 *     >
 *     > — Título (arquivo.md)
 */
export function citacao(trecho: string, titulo: string, arquivo: string): string {
  const linhas = trecho
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    // Duas linhas em branco seguidas viram uma.
    .filter((l, i, todas) => l !== "" || todas[i - 1] !== "");
  const corpo = linhas.map((l) => (l ? `> ${l}` : ">")).join("\n");
  const fonte = titulo && titulo !== arquivo ? `${titulo} (${arquivo})` : arquivo;
  return `${corpo}\n>\n> — ${fonte}\n`;
}

/** Blocos de texto que a régua de leitura destaca e o clique da caneta usa como limite de frase. */
export const BLOCOS_DE_TEXTO = "p, li, h1, h2, h3, h4, h5, h6, pre, td, th, dt, dd, figcaption, blockquote";

const OCULTO = "fora-do-resumo";
const CORTE = "depois-do-corte";
const CONTEINERES = new Set(["UL", "OL", "BLOCKQUOTE", "TABLE", "THEAD", "TBODY", "TR", "DL", "DIV", "SECTION", "DETAILS"]);
const nivel = (el: Element) => (/^H([1-6])$/.exec(el.tagName) ? Number(el.tagName[1]) : 0);

/**
 * "Só os grifos": esconde o que não tem grifo e deixa os títulos das seções que têm. Dentro de
 * listas, citações e tabelas, esconde item a item. O primeiro bloco depois de um trecho escondido
 * ganha a classe `depois-do-corte`, pra tela mostrar que ali houve um corte.
 * Devolve quantos blocos com grifo ficaram à vista.
 */
export function filtrarSoGrifos(raiz: HTMLElement): number {
  let visiveis = 0;

  const podar = (el: Element) => {
    for (const filho of el.children) {
      if (!filho.querySelector("mark")) {
        if (el !== raiz || !nivel(filho)) filho.classList.add(OCULTO);
      } else if (CONTEINERES.has(filho.tagName)) podar(filho);
      else visiveis++;
    }
  };
  podar(raiz);

  // Título fica se a seção dele (até o próximo título do mesmo nível ou acima) tem grifo.
  const filhos = [...raiz.children];
  filhos.forEach((el, i) => {
    const n = nivel(el);
    if (!n) return;
    let temGrifo = false;
    for (const depois of filhos.slice(i + 1)) {
      const m = nivel(depois);
      if (m && m <= n) break;
      if (!m && !depois.classList.contains(OCULTO)) {
        temGrifo = true;
        break;
      }
    }
    if (!temGrifo) el.classList.add(OCULTO);
  });

  let cortou = false;
  for (const el of filhos) {
    if (el.classList.contains(OCULTO)) cortou = true;
    else {
      if (cortou) el.classList.add(CORTE);
      cortou = false;
    }
  }
  return visiveis;
}
