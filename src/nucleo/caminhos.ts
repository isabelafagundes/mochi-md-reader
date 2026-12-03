// Caminhos POSIX (o Mochi roda no Linux).

export function pastaDe(caminho: string): string {
  const barra = caminho.lastIndexOf("/");
  return barra <= 0 ? "/" : caminho.slice(0, barra);
}

export function nomeDe(caminho: string): string {
  return caminho.slice(caminho.lastIndexOf("/") + 1);
}

/** Resolve `alvo` (relativo ou absoluto) a partir da pasta de `base`. Ignora `?query` e `#ancora`. */
export function resolverRelativo(base: string, alvo: string): string {
  const limpo = decodeURIComponent(alvo.split(/[?#]/)[0]);
  const partes = (limpo.startsWith("/") ? limpo : `${pastaDe(base)}/${limpo}`).split("/");
  const saida: string[] = [];
  for (const parte of partes) {
    if (parte === "" || parte === ".") continue;
    if (parte === "..") saida.pop();
    else saida.push(parte);
  }
  return "/" + saida.join("/");
}

export function ehMarkdown(caminho: string): boolean {
  return /\.(md|markdown)$/i.test(caminho);
}

/** Pastas que a biblioteca não percorre: ocultas (`.git`, `.mochi`) e `node_modules`. */
export function pastaIgnorada(nome: string): boolean {
  return nome.startsWith(".") || nome === "node_modules";
}

/** `juntar("/", "a.md")` → `/a.md`, sem barra dupla. */
export function juntar(pasta: string, nome: string): string {
  return `${pasta.replace(/\/+$/, "")}/${nome}`;
}

/** `/home/isa/notas/receitas` → `~/notas/receitas`. Só pra mostrar; copiar usa o caminho inteiro. */
export function caminhoCurto(caminho: string): string {
  return caminho.replace(/^\/home\/[^/]+(?=\/|$)/, "~");
}
