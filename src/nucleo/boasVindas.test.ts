import { describe, expect, it } from "vitest";
import { lerAnotacoes, serializarAnotacoes } from "./anotacoes";
import { anotacoesDeExemplo, caminhoDoGuia, deveMostrarBoasVindas, progressoDoGuia } from "./boasVindas";
import { adicionarPasta, configPadrao, lerConfig, marcarBoasVindasVista, serializarConfig } from "./config";

describe("deveMostrarBoasVindas", () => {
  const nova = configPadrao();

  it("mostra na primeira abertura: sem arquivo, sem pastas e sem ter visto", () => {
    expect(deveMostrarBoasVindas(nova, false)).toBe(true);
  });

  it("não mostra quando o app abriu com um arquivo", () => {
    expect(deveMostrarBoasVindas(nova, true)).toBe(false);
  });

  it("não mostra quando já tem pasta na biblioteca", () => {
    expect(deveMostrarBoasVindas(adicionarPasta(nova, "/notas"), false)).toBe(false);
  });

  it("não mostra de novo depois de visto, mesmo sem pastas", () => {
    expect(deveMostrarBoasVindas(marcarBoasVindasVista(nova), false)).toBe(false);
  });
});

describe("boasVindasVista na config", () => {
  it("começa como não visto", () => {
    expect(configPadrao().boasVindasVista).toBe(false);
  });

  it("config antiga sem o campo e com pastas conta como vista", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: ["/notas"] })).boasVindasVista).toBe(true);
  });

  it("config antiga sem o campo e sem pastas conta como não vista", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: [] })).boasVindasVista).toBe(false);
  });

  it("o valor gravado vale mais que a regra das pastas", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: [], boasVindasVista: true })).boasVindasVista).toBe(true);
    expect(lerConfig(JSON.stringify({ version: 1, pastas: ["/a"], boasVindasVista: false })).boasVindasVista).toBe(false);
  });

  it("valor que não é booleano cai na regra das pastas", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: ["/a"], boasVindasVista: "sim" })).boasVindasVista).toBe(true);
  });

  it("marcar como visto sobrevive à gravação e devolve o mesmo objeto quando já estava", () => {
    const vista = marcarBoasVindasVista(configPadrao());
    expect(lerConfig(serializarConfig(vista)).boasVindasVista).toBe(true);
    expect(marcarBoasVindasVista(vista)).toBe(vista);
  });
});

describe("caminhoDoGuia", () => {
  it("fica numa subpasta da config", () => {
    expect(caminhoDoGuia("/home/i/.config/mochi")).toBe("/home/i/.config/mochi/boas-vindas/boas-vindas.md");
    expect(caminhoDoGuia("/home/i/.config/mochi/")).toBe("/home/i/.config/mochi/boas-vindas/boas-vindas.md");
  });
});

describe("anotacoesDeExemplo", () => {
  const agora = new Date("2026-11-24T10:00:00.000Z");
  const texto = "Um texto com um trecho bom e outro trecho.";

  it("monta grifos válidos, com nota e tags normalizadas", () => {
    const a = anotacoesDeExemplo(texto, ["Primeiros Passos"], [
      { cor: "rosa", exato: "trecho bom", nota: "boa", tags: ["#Exemplo"] },
      { cor: "verde", exato: "outro trecho" },
    ], agora);
    expect(a.tags).toEqual(["primeiros-passos"]);
    expect(a.grifos[0]).toEqual({
      id: "boas-vindas-1",
      cor: "rosa",
      ancora: { exato: "trecho bom", prefixo: "", sufixo: "", inicio: texto.indexOf("trecho bom") },
      tags: ["exemplo"],
      nota: "boa",
      criadoEm: agora.toISOString(),
    });
    expect(a.grifos[1]).toMatchObject({ id: "boas-vindas-2", tags: [], nota: "" });
  });

  it("passa pela leitura do disco sem perder nada", () => {
    const a = anotacoesDeExemplo(texto, [], [{ cor: "azul", exato: "texto" }], agora);
    expect(lerAnotacoes(serializarAnotacoes(a))).toEqual(a);
  });
});

describe("progressoDoGuia", () => {
  const entrada = (progresso: number) => ({ posicao: 0, progresso, ultimaLeitura: "2026-12-01T10:00:00.000Z" });

  it("acha o guia pela pasta de config e devolve o progresso", () => {
    const guia = caminhoDoGuia("/home/i/.config/mochi");
    expect(progressoDoGuia({ "/home/i/notas/a.md": entrada(0.9), [guia]: entrada(0.3) })).toBe(0.3);
  });

  it("devolve null quando o guia nunca foi aberto", () => {
    expect(progressoDoGuia({ "/home/i/notas/a.md": entrada(0.5) })).toBeNull();
  });

  it("não confunde com um boas-vindas.md de outra pasta", () => {
    expect(progressoDoGuia({ "/home/i/notas/boas-vindas/boas-vindas.md": entrada(0.5) })).toBeNull();
  });
});
