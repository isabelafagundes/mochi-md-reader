import { describe, expect, it } from "vitest";
import { adicionarGrifo, adicionarTag, anotacoesVazias, type Anotacoes, type Grifo } from "./anotacoes";
import {
  contarLidos,
  contarTags,
  corPredominante,
  descreverOrigem,
  estaNaPasta,
  filtrarPorTag,
  formatarData,
  lerCabecalho,
  ordenarParaContinuar,
  ordenarPorModificacao,
  pastaDaBiblioteca,
  resumirArquivo,
  resumirPasta,
} from "./biblioteca";
import type { Cor } from "./cores";

let seq = 0;
function grifo(cor: Cor, tags: string[] = []): Grifo {
  seq += 1;
  return {
    id: `g${seq}`,
    cor,
    ancora: { exato: "trecho", prefixo: "", sufixo: "", inicio: 0 },
    tags,
    nota: "",
    criadoEm: "2026-11-24T12:00:00.000Z",
  };
}

function anotacoes(grifos: Grifo[], tags: string[] = []): Anotacoes {
  let a = anotacoesVazias();
  for (const g of grifos) a = adicionarGrifo(a, g);
  for (const t of tags) a = adicionarTag(a, t);
  return a;
}

describe("lerCabecalho", () => {
  it("usa o title e as tags do frontmatter", () => {
    const fonte = "---\ntitle: Daifuku\ntags: [receita, Doce]\n---\n\n# Outro título\n";
    expect(lerCabecalho(fonte)).toEqual({ titulo: "Daifuku", tags: ["receita", "Doce"], secoes: ["Outro título"] });
  });

  it("aceita tags como texto separado por vírgula ou uma só", () => {
    expect(lerCabecalho("---\ntags: a, b\n---\n").tags).toEqual(["a", "b"]);
    expect(lerCabecalho("---\ntags: a\n---\n").tags).toEqual(["a"]);
  });

  it("sem title, pega o primeiro # e tira a marcação", () => {
    expect(lerCabecalho("Intro\n\n## Seção\n\n# Pão *de* [fermentação](x.md) natural #\n").titulo).toBe("Pão de fermentação natural");
  });

  it("ignora # dentro de bloco de código", () => {
    expect(lerCabecalho("```sh\n# comentário\n```\n\n# Título\n").titulo).toBe("Título");
  });

  it("frontmatter quebrado não derruba", () => {
    expect(lerCabecalho("---\ntags: [aberta\n---\n# Oi\n")).toEqual({ titulo: "Oi", tags: [], secoes: ["Oi"] });
  });

  it("sem título nenhum devolve null", () => {
    expect(lerCabecalho("só texto")).toEqual({ titulo: null, tags: [], secoes: [] });
  });

  it("guarda os títulos de seção de todos os níveis, fora de blocos de código", () => {
    const fonte = [
      "# Daifuku",
      "## Recheio",
      "```md",
      "## Dentro do código",
      "```",
      "~~~",
      "# também não",
      "~~~",
      "### No *micro-ondas* ###",
      "###### Seis",
      "####### Sete não é título",
      "#semespaço",
      "   ## Recuado",
    ].join("\n");
    expect(lerCabecalho(fonte).secoes).toEqual(["Daifuku", "Recheio", "No micro-ondas", "Seis", "Recuado"]);
  });
});

describe("resumirArquivo", () => {
  it("junta tags, conta grifos por cor e tags dos grifos", () => {
    const a = anotacoes([grifo("rosa", ["importante"]), grifo("rosa"), grifo("verde", ["importante", "duvida"])], ["cozinha", "receita"]);
    const r = resumirArquivo("/notas/receitas/daifuku.md", "---\ntags: [receita]\n---\n# Daifuku\n", a, 42);
    expect(r).toMatchObject({
      caminho: "/notas/receitas/daifuku.md",
      pasta: "/notas/receitas",
      titulo: "Daifuku",
      totalGrifos: 3,
      modificadoEm: 42,
    });
    expect(r.tags).toEqual([
      { nome: "receita", origem: "frontmatter" },
      { nome: "cozinha", origem: "app" },
    ]);
    expect(r.grifosPorCor).toEqual({ amarelo: 0, rosa: 2, verde: 1, azul: 0, lilas: 0 });
    expect(r.tagsDosGrifos).toEqual([
      { nome: "duvida", grifos: 1 },
      { nome: "importante", grifos: 2 },
    ]);
    expect(r.secoes).toEqual(["Daifuku"]);
  });

  it("guarda as notas dos grifos com o trecho grifado", () => {
    const comNota = { ...grifo("amarelo"), nota: "  testar com menos água \n", ancora: { exato: "150 ml de água", prefixo: "", sufixo: "", inicio: 0 } };
    const r = resumirArquivo("/n/d.md", "# D", anotacoes([comNota, { ...grifo("rosa"), nota: "   " }]));
    expect(r.notas).toEqual([{ nota: "testar com menos água", trecho: "150 ml de água" }]);
  });

  it("sem título nem anotações usa o nome do arquivo", () => {
    const r = resumirArquivo("/notas/dicas-de-anko.markdown", "texto", null);
    expect(r.titulo).toBe("dicas-de-anko");
    expect(r.totalGrifos).toBe(0);
    expect(r.tags).toEqual([]);
  });
});

describe("pastas e tags", () => {
  const daifuku = resumirArquivo("/n/receitas/daifuku.md", "---\ntags: [receita]\n---\n", anotacoes([grifo("rosa"), grifo("amarelo", ["doce"])]), 3);
  const anko = resumirArquivo("/n/receitas/doces/anko.md", "# Anko", anotacoes([grifo("rosa", ["doce"]), grifo("rosa", ["doce"])]), 1);
  const tauri = resumirArquivo("/n/estudos/tauri.md", "# Tauri", anotacoes([grifo("lilas")], ["estudo"]), 2);
  const todos = [daifuku, anko, tauri];

  it("estaNaPasta olha subpastas mas não nomes parecidos", () => {
    expect(estaNaPasta("/n/receitas", "/n/receitas/doces/anko.md")).toBe(true);
    expect(estaNaPasta("/n/receitas", "/n/receitas-velhas/a.md")).toBe(false);
    expect(estaNaPasta("/", "/a.md")).toBe(true);
  });

  it("resumirPasta soma arquivos, grifos e tags da pasta", () => {
    const p = resumirPasta("/n/receitas", todos);
    expect(p.totalArquivos).toBe(2);
    expect(p.totalGrifos).toBe(4);
    expect(p.grifosPorCor).toEqual({ amarelo: 1, rosa: 3, verde: 0, azul: 0, lilas: 0 });
    expect(p.tags).toEqual([
      { nome: "doce", arquivos: 2 },
      { nome: "receita", arquivos: 1 },
    ]);
    expect(corPredominante(p.grifosPorCor)).toBe("rosa");
  });

  it("contarTags conta arquivos, não ocorrências", () => {
    expect(contarTags(todos)).toEqual([
      { nome: "doce", arquivos: 2 },
      { nome: "estudo", arquivos: 1 },
      { nome: "receita", arquivos: 1 },
    ]);
  });

  it("filtrarPorTag marca de onde a tag veio", () => {
    const comDoce = filtrarPorTag(todos, "#Doce");
    expect(comDoce.map((r) => [r.arquivo.caminho, descreverOrigem(r)])).toEqual([
      ["/n/receitas/daifuku.md", "em 1 grifo"],
      ["/n/receitas/doces/anko.md", "em 2 grifos"],
    ]);
    expect(filtrarPorTag(todos, "receita").map(descreverOrigem)).toEqual(["no documento"]);
    expect(filtrarPorTag(todos, "nada")).toEqual([]);
  });

  it("descreve origem dupla", () => {
    expect(descreverOrigem({ noDocumento: true, emGrifos: 1 })).toBe("no documento e em 1 grifo");
  });

  it("ordena pelo mais modificado", () => {
    expect(ordenarPorModificacao(todos).map((a) => a.titulo)).toEqual(["daifuku", "Tauri", "Anko"]);
  });

  it("continuar lendo: abertos pela leitura mais recente, depois nunca abertos por modificação", () => {
    const leitura = {
      "/n/receitas/doces/anko.md": { posicao: 0.2, progresso: 0.2, ultimaLeitura: "2026-11-20T10:00:00.000Z" },
      "/n/estudos/tauri.md": { posicao: 0.5, progresso: 0.5, ultimaLeitura: "2026-11-24T10:00:00.000Z" },
    };
    const outro = resumirArquivo("/n/estudos/rust.md", "# Rust", null, 1);
    expect(ordenarParaContinuar([...todos, outro], leitura).map((a) => a.titulo)).toEqual(["Tauri", "Anko", "daifuku", "Rust"]);
    expect(ordenarParaContinuar(todos, {}).map((a) => a.titulo)).toEqual(["daifuku", "Tauri", "Anko"]);
  });

  it("contarLidos conta só os arquivos da pasta com 95% ou mais", () => {
    const quando = "2026-11-24T10:00:00.000Z";
    const leitura = {
      "/n/receitas/daifuku.md": { posicao: 0, progresso: 1, ultimaLeitura: quando },
      "/n/receitas/doces/anko.md": { posicao: 0.5, progresso: 0.5, ultimaLeitura: quando },
      "/n/estudos/tauri.md": { posicao: 1, progresso: 0.97, ultimaLeitura: quando },
    };
    expect(contarLidos("/n/receitas", todos, leitura)).toBe(1);
    expect(contarLidos("/n", todos, leitura)).toBe(2);
    expect(contarLidos("/n/estudos", todos, {})).toBe(0);
  });

  it("pastaDaBiblioteca escolhe a pasta mais funda que contém o arquivo", () => {
    expect(pastaDaBiblioteca("/n/receitas/doces/anko.md", ["/n", "/n/receitas", "/n/estudos"])).toBe("/n/receitas");
    expect(pastaDaBiblioteca("/outro/a.md", ["/n"])).toBeNull();
  });

  it("sem grifos, a cor predominante é amarelo", () => {
    expect(corPredominante({ amarelo: 0, rosa: 0, verde: 0, azul: 0, lilas: 0 })).toBe("amarelo");
  });
});

describe("formatarData", () => {
  const agora = new Date(2026, 10, 24, 15, 0);
  it("diz hoje, ontem, dia e mês, e o ano quando é outro", () => {
    expect(formatarData(new Date(2026, 10, 24, 1, 0).getTime(), agora)).toBe("hoje");
    expect(formatarData(new Date(2026, 10, 23, 23, 0).getTime(), agora)).toBe("ontem");
    expect(formatarData(new Date(2026, 10, 17).getTime(), agora)).toBe("17 nov");
    expect(formatarData(new Date(2025, 9, 2).getTime(), agora)).toBe("2 out 2025");
  });
});
