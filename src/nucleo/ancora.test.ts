import { describe, expect, it } from "vitest";
import { criarAncora, resolverAncora } from "./ancora";

const receita =
  "Lave os morangos e seque muito bem, porque qualquer umidade faz a massa escorregar. " +
  "A pasta de feijão precisa estar firme. Se estiver mole, leve à geladeira.";

function intervaloDe(texto: string, trecho: string, aPartir = 0) {
  const inicio = texto.indexOf(trecho, aPartir);
  return { inicio, fim: inicio + trecho.length };
}

describe("criarAncora", () => {
  it("guarda o trecho, o contexto e a posição", () => {
    const { inicio, fim } = intervaloDe(receita, "qualquer umidade");
    const ancora = criarAncora(receita, inicio, fim);
    expect(ancora.exato).toBe("qualquer umidade");
    expect(ancora.prefixo.endsWith("muito bem, porque ")).toBe(true);
    expect(ancora.sufixo.startsWith(" faz a massa")).toBe(true);
    expect(ancora.inicio).toBe(inicio);
  });

  it("corta o contexto no começo e no fim do texto", () => {
    const ancora = criarAncora("curto", 0, 5);
    expect(ancora.prefixo).toBe("");
    expect(ancora.sufixo).toBe("");
  });

  it("recusa intervalo vazio ou fora do texto", () => {
    expect(() => criarAncora(receita, 10, 10)).toThrow(RangeError);
    expect(() => criarAncora(receita, -1, 4)).toThrow(RangeError);
    expect(() => criarAncora("abc", 0, 9)).toThrow(RangeError);
  });
});

describe("resolverAncora", () => {
  it("acha o trecho no mesmo texto", () => {
    const alvo = intervaloDe(receita, "precisa estar firme");
    const ancora = criarAncora(receita, alvo.inicio, alvo.fim);
    expect(resolverAncora(receita, ancora)).toEqual(alvo);
  });

  it("acompanha o trecho quando entra texto antes dele", () => {
    const alvo = intervaloDe(receita, "precisa estar firme");
    const ancora = criarAncora(receita, alvo.inicio, alvo.fim);
    const editado = "Rende 8 unidades.\n\n" + receita;
    expect(resolverAncora(editado, ancora)).toEqual(intervaloDe(editado, "precisa estar firme"));
  });

  it("usa o contexto para escolher entre trechos repetidos", () => {
    const texto = "Misture bem. Depois descanse. Misture bem antes de servir.";
    const segunda = intervaloDe(texto, "Misture bem", 1);
    const ancora = criarAncora(texto, segunda.inicio, segunda.fim);
    // O texto ganha uma terceira ocorrência no começo, então a posição antiga não serve mais.
    const editado = "Misture bem os secos. " + texto;
    const esperado = intervaloDe(editado, "Misture bem antes");
    expect(resolverAncora(editado, ancora)).toEqual({ inicio: esperado.inicio, fim: esperado.inicio + 11 });
  });

  it("desempata pela posição original quando o contexto é igual", () => {
    const texto = "la la la la";
    const ancora = { exato: "la", prefixo: "", sufixo: "", inicio: 6 };
    expect(resolverAncora(texto, ancora)).toEqual({ inicio: 6, fim: 8 });
  });

  it("devolve null quando o trecho sumiu (grifo órfão)", () => {
    const alvo = intervaloDe(receita, "precisa estar firme");
    const ancora = criarAncora(receita, alvo.inicio, alvo.fim);
    const editado = receita.replace("precisa estar firme", "deve estar consistente");
    expect(resolverAncora(editado, ancora)).toBeNull();
  });

  it("devolve null para âncora vazia", () => {
    expect(resolverAncora(receita, { exato: "", prefixo: "", sufixo: "", inicio: 0 })).toBeNull();
  });
});
