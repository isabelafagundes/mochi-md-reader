import { Channel, convertFileSrc, invoke } from "@tauri-apps/api/core";
import { configDir } from "@tauri-apps/api/path";
import { exists, mkdir, readTextFile, rename, watch, writeTextFile } from "@tauri-apps/plugin-fs";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { openPath, openUrl } from "@tauri-apps/plugin-opener";
import type { ArquivoLido, Plataforma } from ".";
import { ehMarkdown, juntar, nativo, nomeDe, normalizar, pastaDe } from "../nucleo/caminhos";
import { mudouOConteudo } from "../nucleo/vigia";
import { medir, registrar } from "./registro";

// Cada chamada ao sistema passa por `medir`: as lentas e as que falham vão pro mochi.log.
export function criarPlataformaTauri(): Plataforma {
  return {
    lerTexto(caminho) {
      // Abrir um .md é raro e é onde a demora aparece: registra começo, fim e os atributos do
      // arquivo (pra saber se o OneDrive precisou baixar).
      if (ehMarkdown(caminho)) void invoke("registrar_arquivo", { caminho: nativo(caminho) }).catch(() => {});
      return medir("lerTexto", caminho, () => readTextFile(caminho), true, (t) => `${t.length} caracteres`);
    },

    escreverTexto: (caminho, texto) =>
      medir("escreverTexto", caminho, async () => {
        await mkdir(pastaDe(caminho), { recursive: true });
        const temporario = `${caminho}.tmp`;
        await writeTextFile(temporario, texto);
        await rename(temporario, caminho);
      }),

    existe: (caminho) => medir("existe", caminho, () => exists(caminho)),

    escolherArquivo: () =>
      medir(
        "escolherArquivo",
        "diálogo",
        async () => {
          const escolhido = await open({
            multiple: false,
            directory: false,
            filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
          });
          return typeof escolhido === "string" ? normalizar(escolhido) : null;
        },
        true,
        (c) => String(c),
      ),

    escolherPasta: () =>
      medir(
        "escolherPasta",
        "diálogo",
        async () => {
          const escolhida = await open({ multiple: false, directory: true });
          registrar(`escolherPasta: o diálogo devolveu ${JSON.stringify(escolhida)}`);
          return typeof escolhida === "string" ? normalizar(escolhida) : null;
        },
        true,
        (c) => String(c),
      ),

    // A leitura da pasta inteira fica no Rust (src-tauri/src/pasta.rs): uma chamada só, em vez de
    // uma por subpasta e três por arquivo. O Rust registra os detalhes da leitura.
    lerPasta: (pasta, aoProgredir) =>
      medir(
        "lerPasta",
        pasta,
        async () => {
          const progresso = new Channel<number>();
          if (aoProgredir) progresso.onmessage = aoProgredir;
          const lidos = await invoke<ArquivoLido[]>("ler_pasta", { pasta: nativo(pasta), progresso });
          return lidos.map((a) => ({ ...a, caminho: normalizar(a.caminho) }));
        },
        true,
        (lidos) => `${lidos.length} arquivos`,
      ),

    pastaDeConfig: () => medir("pastaDeConfig", "", async () => juntar(normalizar(await configDir()), "mochi")),

    arquivoInicial: () =>
      medir(
        "arquivoInicial",
        "",
        async () => {
          const caminho = await invoke<string | null>("arquivo_inicial");
          return caminho ? normalizar(caminho) : null;
        },
        true,
        (c) => String(c),
      ),

    aoArrastar: (ouvir) =>
      getCurrentWebview().onDragDropEvent(({ payload }) => {
        if (payload.type === "drop") registrar(`arrastou e soltou: ${JSON.stringify(payload.paths)}`);
        if (payload.type === "enter") ouvir({ tipo: "entrou", caminhos: payload.paths.map(normalizar) });
        else if (payload.type === "drop") ouvir({ tipo: "soltou", caminhos: payload.paths.map(normalizar) });
        else if (payload.type === "leave") ouvir({ tipo: "saiu" });
      }),

    observar(caminho, aoMudar) {
      // Observa a pasta, não o arquivo: editores salvam gravando um temporário e renomeando por
      // cima, e no Linux o vigia preso ao arquivo antigo morre no primeiro salvamento.
      const pasta = pastaDe(caminho);
      const nome = nomeDe(caminho);
      return medir(
        "observar",
        pasta,
        () =>
          watch(
            pasta,
            (evento) => {
              if (!mudouOConteudo(evento.type)) return;
              const mudados = evento.paths.map(normalizar);
              if (mudados.some((p) => nomeDe(p) === nome && pastaDe(p) === pasta)) {
                registrar(`observar: ${caminho} mudou no disco (${JSON.stringify(evento.type)}), recarregando`);
                aoMudar();
              }
            },
            { delayMs: 300 },
          ),
        true,
      );
    },

    abrirLink: (url) => medir("abrirLink", url, () => openUrl(url)),
    abrirCaminho: (caminho) => medir("abrirCaminho", caminho, () => openPath(nativo(caminho)), true),
    urlDoArquivo: (caminho) => convertFileSrc(caminho),
  };
}
