import type { Ancora } from "./ancora";
import { ehCor, type Cor } from "./cores";
import { normalizarTag } from "./tags";

/**
 * Formato do arquivo `.mochi/<arquivo>.md.json`, que fica ao lado do `.md`.
 * Guarda só o que descreve o documento: grifos, notas e tags. Nada de estado pessoal
 * (posição de leitura, preferências), que mora em `~/.config/mochi/`.
 */
export const VERSAO = 1;

export interface Grifo {
  id: string;
  cor: Cor;
  ancora: Ancora;
  tags: string[];
  nota: string;
  criadoEm: string;
}

export interface Anotacoes {
  version: typeof VERSAO;
  tags: string[];
  grifos: Grifo[];
}

export class VersaoMaisNova extends Error {
  constructor(public readonly versao: number) {
    super(`O arquivo de anotações é da versão ${versao}, mais nova que a ${VERSAO} que este Mochi entende`);
  }
}

export function anotacoesVazias(): Anotacoes {
  return { version: VERSAO, tags: [], grifos: [] };
}

export function estaVazia(a: Anotacoes): boolean {
  return a.tags.length === 0 && a.grifos.length === 0;
}

/**
 * Lê o JSON do disco. Grifos malformados são descartados um a um, sem perder os outros.
 * Lança `VersaoMaisNova` pra quem chamar não sobrescrever um arquivo que não entende.
 */
export function lerAnotacoes(json: string): Anotacoes {
  const bruto: unknown = JSON.parse(json);
  if (!ehObjeto(bruto)) throw new SyntaxError("O arquivo de anotações não é um objeto JSON");

  const versao = typeof bruto.version === "number" ? bruto.version : VERSAO;
  if (versao > VERSAO) throw new VersaoMaisNova(versao);

  return {
    version: VERSAO,
    tags: listaDeTags(bruto.tags),
    grifos: Array.isArray(bruto.grifos) ? bruto.grifos.flatMap((g) => (ehGrifo(g) ? [limparGrifo(g)] : [])) : [],
  };
}

export function serializarAnotacoes(a: Anotacoes): string {
  return JSON.stringify(a, null, 2) + "\n";
}

/** `/notas/receitas/daifuku.md` → `/notas/receitas/.mochi/daifuku.md.json` */
export function caminhoDasAnotacoes(caminhoMd: string): string {
  const barra = caminhoMd.lastIndexOf("/");
  const pasta = caminhoMd.slice(0, barra);
  const nome = caminhoMd.slice(barra + 1);
  return `${pasta}/.mochi/${nome}.json`;
}

// Operações. Todas devolvem um objeto novo.

export function adicionarGrifo(a: Anotacoes, grifo: Grifo): Anotacoes {
  return { ...a, grifos: [...a.grifos, grifo] };
}

export function atualizarGrifo(a: Anotacoes, id: string, mudanca: Partial<Omit<Grifo, "id">>): Anotacoes {
  return { ...a, grifos: a.grifos.map((g) => (g.id === id ? { ...g, ...mudanca } : g)) };
}

export function removerGrifo(a: Anotacoes, id: string): Anotacoes {
  return { ...a, grifos: a.grifos.filter((g) => g.id !== id) };
}

export function adicionarTag(a: Anotacoes, bruta: string): Anotacoes {
  const tag = normalizarTag(bruta);
  if (!tag || a.tags.includes(tag)) return a;
  return { ...a, tags: [...a.tags, tag] };
}

export function removerTag(a: Anotacoes, tag: string): Anotacoes {
  return { ...a, tags: a.tags.filter((t) => t !== tag) };
}

// Validação do que vem do disco.

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function listaDeTags(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const tags = v.filter((t): t is string => typeof t === "string").map(normalizarTag).filter(Boolean);
  return [...new Set(tags)];
}

function ehAncora(v: unknown): v is Ancora {
  return (
    ehObjeto(v) &&
    typeof v.exato === "string" &&
    v.exato.length > 0 &&
    typeof v.prefixo === "string" &&
    typeof v.sufixo === "string" &&
    typeof v.inicio === "number"
  );
}

function ehGrifo(v: unknown): v is Record<string, unknown> & { id: string; cor: Cor; ancora: Ancora } {
  return ehObjeto(v) && typeof v.id === "string" && ehCor(v.cor) && ehAncora(v.ancora);
}

function limparGrifo(g: Record<string, unknown> & { id: string; cor: Cor; ancora: Ancora }): Grifo {
  return {
    id: g.id,
    cor: g.cor,
    ancora: { exato: g.ancora.exato, prefixo: g.ancora.prefixo, sufixo: g.ancora.sufixo, inicio: g.ancora.inicio },
    tags: listaDeTags(g.tags),
    nota: typeof g.nota === "string" ? g.nota : "",
    criadoEm: typeof g.criadoEm === "string" ? g.criadoEm : new Date(0).toISOString(),
  };
}
