import type { Intervalo } from "./ancora";

/**
 * Ponte entre o DOM renderizado e o "texto visível" onde as âncoras vivem.
 * O texto visível é a concatenação de todos os nós de texto da raiz, na ordem do documento.
 * Envolver trechos em <mark> não muda esse texto, então as posições continuam valendo.
 */

function nosDeTexto(raiz: Node): Text[] {
  const andarilho = raiz.ownerDocument!.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const nos: Text[] = [];
  for (let no = andarilho.nextNode(); no; no = andarilho.nextNode()) nos.push(no as Text);
  return nos;
}

export function textoVisivel(raiz: Node): string {
  return nosDeTexto(raiz)
    .map((n) => n.data)
    .join("");
}

/** Posição de um ponto (nó + offset, como vem de uma Range) no texto visível. */
export function posicaoNoTexto(raiz: Node, no: Node, offset: number): number | null {
  if (!raiz.contains(no)) return null;
  let total = 0;
  if (no.nodeType === Node.TEXT_NODE) {
    for (const t of nosDeTexto(raiz)) {
      if (t === no) return total + offset;
      total += t.data.length;
    }
    return null;
  }
  // Ponto entre filhos de um elemento: conta o texto de tudo que vem antes do filho `offset`.
  const limite = no.childNodes[offset] ?? null;
  for (const t of nosDeTexto(raiz)) {
    if (limite && (limite === t || limite.contains(t) || limite.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      return total;
    }
    if (!limite && !(no.contains(t) || no.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_PRECEDING)) {
      return total;
    }
    total += t.data.length;
  }
  return total;
}

/** Converte uma seleção do usuário num intervalo do texto visível. `null` se estiver fora da raiz ou vazia. */
export function intervaloDaRange(raiz: Node, range: Range): Intervalo | null {
  const inicio = posicaoNoTexto(raiz, range.startContainer, range.startOffset);
  const fim = posicaoNoTexto(raiz, range.endContainer, range.endOffset);
  if (inicio === null || fim === null || fim <= inicio) return null;
  return { inicio, fim };
}

/**
 * A parte da Range que cai dentro da raiz. Quem arrasta a partir da margem do papel começa a
 * seleção fora do texto; sem o recorte, ela inteira era descartada. `null` se não tocar a raiz.
 */
export function recortarNaRaiz(raiz: Node, range: Range): Range | null {
  if (!range.intersectsNode(raiz)) return null;
  const doc = raiz.ownerDocument ?? (raiz as Document);
  const daRaiz = doc.createRange();
  daRaiz.selectNodeContents(raiz);
  const r = range.cloneRange();
  if (r.compareBoundaryPoints(Range.START_TO_START, daRaiz) < 0) r.setStart(daRaiz.startContainer, daRaiz.startOffset);
  if (r.compareBoundaryPoints(Range.END_TO_END, daRaiz) > 0) r.setEnd(daRaiz.endContainer, daRaiz.endOffset);
  return r.collapsed ? null : r;
}

/** O inverso de `intervaloDaRange`: a Range que cobre o intervalo do texto visível. */
export function rangeDoIntervalo(raiz: Node, intervalo: Intervalo): Range {
  return rangesDosIntervalos(raiz, [intervalo])[0];
}

/**
 * Várias Ranges numa passada só pelos nós de texto. Os intervalos precisam vir em ordem de
 * início (como os da busca). Uma ponta que cai na divisa entre dois nós fica dentro do trecho:
 * o início no nó seguinte, o fim no anterior.
 */
export function rangesDosIntervalos(raiz: Node, intervalos: Intervalo[]): Range[] {
  const doc = raiz.ownerDocument ?? (raiz as Document);
  const nos = nosDeTexto(raiz);
  const total = nos.reduce((s, n) => s + n.data.length, 0);
  const ranges: Range[] = [];
  let i = 0;
  let comeco = 0;

  for (const { inicio, fim } of intervalos) {
    if (inicio < 0 || fim > total || fim < inicio) {
      throw new RangeError(`Intervalo inválido: ${inicio}..${fim} num texto de ${total} caracteres`);
    }
    const range = doc.createRange();
    // Avança até o nó onde o intervalo começa.
    while (i < nos.length - 1 && comeco + nos[i].data.length <= inicio) comeco += nos[i++].data.length;
    if (!nos.length) {
      range.setStart(raiz, 0);
      ranges.push(range);
      continue;
    }
    range.setStart(nos[i], inicio - comeco);
    let j = i;
    let comecoJ = comeco;
    while (j < nos.length - 1 && comecoJ + nos[j].data.length < fim) comecoJ += nos[j++].data.length;
    range.setEnd(nos[j], fim - comecoJ);
    ranges.push(range);
  }
  return ranges;
}

/**
 * Envolve o intervalo em elementos criados por `criar`, um por nó de texto atravessado
 * (um grifo que passa por dois parágrafos vira duas marcas). Devolve as marcas criadas.
 */
export function envolverIntervalo(raiz: Node, { inicio, fim }: Intervalo, criar: () => HTMLElement): HTMLElement[] {
  const marcas: HTMLElement[] = [];
  let pos = 0;
  for (const no of nosDeTexto(raiz)) {
    const comeco = pos;
    const final = pos + no.data.length;
    pos = final;
    if (final <= inicio || comeco >= fim) continue;
    // Texto só de espaço entre blocos (ex.: quebra entre <li>) não ganha marca.
    const de = Math.max(inicio, comeco) - comeco;
    const ate = Math.min(fim, final) - comeco;
    const trecho = no.data.slice(de, ate);
    if (!trecho.trim() && no.parentElement && !ehInline(no.parentElement)) continue;

    let alvo = no;
    if (de > 0) alvo = alvo.splitText(de);
    if (ate - de < alvo.data.length) alvo.splitText(ate - de);
    const marca = criar();
    alvo.parentNode!.insertBefore(marca, alvo);
    marca.appendChild(alvo);
    marcas.push(marca);
  }
  return marcas;
}

const BLOCOS = new Set(["UL", "OL", "TABLE", "THEAD", "TBODY", "TR", "BLOCKQUOTE", "ARTICLE", "SECTION", "DIV"]);
function ehInline(el: Element) {
  return !BLOCOS.has(el.tagName);
}
