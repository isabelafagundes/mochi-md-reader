import { describe, expect, it } from "vitest";
import { adicionarGrifo, adicionarTag, anotacoesVazias, type Grifo } from "./anotacoes";
import { resumirArquivo } from "./biblioteca";
import { buscarNaBiblioteca, buscarNoTexto, normalizarParaBusca, partesDestacadas, recortarEmVolta } from "./busca";

describe("normalizarParaBusca", () => {
  it("tira acento e maiúscula", () => {
    expect(normalizarParaBusca("Feijão AÇÚCAR Über")).toBe("feijao acucar uber");
  });

  it("mantém o comprimento, caractere por caractere", () => {
    const textos = ["Pão de fermentação", "İstanbul", "é decomposto", "emoji 🍡 no meio", "ß ﬁ Ǆ"];
    for (const t of textos) expect(normalizarParaBusca(t)).toHaveLength(t.length);
  });
});

describe("buscarNoTexto", () => {
  const texto = "Lave os morangos. A massa de feijão: massa firme. MASSA!";

  it("acha todas as ocorrências ignorando maiúsculas", () => {
    const achados = buscarNoTexto(texto, "massa");
    expect(achados).toHaveLength(3);
    expect(achados.map((i) => texto.slice(i.inicio, i.fim))).toEqual(["massa", "massa", "MASSA"]);
  });

  it("ignora acentos dos dois lados", () => {
    expect(buscarNoTexto(texto, "feijao").map((i) => texto.slice(i.inicio, i.fim))).toEqual(["feijão"]);
    expect(buscarNoTexto("o feijao cru", "FEIJÃO")).toEqual([{ inicio: 2, fim: 8 }]);
  });

  it("não sobrepõe ocorrências", () => {
    expect(buscarNoTexto("aaaa", "aa")).toEqual([
      { inicio: 0, fim: 2 },
      { inicio: 2, fim: 4 },
    ]);
  });

  it("consulta vazia ou só espaço não acha nada", () => {
    expect(buscarNoTexto(texto, "")).toEqual([]);
    expect(buscarNoTexto(texto, "   ")).toEqual([]);
    expect(buscarNoTexto(texto, "sem isso")).toEqual([]);
  });
});

describe("partesDestacadas e recortarEmVolta", () => {
  it("separa o texto nos pedaços que batem", () => {
    expect(partesDestacadas("Massa de mochi", "massa")).toEqual([
      { texto: "Massa", destaque: true },
      { texto: " de mochi", destaque: false },
    ]);
    expect(partesDestacadas("nada", "x")).toEqual([{ texto: "nada", destaque: false }]);
  });

  it("recorta notas longas em volta do termo", () => {
    const longa = "Primeira tentativa ficou mole demais, a massa grudou na mão inteira. Da próxima vez testar com menos água e mais amido na bancada, sem pressa.";
    const recorte = recortarEmVolta(longa, "menos agua");
    expect(recorte.startsWith("…")).toBe(true);
    expect(recorte).toContain("menos água");
    expect(recortarEmVolta("curta\n  e   limpa", "x")).toBe("curta e limpa");
  });
});

describe("buscarNaBiblioteca", () => {
  let seq = 0;
  const grifo = (nota: string, exato: string, tags: string[] = []): Grifo => ({
    id: `g${++seq}`,
    cor: "amarelo",
    ancora: { exato, prefixo: "", sufixo: "", inicio: 0 },
    tags,
    nota,
    criadoEm: "2026-11-24T12:00:00.000Z",
  });

  let a = anotacoesVazias();
  a = adicionarGrifo(a, grifo("testar com menos água", "150 ml de água"));
  a = adicionarGrifo(a, grifo("", "Coma no mesmo dia", ["doce"]));
  const daifuku = resumirArquivo(
    "/n/receitas/daifuku-de-morango.md",
    "---\ntitle: Daifuku de morango\ntags: [receita]\n---\n# Daifuku de morango\n## Recheio\n## Massa de mochi\n",
    a,
  );
  const anko = resumirArquivo("/n/receitas/dicas-de-anko.md", "# Dicas de anko\n## Recheio mais firme\n", adicionarTag(anotacoesVazias(), "doce"));
  const semTitulo = resumirArquivo("/n/estudos/recheio-de-feijao.md", "texto sem título", null);
  const tauri = resumirArquivo("/n/estudos/tauri.md", "# Anotações sobre Tauri\n## Permissões\n", null);
  const todos = [daifuku, anko, semTitulo, tauri];

  const resumo = (consulta: string) =>
    buscarNaBiblioteca(todos, consulta).map((r) => [r.arquivo.caminho.split("/").pop(), r.motivos.map((m) => `${m.tipo}:${m.texto}`)]);

  it("acha por seção, com o título antes", () => {
    expect(resumo("recheio")).toEqual([
      ["recheio-de-feijao.md", ["titulo:recheio-de-feijao"]],
      ["daifuku-de-morango.md", ["secao:Recheio"]],
      ["dicas-de-anko.md", ["secao:Recheio mais firme"]],
    ]);
  });

  it("acha por tag do documento e dos grifos", () => {
    expect(resumo("doce")).toEqual([
      ["daifuku-de-morango.md", ["tag:doce"]],
      ["dicas-de-anko.md", ["tag:doce"]],
    ]);
  });

  it("acha por nota, ignorando acento, e leva o trecho junto", () => {
    const [r] = buscarNaBiblioteca(todos, "MENOS AGUA");
    expect(r.arquivo).toBe(daifuku);
    expect(r.motivos).toEqual([{ tipo: "nota", texto: "testar com menos água", trecho: "150 ml de água" }]);
  });

  it("não repete o título como seção nem o nome quando o título já bateu", () => {
    expect(resumo("daifuku")).toEqual([["daifuku-de-morango.md", ["titulo:Daifuku de morango"]]]);
  });

  it("acha pelo nome do arquivo quando o título não bate", () => {
    expect(resumo("tauri.md")).toEqual([["tauri.md", ["nome:tauri.md"]]]);
  });

  it("consulta vazia não traz nada", () => {
    expect(buscarNaBiblioteca(todos, "  ")).toEqual([]);
    expect(buscarNaBiblioteca(todos, "kyoto")).toEqual([]);
  });
});
