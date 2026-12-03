import { describe, expect, it } from "vitest";
import { caminhoCurto, ehMarkdown, juntar, nomeDe, pastaDe, pastaIgnorada, resolverRelativo } from "./caminhos";

describe("caminhos", () => {
  it("troca a pasta pessoal por ~ só no começo", () => {
    expect(caminhoCurto("/home/isa/notas/receitas")).toBe("~/notas/receitas");
    expect(caminhoCurto("/home/isa")).toBe("~");
    expect(caminhoCurto("/mnt/home/isa/notas")).toBe("/mnt/home/isa/notas");
    expect(caminhoCurto("/homero/notas")).toBe("/homero/notas");
  });

  it("separa pasta e nome", () => {
    expect(pastaDe("/notas/receitas/pao.md")).toBe("/notas/receitas");
    expect(nomeDe("/notas/receitas/pao.md")).toBe("pao.md");
    expect(pastaDe("/pao.md")).toBe("/");
  });

  it("resolve links relativos, com .. e com âncora", () => {
    expect(resolverRelativo("/notas/receitas/pao.md", "fermento.md")).toBe("/notas/receitas/fermento.md");
    expect(resolverRelativo("/notas/receitas/pao.md", "../estudos/tauri.md#setup")).toBe("/notas/estudos/tauri.md");
    expect(resolverRelativo("/notas/receitas/pao.md", "./img/foto%20pao.png")).toBe("/notas/receitas/img/foto pao.png");
    expect(resolverRelativo("/notas/receitas/pao.md", "/tmp/x.md")).toBe("/tmp/x.md");
  });

  it("reconhece arquivos Markdown", () => {
    expect(ehMarkdown("a.md")).toBe(true);
    expect(ehMarkdown("a.MARKDOWN")).toBe(true);
    expect(ehMarkdown("a.txt")).toBe(false);
  });

  it("ignora pastas ocultas e node_modules", () => {
    expect(pastaIgnorada(".git")).toBe(true);
    expect(pastaIgnorada(".mochi")).toBe(true);
    expect(pastaIgnorada("node_modules")).toBe(true);
    expect(pastaIgnorada("receitas")).toBe(false);
  });

  it("junta pasta e nome sem barra dupla", () => {
    expect(juntar("/notas", "a.md")).toBe("/notas/a.md");
    expect(juntar("/notas/", "a.md")).toBe("/notas/a.md");
    expect(juntar("/", "a.md")).toBe("/a.md");
  });
});
