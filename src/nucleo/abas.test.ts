import { describe, expect, it } from "vitest";
import {
  abaVizinha,
  abrirAba,
  ativarAba,
  fecharAba,
  fecharADireita,
  fecharAEsquerda,
  fecharOutras,
  rotulosDasAbas,
  semAbas,
  type Abas,
} from "./abas";

const abrirTodas = (...caminhos: string[]): Abas => caminhos.reduce(abrirAba, semAbas);

describe("abas", () => {
  it("abre cada arquivo numa aba nova, à direita da ativa", () => {
    let abas = abrirTodas("/a.md", "/b.md");
    abas = ativarAba(abas, "/a.md");
    abas = abrirAba(abas, "/c.md");
    expect(abas.caminhos).toEqual(["/a.md", "/c.md", "/b.md"]);
    expect(abas.ativa).toBe("/c.md");
  });

  it("não duplica um arquivo já aberto: só ativa a aba dele", () => {
    const abas = abrirAba(abrirTodas("/a.md", "/b.md"), "/a.md");
    expect(abas.caminhos).toEqual(["/a.md", "/b.md"]);
    expect(abas.ativa).toBe("/a.md");
  });

  it("ao fechar a ativa, volta pra usada antes dela", () => {
    // Abriu a, foi pro c, voltou pro a, abriu o b pelo link. Fechar o b volta pro a, não pro vizinho.
    let abas = abrirTodas("/a.md", "/c.md");
    abas = ativarAba(abas, "/a.md");
    abas = abrirAba(abas, "/b.md");
    abas = fecharAba(abas, "/b.md");
    expect(abas.ativa).toBe("/a.md");
    abas = fecharAba(abas, "/a.md");
    expect(abas.ativa).toBe("/c.md");
    expect(fecharAba(abas, "/c.md")).toEqual(semAbas);
  });

  it("fechar uma aba que não é a ativa mantém a ativa", () => {
    const abas = fecharAba(abrirTodas("/a.md", "/b.md"), "/a.md");
    expect(abas).toEqual({ caminhos: ["/b.md"], ativa: "/b.md", recentes: ["/b.md"] });
  });

  it("fecha as outras, as da direita e as da esquerda", () => {
    const abas = ativarAba(abrirTodas("/a.md", "/b.md", "/c.md", "/d.md"), "/a.md");
    expect(abas.caminhos).toEqual(["/a.md", "/b.md", "/c.md", "/d.md"]);

    // A ativa (a) sobra: continua ativa.
    expect(fecharADireita(abas, "/b.md")).toMatchObject({ caminhos: ["/a.md", "/b.md"], ativa: "/a.md" });
    // A ativa (a) foi fechada: a aba do clique fica ativa.
    expect(fecharAEsquerda(abas, "/c.md")).toMatchObject({ caminhos: ["/c.md", "/d.md"], ativa: "/c.md" });
    expect(fecharOutras(abas, "/b.md")).toEqual({ caminhos: ["/b.md"], ativa: "/b.md", recentes: ["/b.md"] });

    // Fechar depois disso volta pra usada antes, entre as que sobraram.
    const sobra = fecharAEsquerda(abas, "/c.md");
    expect(fecharAba(sobra, "/c.md").ativa).toBe("/d.md");
  });

  it("anda pras vizinhas dando a volta nas pontas", () => {
    const abas = ativarAba(abrirTodas("/a.md", "/b.md", "/c.md"), "/c.md");
    expect(abas.caminhos).toEqual(["/a.md", "/b.md", "/c.md"]);
    expect(abaVizinha(abas, 1)).toBe("/a.md");
    expect(abaVizinha(abas, -1)).toBe("/b.md");
    expect(abaVizinha(semAbas, 1)).toBeNull();
  });

  it("nomeia as abas pelo arquivo e desempata com as pastas", () => {
    const r = rotulosDasAbas(["/n/docs/leia-me.md", "/n/api/leia-me.md", "/n/x/api/leia-me.md", "/n/glossario.markdown"]);
    expect(r.get("/n/docs/leia-me.md")).toBe("leia-me · docs");
    expect(r.get("/n/api/leia-me.md")).toBe("leia-me · n/api");
    expect(r.get("/n/x/api/leia-me.md")).toBe("leia-me · x/api");
    expect(r.get("/n/glossario.markdown")).toBe("glossario");
  });

  it("desempata abas do Windows até a unidade", () => {
    const r = rotulosDasAbas(["C:/a/leia-me.md", "C:/leia-me.md"]);
    expect(r.get("C:/a/leia-me.md")).toBe("leia-me · a");
    expect(r.get("C:/leia-me.md")).toBe("leia-me");
  });
});
