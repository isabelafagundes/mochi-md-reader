// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { envolverIntervalo, intervaloDaRange, rangeDoIntervalo, rangesDosIntervalos, recortarNaRaiz, textoVisivel } from "./dom";

let raiz: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = `<article id="r"><h2>Recheio</h2><p>Lave os <em>morangos</em> e seque.</p><p>A pasta precisa estar firme.</p></article>`;
  raiz = document.getElementById("r")!;
});

function marca() {
  const m = document.createElement("mark");
  m.className = "grifo";
  return m;
}

describe("textoVisivel", () => {
  it("junta os nós de texto na ordem", () => {
    expect(textoVisivel(raiz)).toBe("RecheioLave os morangos e seque.A pasta precisa estar firme.");
  });
});

describe("intervaloDaRange", () => {
  it("converte uma seleção que atravessa elementos", () => {
    const range = document.createRange();
    const lave = raiz.querySelector("p")!.firstChild!; // "Lave os "
    const em = raiz.querySelector("em")!.firstChild!; // "morangos"
    range.setStart(lave, 5);
    range.setEnd(em, 4);
    const texto = textoVisivel(raiz);
    const intervalo = intervaloDaRange(raiz, range)!;
    expect(texto.slice(intervalo.inicio, intervalo.fim)).toBe("os mora");
  });

  it("aceita pontos entre filhos de elemento", () => {
    const range = document.createRange();
    const p = raiz.querySelectorAll("p")[1];
    range.setStart(p, 0);
    range.setEnd(p, 1);
    const intervalo = intervaloDaRange(raiz, range)!;
    expect(textoVisivel(raiz).slice(intervalo.inicio, intervalo.fim)).toBe("A pasta precisa estar firme.");
  });

  it("devolve null pra seleção vazia ou fora da raiz", () => {
    const vazia = document.createRange();
    vazia.setStart(raiz.querySelector("p")!.firstChild!, 2);
    vazia.collapse(true);
    expect(intervaloDaRange(raiz, vazia)).toBeNull();

    const fora = document.createElement("p");
    fora.textContent = "fora";
    document.body.appendChild(fora);
    const r = document.createRange();
    r.selectNodeContents(fora);
    expect(intervaloDaRange(raiz, r)).toBeNull();
  });
});

describe("envolverIntervalo", () => {
  it("envolve um trecho dentro de um nó só", () => {
    const texto = textoVisivel(raiz);
    const inicio = texto.indexOf("precisa estar firme");
    const marcas = envolverIntervalo(raiz, { inicio, fim: inicio + 19 }, marca);
    expect(marcas).toHaveLength(1);
    expect(marcas[0].textContent).toBe("precisa estar firme");
    expect(textoVisivel(raiz)).toBe(texto);
  });

  it("cria uma marca por nó quando atravessa elementos e parágrafos", () => {
    const texto = textoVisivel(raiz);
    const inicio = texto.indexOf("morangos");
    const fim = texto.indexOf("pasta") + 5;
    const marcas = envolverIntervalo(raiz, { inicio, fim }, marca);
    expect(marcas.map((m) => m.textContent)).toEqual(["morangos", " e seque.", "A pasta"]);
    expect(textoVisivel(raiz)).toBe(texto);
  });
});

describe("rangeDoIntervalo", () => {
  it("é o inverso de intervaloDaRange, atravessando elementos", () => {
    const texto = textoVisivel(raiz);
    const inicio = texto.indexOf("os mora");
    const intervalo = { inicio, fim: inicio + 7 };
    const range = rangeDoIntervalo(raiz, intervalo);
    expect(range.toString()).toBe("os mora");
    expect(intervaloDaRange(raiz, range)).toEqual(intervalo);
  });

  it("na divisa entre nós, fica dentro do trecho", () => {
    const texto = textoVisivel(raiz);
    const inicio = texto.indexOf("morangos");
    const range = rangeDoIntervalo(raiz, { inicio, fim: inicio + 8 });
    expect(range.startContainer).toBe(raiz.querySelector("em")!.firstChild);
    expect(range.endContainer).toBe(raiz.querySelector("em")!.firstChild);
    expect(range.toString()).toBe("morangos");
  });

  it("continua valendo depois dos grifos aplicados", () => {
    const texto = textoVisivel(raiz);
    const inicio = texto.indexOf("pasta");
    envolverIntervalo(raiz, { inicio: inicio - 2, fim: inicio + 13 }, marca);
    const range = rangeDoIntervalo(raiz, { inicio, fim: inicio + 13 });
    expect(range.toString()).toBe("pasta precisa");
    expect(intervaloDaRange(raiz, range)).toEqual({ inicio, fim: inicio + 13 });
  });

  it("monta várias ranges numa passada e recusa intervalo fora do texto", () => {
    const texto = textoVisivel(raiz);
    const intervalos = [...texto.matchAll(/e/g)].map((m) => ({ inicio: m.index, fim: m.index + 1 }));
    const ranges = rangesDosIntervalos(raiz, intervalos);
    expect(ranges.map((r) => r.toString()).join("")).toBe("e".repeat(intervalos.length));
    ranges.forEach((r, k) => expect(intervaloDaRange(raiz, r)).toEqual(intervalos[k]));
    expect(() => rangeDoIntervalo(raiz, { inicio: 0, fim: texto.length + 1 })).toThrow(RangeError);
  });
});

describe("recortarNaRaiz", () => {
  it("guarda só o que cai dentro da raiz quando a seleção começa fora", () => {
    document.body.innerHTML = `<div id="papel"><article id="r"><p>Lave os morangos.</p></article></div>`;
    const papel = document.getElementById("papel")!;
    const r = document.getElementById("r")!;
    const range = document.createRange();
    // Como no arrasto que começa na margem: o início fica no papel, antes do texto.
    range.setStart(papel, 0);
    range.setEnd(r.querySelector("p")!.firstChild!, 4);
    const recortada = recortarNaRaiz(r, range)!;
    expect(intervaloDaRange(r, recortada)).toEqual({ inicio: 0, fim: 4 });
  });

  it("recorta o fim que passa da raiz", () => {
    document.body.innerHTML = `<div id="papel"><article id="r"><p>Lave os morangos.</p></article><p>fora</p></div>`;
    const r = document.getElementById("r")!;
    const range = document.createRange();
    range.setStart(r.querySelector("p")!.firstChild!, 8);
    range.setEnd(document.querySelector("#papel > p")!.firstChild!, 2);
    expect(intervaloDaRange(r, recortarNaRaiz(r, range)!)).toEqual({ inicio: 8, fim: 17 });
  });

  it("devolve null quando a seleção não toca a raiz", () => {
    document.body.innerHTML = `<article id="r"><p>Texto</p></article><aside><p>Painel</p></aside>`;
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("aside p")!);
    expect(recortarNaRaiz(document.getElementById("r")!, range)).toBeNull();
  });
});
