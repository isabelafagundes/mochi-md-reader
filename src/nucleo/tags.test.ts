import { describe, expect, it } from "vitest";
import { juntarTags, normalizarTag, tintaDaTag, TINTAS_DE_TAG } from "./tags";

describe("normalizarTag", () => {
  it("tira #, espaços nas pontas e maiúsculas", () => {
    expect(normalizarTag("  #Receita ")).toBe("receita");
  });

  it("troca espaços internos por hífen", () => {
    expect(normalizarTag("Receita  Doce")).toBe("receita-doce");
  });

  it("devolve vazio quando só tem #", () => {
    expect(normalizarTag(" ## ")).toBe("");
  });
});

describe("juntarTags", () => {
  it("põe as do frontmatter primeiro e marca a origem", () => {
    expect(juntarTags(["receita"], ["cozinha", "doce"])).toEqual([
      { nome: "receita", origem: "frontmatter" },
      { nome: "cozinha", origem: "app" },
      { nome: "doce", origem: "app" },
    ]);
  });

  it("tag repetida nos dois lugares fica só uma vez, como do frontmatter", () => {
    expect(juntarTags(["Doce"], ["#doce", "cozinha"])).toEqual([
      { nome: "doce", origem: "frontmatter" },
      { nome: "cozinha", origem: "app" },
    ]);
  });

  it("ignora tags vazias", () => {
    expect(juntarTags(["", " "], ["#"])).toEqual([]);
  });
});

describe("tintaDaTag", () => {
  it("dá sempre a mesma tinta pro mesmo nome", () => {
    expect(tintaDaTag("cozinha")).toBe(tintaDaTag("cozinha"));
    expect(TINTAS_DE_TAG).toContain(tintaDaTag("cozinha"));
  });

  it("usa as três tintas", () => {
    const nomes = ["comanda", "mesa", "pdv", "nfce", "fiscal", "estoque", "caixa", "pix", "tef"];
    expect(new Set(nomes.map(tintaDaTag)).size).toBe(TINTAS_DE_TAG.length);
  });
});
