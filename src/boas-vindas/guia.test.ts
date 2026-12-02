// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { caminhoDasAnotacoes, lerAnotacoes } from "../nucleo/anotacoes";
import { resolverAncora } from "../nucleo/ancora";
import { textoVisivel } from "../nucleo/dom";
import { renderizarMarkdown } from "../nucleo/markdown";
import { GRIFOS_DO_GUIA, prepararGuia, TEXTO_DO_GUIA } from "./guia";

const GUIA = "/cfg/boas-vindas/boas-vindas.md";
const NOTAS = caminhoDasAnotacoes(GUIA);

function visivel(): string {
  const div = document.createElement("div");
  div.innerHTML = renderizarMarkdown(TEXTO_DO_GUIA).html;
  return textoVisivel(div);
}

function discoFalso(inicial: [string, string][] = []) {
  const arquivos = new Map(inicial);
  const escritos: string[] = [];
  return {
    arquivos,
    escritos,
    disco: {
      pastaDeConfig: async () => "/cfg",
      existe: async (c: string) => arquivos.has(c),
      escreverTexto: async (c: string, t: string) => {
        arquivos.set(c, t);
        escritos.push(c);
      },
    },
  };
}

describe("grifos do guia", () => {
  it("cada trecho aparece uma vez só no texto visível", () => {
    const texto = visivel();
    for (const g of GRIFOS_DO_GUIA) {
      expect(texto.split(g.exato).length - 1, g.exato).toBe(1);
    }
  });

  it("todos resolvem no texto renderizado", async () => {
    const texto = visivel();
    const d = discoFalso();
    await prepararGuia(d.disco);
    const { grifos } = lerAnotacoes(d.arquivos.get(NOTAS)!);
    expect(grifos).toHaveLength(GRIFOS_DO_GUIA.length);
    for (const g of grifos) {
      const intervalo = resolverAncora(texto, g.ancora);
      expect(intervalo && texto.slice(intervalo.inicio, intervalo.fim)).toBe(g.ancora.exato);
    }
  });

  it("usam cores diferentes, e há um com nota e um com tag", () => {
    expect(new Set(GRIFOS_DO_GUIA.map((g) => g.cor)).size).toBe(GRIFOS_DO_GUIA.length);
    expect(GRIFOS_DO_GUIA.some((g) => g.nota)).toBe(true);
    expect(GRIFOS_DO_GUIA.some((g) => g.tags?.length)).toBe(true);
  });
});

describe("prepararGuia", () => {
  it("escreve o guia e as anotações quando faltam", async () => {
    const d = discoFalso();
    expect(await prepararGuia(d.disco)).toBe(GUIA);
    expect(d.arquivos.get(GUIA)).toBe(TEXTO_DO_GUIA);
    expect(lerAnotacoes(d.arquivos.get(NOTAS)!).tags).toEqual(["primeiros-passos"]);
  });

  it("nunca sobrescreve o que já existe", async () => {
    const d = discoFalso([
      [GUIA, "# mexido"],
      [NOTAS, '{"version":1,"tags":[],"grifos":[]}'],
    ]);
    await prepararGuia(d.disco);
    expect(d.escritos).toEqual([]);
    expect(d.arquivos.get(GUIA)).toBe("# mexido");
  });

  it("recria só o guia quando ele foi apagado, sem mexer nas anotações", async () => {
    const d = discoFalso([[NOTAS, '{"version":1,"tags":[],"grifos":[]}']]);
    await prepararGuia(d.disco);
    expect(d.escritos).toEqual([GUIA]);
  });
});
