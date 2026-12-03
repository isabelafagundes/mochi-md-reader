export type OrigemTag = "frontmatter" | "app";

export interface TagDoDocumento {
  nome: string;
  origem: OrigemTag;
}

/** `#Receita Doce ` vira `receita-doce`. Devolve string vazia quando não sobra nada. */
export function normalizarTag(bruta: string): string {
  return bruta
    .trim()
    .replace(/^#+/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

/**
 * Junta as tags do frontmatter (só leitura) com as que você adicionou no app.
 * As do frontmatter vêm primeiro. Uma tag que existe nos dois lugares conta como do frontmatter.
 */
export function juntarTags(doFrontmatter: string[], doApp: string[]): TagDoDocumento[] {
  const vistas = new Set<string>();
  const resultado: TagDoDocumento[] = [];
  const incluir = (bruta: string, origem: OrigemTag) => {
    const nome = normalizarTag(bruta);
    if (!nome || vistas.has(nome)) return;
    vistas.add(nome);
    resultado.push({ nome, origem });
  };
  doFrontmatter.forEach((t) => incluir(t, "frontmatter"));
  doApp.forEach((t) => incluir(t, "app"));
  return resultado;
}

/**
 * As tags têm tintas próprias, fora dos cinco marca-textos: uma bolinha amarela ao lado de
 * "Amarelo" fazia a tag parecer um filtro de grifo. As tintas vêm do CSS (`--tinta-tag-*`).
 */
export const TINTAS_DE_TAG = ["ferrugem", "petroleo", "ardosia"] as const;

export type TintaDeTag = (typeof TINTAS_DE_TAG)[number];

/** Tinta de uma tag: sempre a mesma pro mesmo nome. */
export function tintaDaTag(nome: string): TintaDeTag {
  let h = 0;
  for (const ch of nome) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTAS_DE_TAG[h % TINTAS_DE_TAG.length];
}

/** A tinta da tag como valor de CSS, pra bolinha. */
export function fundoDaTag(nome: string): string {
  return `var(--tinta-tag-${tintaDaTag(nome)})`;
}
