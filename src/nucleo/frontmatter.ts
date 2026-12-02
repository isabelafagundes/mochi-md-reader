import { parse as parseYaml } from "yaml";

/** Lê o YAML do frontmatter. Frontmatter quebrado vira objeto vazio e não impede a leitura. */
export function lerFrontmatter(yaml: string): Record<string, unknown> {
  try {
    const valor: unknown = parseYaml(yaml);
    return typeof valor === "object" && valor !== null && !Array.isArray(valor) ? (valor as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Aceita `tags: [a, b]`, `tags: a, b` e `tags: a`. */
export function tagsDe(valor: unknown): string[] {
  if (Array.isArray(valor)) return valor.filter((t): t is string => typeof t === "string");
  if (typeof valor === "string") return valor.split(",").map((t) => t.trim()).filter(Boolean);
  return [];
}
