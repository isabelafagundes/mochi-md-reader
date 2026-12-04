import { describe, expect, it } from "vitest";
import {
  adicionarGrifo,
  adicionarTag,
  anotacoesVazias,
  atualizarGrifo,
  caminhoDasAnotacoes,
  lerAnotacoes,
  removerGrifo,
  removerTag,
  serializarAnotacoes,
  VersaoMaisNova,
  type Grifo,
} from "./anotacoes";

const grifo: Grifo = {
  id: "g1",
  cor: "rosa",
  ancora: { exato: "precisa estar firme", prefixo: "A pasta de feijão ", sufixo: ". Se estiver", inicio: 120 },
  tags: ["importante"],
  nota: "",
  criadoEm: "2026-11-24T12:00:00.000Z",
};

describe("caminhoDasAnotacoes", () => {
  it("põe o JSON numa pasta .mochi ao lado do .md", () => {
    expect(caminhoDasAnotacoes("/home/i/notas/receitas/daifuku.md")).toBe("/home/i/notas/receitas/.mochi/daifuku.md.json");
    expect(caminhoDasAnotacoes("/daifuku.md")).toBe("/.mochi/daifuku.md.json");
  });

  it("funciona com caminho do Windows", () => {
    expect(caminhoDasAnotacoes("C:/OneDrive/analises/pricing.md")).toBe("C:/OneDrive/analises/.mochi/pricing.md.json");
    expect(caminhoDasAnotacoes("C:/pricing.md")).toBe("C:/.mochi/pricing.md.json");
  });
});

describe("ler e serializar", () => {
  it("o que sai de serializar volta igual em ler", () => {
    const a = adicionarTag(adicionarGrifo(anotacoesVazias(), grifo), "cozinha");
    expect(lerAnotacoes(serializarAnotacoes(a))).toEqual(a);
  });

  it("descarta só os grifos malformados", () => {
    const json = JSON.stringify({
      version: 1,
      tags: ["Doce", "doce", 3],
      grifos: [grifo, { id: "ruim", cor: "laranja", ancora: grifo.ancora }, { id: "sem-ancora", cor: "rosa" }],
    });
    const a = lerAnotacoes(json);
    expect(a.grifos.map((g) => g.id)).toEqual(["g1"]);
    expect(a.tags).toEqual(["doce"]);
  });

  it("preenche campos opcionais que faltam", () => {
    const json = JSON.stringify({ version: 1, grifos: [{ id: "g2", cor: "verde", ancora: grifo.ancora }] });
    const [g] = lerAnotacoes(json).grifos;
    expect(g.tags).toEqual([]);
    expect(g.nota).toBe("");
    expect(typeof g.criadoEm).toBe("string");
  });

  it("recusa arquivo de uma versão mais nova", () => {
    expect(() => lerAnotacoes(JSON.stringify({ version: 2, grifos: [] }))).toThrow(VersaoMaisNova);
  });

  it("recusa JSON que não é objeto", () => {
    expect(() => lerAnotacoes("[]")).toThrow(SyntaxError);
    expect(() => lerAnotacoes("{quebrado")).toThrow(SyntaxError);
  });
});

describe("operações", () => {
  it("atualiza e remove grifo pelo id sem mexer no original", () => {
    const a = adicionarGrifo(anotacoesVazias(), grifo);
    const b = atualizarGrifo(a, "g1", { cor: "amarelo", nota: "testar com menos água" });
    expect(b.grifos[0]).toMatchObject({ cor: "amarelo", nota: "testar com menos água" });
    expect(a.grifos[0].cor).toBe("rosa");
    expect(removerGrifo(b, "g1").grifos).toEqual([]);
  });

  it("adiciona tag normalizada e sem repetir", () => {
    let a = adicionarTag(anotacoesVazias(), "#Cozinha");
    a = adicionarTag(a, "cozinha");
    expect(a.tags).toEqual(["cozinha"]);
    expect(removerTag(a, "cozinha").tags).toEqual([]);
  });
});
