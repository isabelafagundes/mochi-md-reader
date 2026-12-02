import { describe, expect, it } from "vitest";
import { corDaTag, juntarTags, normalizarTag } from "./tags";
import { CORES } from "./cores";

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

describe("corDaTag", () => {
  it("dá sempre a mesma cor pro mesmo nome", () => {
    expect(corDaTag("cozinha")).toBe(corDaTag("cozinha"));
    expect(CORES).toContain(corDaTag("cozinha"));
  });
});
