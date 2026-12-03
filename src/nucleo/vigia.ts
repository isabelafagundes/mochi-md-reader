/**
 * Tipo de evento do vigia de arquivos, no formato do `watch` do plugin-fs do Tauri. Fica
 * repetido aqui pra o núcleo não depender do plugin.
 */
export type TipoDeEvento =
  | "any"
  | "other"
  | { access: { kind: string; mode?: string } }
  | { create: unknown }
  | { modify: unknown }
  | { remove: unknown };

/**
 * Se o evento muda o conteúdo do arquivo. No Linux o vigia também avisa quando alguém só abre
 * ou fecha o arquivo pra ler, e o próprio Mochi lê o arquivo a cada recarga: sem este filtro,
 * cada recarga disparava outra, sem parar. Do acesso, só conta fechar depois de escrever.
 */
export function mudouOConteudo(tipo: TipoDeEvento): boolean {
  if (typeof tipo === "object" && "access" in tipo) return tipo.access.kind === "close" && tipo.access.mode === "write";
  return true;
}
