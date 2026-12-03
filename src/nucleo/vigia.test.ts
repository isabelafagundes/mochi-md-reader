import { describe, expect, it } from "vitest";
import { mudouOConteudo } from "./vigia";

describe("mudouOConteudo", () => {
  it("ignora abrir e fechar o arquivo só pra ler", () => {
    expect(mudouOConteudo({ access: { kind: "open", mode: "any" } })).toBe(false);
    expect(mudouOConteudo({ access: { kind: "close", mode: "read" } })).toBe(false);
    expect(mudouOConteudo({ access: { kind: "any" } })).toBe(false);
  });

  it("conta escrita, criação, remoção e fechar depois de escrever", () => {
    expect(mudouOConteudo({ modify: { kind: "data", mode: "content" } })).toBe(true);
    expect(mudouOConteudo({ create: { kind: "file" } })).toBe(true);
    expect(mudouOConteudo({ remove: { kind: "file" } })).toBe(true);
    expect(mudouOConteudo({ access: { kind: "close", mode: "write" } })).toBe(true);
  });

  it("na dúvida, recarrega", () => {
    expect(mudouOConteudo("any")).toBe(true);
    expect(mudouOConteudo("other")).toBe(true);
  });
});
