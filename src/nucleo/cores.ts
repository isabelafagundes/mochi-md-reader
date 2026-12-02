/** As 5 canetas. A ordem é a dos atalhos `1` a `5`. */
export const CORES = ["amarelo", "rosa", "verde", "azul", "lilas"] as const;

export type Cor = (typeof CORES)[number];

export const NOME_DA_COR: Record<Cor, string> = {
  amarelo: "Amarelo",
  rosa: "Rosa",
  verde: "Verde",
  azul: "Azul",
  lilas: "Lilás",
};

export function ehCor(valor: unknown): valor is Cor {
  return typeof valor === "string" && (CORES as readonly string[]).includes(valor);
}
