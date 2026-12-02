import type { Plataforma } from "../plataforma";
import { caminhoDasAnotacoes, serializarAnotacoes } from "../nucleo/anotacoes";
import { anotacoesDeExemplo, caminhoDoGuia, type GrifoDeExemplo } from "../nucleo/boasVindas";
import texto from "./boas-vindas.md?raw";

/** O Markdown do guia, como vai pro disco. */
export const TEXTO_DO_GUIA = texto;

/** Tag do documento, ao lado da `mochi` que vem do frontmatter do guia. */
export const TAGS_DO_GUIA = ["primeiros-passos"];

/** Grifos que já vêm no guia, um de cada cor, sobre trechos que aparecem uma vez só no texto. */
export const GRIFOS_DO_GUIA: GrifoDeExemplo[] = [
  { cor: "amarelo", exato: "guarda grifos, notas e tags à parte" },
  {
    cor: "rosa",
    exato: "Clique num grifo para abrir a barrinha de novo",
    nota: "Esta é uma nota. Ela fica presa ao trecho e aparece no painel da direita",
  },
  { cor: "verde", exato: "A cor não tem significado fixo", tags: ["exemplo"] },
  { cor: "azul", exato: "Os arquivos Markdown nunca são alterados" },
];

type Disco = Pick<Plataforma, "pastaDeConfig" | "existe" | "escreverTexto">;

/**
 * Garante que o guia e as anotações de exemplo existam em `~/.config/mochi/boas-vindas/`.
 * Cada arquivo só é escrito quando falta: o que já está lá (grifos que você mudou, por
 * exemplo) nunca é sobrescrito. Devolve o caminho do guia.
 */
export async function prepararGuia(disco: Disco, agora = new Date()): Promise<string> {
  const caminho = caminhoDoGuia(await disco.pastaDeConfig());
  if (!(await disco.existe(caminho))) await disco.escreverTexto(caminho, TEXTO_DO_GUIA);
  const notas = caminhoDasAnotacoes(caminho);
  if (!(await disco.existe(notas))) {
    await disco.escreverTexto(notas, serializarAnotacoes(anotacoesDeExemplo(TEXTO_DO_GUIA, TAGS_DO_GUIA, GRIFOS_DO_GUIA, agora)));
  }
  return caminho;
}
