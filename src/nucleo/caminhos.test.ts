import { describe, expect, it } from "vitest";
import { caminhoCurto, ehAbsoluto, ehMarkdown, ehRaiz, estaDentro, juntar, nativo, nomeDe, normalizar, pastaDe, pastaIgnorada, resolverRelativo } from "./caminhos";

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

  describe("no Windows", () => {
    it("troca \\ por / ao entrar e volta ao sair", () => {
      expect(normalizar("C:\\dev\\notas\\a.md")).toBe("C:/dev/notas/a.md");
      expect(nativo("C:/dev/notas/a.md")).toBe("C:\\dev\\notas\\a.md");
      expect(nativo("/home/isa/a.md")).toBe("/home/isa/a.md");
    });

    it("trata C:/ como raiz", () => {
      expect(ehAbsoluto("C:/dev")).toBe(true);
      expect(ehAbsoluto("dev/a.md")).toBe(false);
      expect(ehRaiz("C:/")).toBe(true);
      expect(ehRaiz("C:/dev")).toBe(false);
      expect(pastaDe("C:/OneDrive/analises/a.md")).toBe("C:/OneDrive/analises");
      expect(pastaDe("C:/a.md")).toBe("C:/");
      expect(pastaDe("C:/")).toBe("C:/");
      expect(juntar("C:/", "a.md")).toBe("C:/a.md");
      expect(estaDentro("C:/", "C:/dev/a.md")).toBe(true);
      expect(estaDentro("C:/dev", "C:/devtools/a.md")).toBe(false);
    });

    it("resolve links relativos sem perder a unidade", () => {
      expect(resolverRelativo("C:/dev/notas/a.md", "../img/b.png")).toBe("C:/dev/img/b.png");
      expect(resolverRelativo("C:/dev/notas/a.md", "img\\b.png")).toBe("C:/dev/notas/img/b.png");
      expect(resolverRelativo("C:/dev/a.md", "D:/x/y.md")).toBe("D:/x/y.md");
    });

    it("troca a pasta do usuário por ~", () => {
      expect(caminhoCurto("C:/Users/isa/notas")).toBe("~/notas");
      expect(caminhoCurto("C:/OneDrive/notas")).toBe("C:/OneDrive/notas");
    });
  });
});
