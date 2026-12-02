/**
 * Tudo que o app precisa do sistema: ler e escrever arquivos, escolher arquivo, observar
 * mudanças e abrir links. No Tauri usa os plugins; no navegador (só pra desenvolver a
 * interface com `npm run dev`) usa um disco de mentira em memória.
 */
export interface Plataforma {
  lerTexto(caminho: string): Promise<string>;
  /** Escreve criando a pasta se precisar. Grava num temporário e renomeia, pra nunca deixar arquivo pela metade. */
  escreverTexto(caminho: string, texto: string): Promise<void>;
  existe(caminho: string): Promise<boolean>;
  escolherArquivo(): Promise<string | null>;
  escolherPasta(): Promise<string | null>;
  /**
   * Todos os `.md` e `.markdown` da pasta e das subpastas, com a data de modificação em ms.
   * Pula pastas ocultas (`.git`, `.mochi`) e `node_modules`.
   */
  listarMarkdown(pasta: string): Promise<ArquivoListado[]>;
  /** Onde fica a configuração pessoal (`~/.config/mochi`), sem barra no fim. */
  pastaDeConfig(): Promise<string>;
  /** Arquivo recebido na linha de comando (duplo clique ou "Abrir com..."). */
  arquivoInicial(): Promise<string | null>;
  /** Arquivos arrastados sobre a janela (vindos do gerenciador de arquivos). Devolve a função que para de ouvir. */
  aoArrastar(ouvir: (e: Arraste) => void): Promise<() => void>;
  /** Chama `aoMudar` quando o arquivo muda no disco. Devolve a função que para de observar. */
  observar(caminho: string, aoMudar: () => void): Promise<() => void>;
  abrirLink(url: string): Promise<void>;
  abrirCaminho(caminho: string): Promise<void>;
  /** URL que o WebView consegue carregar pra um arquivo local (imagens do Markdown). */
  urlDoArquivo(caminho: string): string;
}

export interface ArquivoListado {
  caminho: string;
  modificadoEm: number;
}

export function estaNoTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

let instancia: Promise<Plataforma> | null = null;

export function plataforma(): Promise<Plataforma> {
  instancia ??= estaNoTauri()
    ? import("./tauri").then((m) => m.criarPlataformaTauri())
    : import("./navegador").then((m) => m.criarPlataformaNavegador());
  return instancia;
}

export type Arraste = { tipo: "entrou"; caminhos: string[] } | { tipo: "soltou"; caminhos: string[] } | { tipo: "saiu" };
