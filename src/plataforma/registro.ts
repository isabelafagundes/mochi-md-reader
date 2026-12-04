/**
 * Log de diagnóstico. No app, cada linha vai pro `mochi.log` na pasta de config
 * (`%APPDATA%\mochi\mochi.log` no Windows), gravado pelo Rust. No navegador e nos testes não
 * faz nada. Guarda caminhos e tempos, nunca o texto dos arquivos.
 */
import { estaNoTauri } from ".";

let enviar: ((mensagem: string) => void) | null | undefined;

function enviador(): ((mensagem: string) => void) | null {
  if (enviar !== undefined) return enviar;
  if (!estaNoTauri()) return (enviar = null);
  const pronto = import("@tauri-apps/api/core").then((m) => m.invoke);
  enviar = (mensagem) => {
    void pronto.then((invoke) => invoke("registrar", { mensagem })).catch(() => {});
  };
  return enviar;
}

export function registrar(mensagem: string): void {
  enviador()?.(mensagem);
}

/** Erro em texto curto, com o nome do tipo quando ajuda. */
export function textoDoErro(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  if (typeof e === "string") return e;
  try {
    return JSON.stringify(e);
  } catch {
    return String(e);
  }
}

/** Só chamadas mais lentas que isso entram no log (as que falham entram sempre). */
const LENTO_MS = 150;

/**
 * Roda `fazer` e registra quanto levou. Com `sempre`, registra o começo e o fim mesmo quando é
 * rápido: o começo sem fim no log mostra onde o app travou.
 */
export async function medir<T>(nome: string, detalhe: string, fazer: () => Promise<T>, sempre = false, resumo?: (r: T) => string): Promise<T> {
  const inicio = performance.now();
  if (sempre) registrar(`${nome} início: ${detalhe}`);
  try {
    const r = await fazer();
    const ms = Math.round(performance.now() - inicio);
    if (sempre || ms >= LENTO_MS) registrar(`${nome} ok em ${ms} ms: ${detalhe}${resumo ? ` → ${resumo(r)}` : ""}`);
    return r;
  } catch (e) {
    const ms = Math.round(performance.now() - inicio);
    registrar(`${nome} ERRO em ${ms} ms: ${detalhe} → ${textoDoErro(e)}`);
    throw e;
  }
}

/** Manda pro log os erros que ninguém tratou e tudo que passar por `console.error` e `console.warn`. */
export function instalarRegistroDeErros(): void {
  if (!enviador()) return;
  window.addEventListener("error", (e) => registrar(`erro não tratado: ${e.message} em ${e.filename}:${e.lineno}`));
  window.addEventListener("unhandledrejection", (e) => registrar(`promise rejeitada: ${textoDoErro(e.reason)}`));
  for (const nivel of ["error", "warn"] as const) {
    const original = console[nivel].bind(console);
    console[nivel] = (...args: unknown[]) => {
      original(...args);
      registrar(`console.${nivel}: ${args.map(textoDoErro).join(" ")}`);
    };
  }
  registrar(`front iniciou: ${navigator.userAgent} | tela ${screen.width}x${screen.height} | ${location.href}`);
}
