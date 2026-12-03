import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { configDir } from "@tauri-apps/api/path";
import { exists, mkdir, readDir, readTextFile, rename, stat, watch, writeTextFile } from "@tauri-apps/plugin-fs";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { openPath, openUrl } from "@tauri-apps/plugin-opener";
import type { ArquivoListado, Plataforma } from ".";
import { ehMarkdown, juntar, nomeDe, pastaDe, pastaIgnorada } from "../nucleo/caminhos";
import { mudouOConteudo } from "../nucleo/vigia";

export function criarPlataformaTauri(): Plataforma {
  return {
    lerTexto: (caminho) => readTextFile(caminho),

    async escreverTexto(caminho, texto) {
      await mkdir(pastaDe(caminho), { recursive: true });
      const temporario = `${caminho}.tmp`;
      await writeTextFile(temporario, texto);
      await rename(temporario, caminho);
    },

    existe: (caminho) => exists(caminho),

    async escolherArquivo() {
      const escolhido = await open({
        multiple: false,
        directory: false,
        filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
      });
      return typeof escolhido === "string" ? escolhido : null;
    },

    async escolherPasta() {
      const escolhida = await open({ multiple: false, directory: true });
      return typeof escolhida === "string" ? escolhida : null;
    },

    listarMarkdown: (pasta) => listar(pasta, true),

    async pastaDeConfig() {
      return juntar(await configDir(), "mochi");
    },

    arquivoInicial: () => invoke<string | null>("arquivo_inicial"),

    aoArrastar: (ouvir) =>
      getCurrentWebview().onDragDropEvent(({ payload }) => {
        if (payload.type === "enter") ouvir({ tipo: "entrou", caminhos: payload.paths });
        else if (payload.type === "drop") ouvir({ tipo: "soltou", caminhos: payload.paths });
        else if (payload.type === "leave") ouvir({ tipo: "saiu" });
      }),

    async observar(caminho, aoMudar) {
      // Observa a pasta, não o arquivo: editores salvam gravando um temporário e renomeando por
      // cima, e no Linux o vigia preso ao arquivo antigo morre no primeiro salvamento.
      const pasta = pastaDe(caminho);
      const nome = nomeDe(caminho);
      return watch(
        pasta,
        (evento) => {
          if (!mudouOConteudo(evento.type)) return;
          if (evento.paths.some((p) => nomeDe(p) === nome && pastaDe(p) === pasta)) aoMudar();
        },
        { delayMs: 300 },
      );
    },

    abrirLink: (url) => openUrl(url),
    abrirCaminho: (caminho) => openPath(caminho),
    urlDoArquivo: (caminho) => convertFileSrc(caminho),
  };
}

/**
 * Percorre a pasta atrás de Markdown. Subpasta que não dá pra ler é pulada; só a pasta de cima
 * propaga o erro (pra biblioteca avisar que ela sumiu). Não segue links simbólicos de pasta,
 * pra não entrar em ciclo.
 */
async function listar(pasta: string, raiz: boolean): Promise<ArquivoListado[]> {
  let entradas;
  try {
    entradas = await readDir(pasta);
  } catch (e) {
    if (raiz) throw e;
    return [];
  }
  const partes = await Promise.all(
    entradas.map(async (e): Promise<ArquivoListado[]> => {
      const caminho = juntar(pasta, e.name);
      if (e.isDirectory && !e.isSymlink) return pastaIgnorada(e.name) ? [] : listar(caminho, false);
      if (!ehMarkdown(e.name) || e.isDirectory) return [];
      try {
        const info = await stat(caminho);
        return info.isFile ? [{ caminho, modificadoEm: info.mtime?.getTime() ?? 0 }] : [];
      } catch {
        return [];
      }
    }),
  );
  return partes.flat();
}
