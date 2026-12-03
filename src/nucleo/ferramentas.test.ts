// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { citacao, filtrarSoGrifos, fraseEm } from "./ferramentas";

const trecho = (texto: string, pos: number) => {
  const r = fraseEm(texto, pos);
  return r && texto.slice(r.inicio, r.fim);
};

describe("fraseEm", () => {
  const texto = "Primeira frase. Segunda, com vírgula! E a terceira?  Sem fim";
  it("acha a frase do clique, com a pontuação", () => {
    expect(trecho(texto, 3)).toBe("Primeira frase.");
    expect(trecho(texto, 20)).toBe("Segunda, com vírgula!");
    expect(trecho(texto, 42)).toBe("E a terceira?");
    expect(trecho(texto, texto.length - 1)).toBe("Sem fim");
  });
  it("sem pontuação, é o bloco inteiro", () => {
    expect(trecho("[Configurações] Adicionado um parâmetro;", 5)).toBe("[Configurações] Adicionado um parâmetro;");
  });
  it("ponto no meio de número ou versão não corta", () => {
    expect(trecho("Versão 1.0.445 saiu hoje. Outra.", 3)).toBe("Versão 1.0.445 saiu hoje.");
  });
  it("aspas que fecham ficam com a frase", () => {
    expect(trecho("Ele disse “sim.” Depois foi.", 2)).toBe("Ele disse “sim.”");
  });
  it("só espaço dá null", () => {
    expect(fraseEm("   ", 1)).toBeNull();
  });
});

describe("citacao", () => {
  it("cita linha a linha e põe a fonte no fim", () => {
    expect(citacao("um\ndois", "Kyoto", "kyoto.md")).toBe("> um\n> dois\n>\n> — Kyoto (kyoto.md)\n");
  });
  it("sem título diferente, só o arquivo", () => {
    expect(citacao("um", "kyoto.md", "kyoto.md")).toBe("> um\n>\n> — kyoto.md\n");
  });
  it("junta linhas em branco repetidas", () => {
    expect(citacao("um\n\n\ndois", "", "a.md")).toBe("> um\n>\n> dois\n>\n> — a.md\n");
  });
});

describe("filtrarSoGrifos", () => {
  const montar = (html: string) => {
    const raiz = document.createElement("article");
    raiz.innerHTML = html;
    const n = filtrarSoGrifos(raiz);
    const vistos = [...raiz.querySelectorAll("*:not(.fora-do-resumo)")]
      .filter((el) => !el.closest(".fora-do-resumo") && el.tagName !== "MARK")
      .map((el) => el.tagName.toLowerCase() + (el.classList.contains("depois-do-corte") ? "*" : ""));
    return { n, vistos };
  };

  it("deixa só os blocos com grifo e os títulos das seções deles", () => {
    const { n, vistos } = montar(`
      <h1>Título</h1><p>intro</p>
      <h2>A</h2><p>nada</p>
      <h2>B</h2><p>um <mark>grifo</mark></p><p>resto</p>
      <h3>B.1</h3><p>nada</p>`);
    expect(n).toBe(1);
    expect(vistos).toEqual(["h1", "h2*", "p"]);
  });

  it("dentro de lista, esconde item a item", () => {
    const { vistos } = montar(`<ul><li>a</li><li><mark>b</mark></li><li>c</li></ul>`);
    expect(vistos).toEqual(["ul", "li"]);
  });
});
