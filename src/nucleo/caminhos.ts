// Por dentro, o Mochi usa sempre `/`. No Windows, `C:\dev\a.md` vira `C:/dev/a.md` ao entrar
// (`normalizar`) e volta com `\` só quando sai pro sistema (`nativo`). A raiz é `/` no Linux e
// `C:/` no Windows.

const UNIDADE = /^[A-Za-z]:/;

/** `C:\dev\a.md` → `C:/dev/a.md`. Caminho do Linux passa igual. */
export function normalizar(caminho: string): string {
  return caminho.replace(/\\/g, "/");
}

/** `C:/dev/a.md` → `C:\dev\a.md`, pro Explorer e pra área de transferência. Caminho do Linux passa igual. */
export function nativo(caminho: string): string {
  return UNIDADE.test(caminho) ? caminho.replace(/\//g, "\\") : caminho;
}

export function ehAbsoluto(caminho: string): boolean {
  return caminho.startsWith("/") || /^[A-Za-z]:\//.test(caminho);
}

export function ehRaiz(caminho: string): boolean {
  return caminho === "/" || /^[A-Za-z]:\/$/.test(caminho);
}

export function pastaDe(caminho: string): string {
  const pasta = caminho.slice(0, Math.max(caminho.lastIndexOf("/"), 0));
  if (pasta === "") return "/";
  return /^[A-Za-z]:$/.test(pasta) ? `${pasta}/` : pasta;
}

export function nomeDe(caminho: string): string {
  return caminho.slice(caminho.lastIndexOf("/") + 1);
}

/** Resolve `alvo` (relativo ou absoluto) a partir da pasta de `base`. Ignora `?query` e `#ancora`. */
export function resolverRelativo(base: string, alvo: string): string {
  const limpo = normalizar(decodeURIComponent(alvo.split(/[?#]/)[0]));
  const absoluto = ehAbsoluto(limpo) ? limpo : `${pastaDe(base)}/${limpo}`;
  const unidade = absoluto.match(UNIDADE)?.[0] ?? "";
  const saida: string[] = [];
  for (const parte of absoluto.slice(unidade.length).split("/")) {
    if (parte === "" || parte === ".") continue;
    if (parte === "..") saida.pop();
    else saida.push(parte);
  }
  return `${unidade}/${saida.join("/")}`;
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

/** O caminho está dentro da pasta (em qualquer nível)? */
export function estaDentro(pasta: string, caminho: string): boolean {
  return caminho.startsWith(ehRaiz(pasta) ? pasta : `${pasta}/`);
}

/** `/home/isa/notas` e `C:/Users/isa/notas` → `~/notas`. Só pra mostrar; copiar usa o caminho inteiro. */
export function caminhoCurto(caminho: string): string {
  return caminho.replace(/^(\/home|[A-Za-z]:\/Users)\/[^/]+(?=\/|$)/, "~");
}
