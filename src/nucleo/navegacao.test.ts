import { describe, expect, it } from "vitest";
import { adicionarGrifo, adicionarTag, anotacoesVazias, type Anotacoes } from "./anotacoes";
import { resumirArquivo, type ResumoArquivo } from "./biblioteca";
import type { EntradaLeitura } from "./config";
import {
  acharNo,
  ancestrais,
  arquivosAbaixo,
  arquivosAvulsos,
  arquivosDiretos,
  continuarLendo,
  estadoDeLeitura,
  filtrarArquivos,
  localDoArquivo,
  montarArvore,
  nivelAcima,
  ordenarArquivos,
  relativo,
  subpastaDoArquivo,
  tagsPorUso,
  filtrarTags,
  trilha,
  type NoDePasta,
} from "./navegacao";

function anotacoes(grifos: number, tags: string[] = [], tagsDoGrifo: string[] = []): Anotacoes {
  let a = anotacoesVazias();
  for (let i = 0; i < grifos; i++) {
    a = adicionarGrifo(a, {
      id: `g${i}`,
      cor: "amarelo",
      ancora: { exato: "x", prefixo: "", sufixo: "", inicio: 0 },
      tags: tagsDoGrifo,
      nota: "",
      criadoEm: "2026-11-24T12:00:00.000Z",
    });
  }
  for (const t of tags) a = adicionarTag(a, t);
  return a;
}

function arquivo(caminho: string, titulo: string, opcoes: { grifos?: number; tags?: string[]; modificado?: number } = {}): ResumoArquivo {
  return resumirArquivo(caminho, `# ${titulo}\n`, anotacoes(opcoes.grifos ?? 0, opcoes.tags ?? []), opcoes.modificado ?? 0);
}

function lida(progresso: number, data: string): EntradaLeitura {
  return { posicao: progresso, progresso, ultimaLeitura: data };
}

const MB = "/w/mercurio-megabrain";
const NOTAS = "/w/notas";
const pastas = [MB, NOTAS];

const leiame = arquivo(`${MB}/leia-me.md`, "Leia-me", { grifos: 1, tags: ["projeto"], modificado: 5 });
const visao = arquivo(`${MB}/docs/visao.md`, "Visão geral", { tags: ["projeto", "docs"], modificado: 9 });
const auth = arquivo(`${MB}/docs/api/auth.md`, "Autenticação", { grifos: 3, tags: ["api"], modificado: 1 });
const pedidos = arquivo(`${MB}/docs/api/pedidos.md`, "Pedidos", { tags: ["api", "docs"], modificado: 7 });
const adr10 = arquivo(`${MB}/docs/adr/10-filas.md`, "ADR 10", { modificado: 2 });
const adr2 = arquivo(`${MB}/docs/adr/2-monorepo.md`, "ADR 2", { modificado: 3 });
const ideia = arquivo(`${NOTAS}/ideia.md`, "ideia", { modificado: 4 });
const todos = [leiame, visao, auth, pedidos, adr10, adr2, ideia];

const leitura = {
  [auth.caminho]: lida(1, "2026-11-20T10:00:00.000Z"),
  [pedidos.caminho]: lida(0.4, "2026-11-23T10:00:00.000Z"),
  [visao.caminho]: lida(0, "2026-11-01T10:00:00.000Z"),
};

/** A árvore só com nome e contagem, pra comparar fácil. */
function esqueleto(nos: NoDePasta[]): unknown[] {
  return nos.map((n) => [n.nome, n.totalArquivos, n.totalGrifos, esqueleto(n.filhos)]);
}

describe("montarArvore", () => {
  it("monta uma raiz por pasta da biblioteca, com contagem recursiva de arquivos e grifos", () => {
    expect(esqueleto(montarArvore(pastas, todos))).toEqual([
      ["mercurio-megabrain", 6, 4, [["docs", 5, 3, [["adr", 2, 0, []], ["api", 2, 3, []]]]]],
      ["notas", 1, 0, []],
    ]);
  });

  it("guarda o caminho de cada nó e deixa de fora diretórios sem .md", () => {
    const [mb] = montarArvore([MB], todos);
    expect(mb.caminho).toBe(MB);
    expect(mb.filhos[0].caminho).toBe(`${MB}/docs`);
    expect(mb.filhos[0].filhos.map((f) => f.caminho)).toEqual([`${MB}/docs/adr`, `${MB}/docs/api`]);
  });

  it("pasta da biblioteca vazia aparece sem filhos", () => {
    expect(esqueleto(montarArvore(["/w/vazia"], todos))).toEqual([["vazia", 0, 0, []]]);
  });

  it("cria os níveis intermediários mesmo quando só o mais fundo tem arquivo", () => {
    const fundo = arquivo("/w/a/b/c/d.md", "D");
    expect(esqueleto(montarArvore(["/w/a"], [fundo]))).toEqual([["a", 1, 0, [["b", 1, 0, [["c", 1, 0, []]]]]]]);
  });

  it("ordena as subpastas pelo nome, com números em ordem natural", () => {
    const nos = montarArvore(["/w"], [arquivo("/w/s10/a.md", "a"), arquivo("/w/S2/a.md", "a"), arquivo("/w/b/a.md", "a")]);
    expect(nos[0].filhos.map((f) => f.nome)).toEqual(["b", "S2", "s10"]);
  });

  it("acharNo encontra raízes e subpastas e devolve null pro que não existe", () => {
    const arvore = montarArvore(pastas, todos);
    expect(acharNo(arvore, `${MB}/docs/api`)?.totalArquivos).toBe(2);
    expect(acharNo(arvore, NOTAS)?.nome).toBe("notas");
    expect(acharNo(arvore, `${MB}/nada`)).toBeNull();
  });
});

describe("arquivos de um diretório", () => {
  it("diretos só pega o nível, abaixo pega todos os de baixo", () => {
    expect(arquivosDiretos(todos, `${MB}/docs`)).toEqual([visao]);
    expect(arquivosAbaixo(todos, `${MB}/docs`)).toEqual([visao, auth, pedidos, adr10, adr2]);
    expect(arquivosAbaixo(todos, "/w/mercurio")).toEqual([]);
  });
});

describe("caminhos relativos", () => {
  it("relativo tira a base e devolve vazio pra ela mesma ou fora dela", () => {
    expect(relativo(MB, `${MB}/docs/api`)).toBe("docs/api");
    expect(relativo(MB, MB)).toBe("");
    expect(relativo(MB, NOTAS)).toBe("");
    expect(relativo("/", "/a/b")).toBe("a/b");
  });

  it("localDoArquivo começa pela pasta da biblioteca", () => {
    expect(localDoArquivo(auth.caminho, pastas)).toBe("mercurio-megabrain / docs / api");
    expect(localDoArquivo(leiame.caminho, pastas)).toBe("mercurio-megabrain");
    expect(localDoArquivo("/outro/lugar/a.md", pastas)).toBe("lugar");
  });

  it("subpastaDoArquivo é relativo à pasta mostrada", () => {
    expect(subpastaDoArquivo(auth, `${MB}/docs`)).toBe("api");
    expect(subpastaDoArquivo(auth, MB)).toBe("docs / api");
    expect(subpastaDoArquivo(visao, `${MB}/docs`)).toBe("");
  });
});

describe("trilha", () => {
  it("vai da biblioteca até o lugar", () => {
    expect(trilha(`${MB}/docs/api`, pastas)).toEqual([
      { nome: "Biblioteca", caminho: null },
      { nome: "mercurio-megabrain", caminho: MB },
      { nome: "docs", caminho: `${MB}/docs` },
      { nome: "api", caminho: `${MB}/docs/api` },
    ]);
  });

  it("na raiz, ou fora da biblioteca, é só a biblioteca", () => {
    expect(trilha(null, pastas)).toEqual([{ nome: "Biblioteca", caminho: null }]);
    expect(trilha("/fora", pastas)).toEqual([{ nome: "Biblioteca", caminho: null }]);
  });

  it("não confunde pasta com nome parecido", () => {
    expect(trilha("/w/notas-velhas", pastas)).toHaveLength(1);
  });

  it("com pastas aninhadas na biblioteca, começa pela mais funda", () => {
    expect(trilha("/w/notas/sub/x", ["/w", "/w/notas"]).map((p) => p.nome)).toEqual(["Biblioteca", "notas", "sub", "x"]);
    expect(trilha("/w/notas", ["/w", "/w/notas"]).map((p) => p.nome)).toEqual(["Biblioteca", "notas"]);
  });

  it("nivelAcima sobe um passo e para na raiz", () => {
    expect(nivelAcima(`${MB}/docs/api`, pastas)).toBe(`${MB}/docs`);
    expect(nivelAcima(MB, pastas)).toBeNull();
    expect(nivelAcima(null, pastas)).toBeNull();
  });

  it("ancestrais lista as pastas a abrir na árvore, com o lugar", () => {
    expect(ancestrais(`${MB}/docs/api`, pastas)).toEqual([MB, `${MB}/docs`, `${MB}/docs/api`]);
    expect(ancestrais(null, pastas)).toEqual([]);
  });
});

describe("filtros", () => {
  it("estadoDeLeitura separa nunca aberto, começado e lido", () => {
    expect(estadoDeLeitura(undefined)).toBe("nao-lido");
    expect(estadoDeLeitura(lida(0, "2026-11-01T00:00:00Z"))).toBe("nao-lido");
    expect(estadoDeLeitura(lida(0.3, "2026-11-01T00:00:00Z"))).toBe("em-andamento");
    expect(estadoDeLeitura(lida(0.95, "2026-11-01T00:00:00Z"))).toBe("lido");
  });

  it("filtra por grifos e por estado de leitura, juntos", () => {
    const docs = arquivosAbaixo(todos, `${MB}/docs`);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "todos" }, leitura)).toEqual(docs);
    expect(filtrarArquivos(docs, { comGrifos: true, leitura: "todos" }, leitura)).toEqual([auth]);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "lido" }, leitura)).toEqual([auth]);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "em-andamento" }, leitura)).toEqual([pedidos]);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "nao-lido" }, leitura)).toEqual([visao, adr10, adr2]);
    expect(filtrarArquivos(docs, { comGrifos: true, leitura: "em-andamento" }, leitura)).toEqual([]);
  });

  it("filtra pela cor do grifo", () => {
    const docs = arquivosAbaixo(todos, `${MB}/docs`);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "todos", cor: "amarelo" }, leitura)).toEqual([auth]);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "todos", cor: "rosa" }, leitura)).toEqual([]);
    expect(filtrarArquivos(docs, { comGrifos: false, leitura: "todos", cor: null }, leitura)).toEqual(docs);
  });
});

describe("ordenarArquivos", () => {
  const docs = arquivosAbaixo(todos, `${MB}/docs`);

  it("por nome, com números em ordem natural e sem diferenciar maiúsculas", () => {
    expect(ordenarArquivos(docs, "nome", leitura).map((a) => a.titulo)).toEqual(["ADR 2", "ADR 10", "Autenticação", "Pedidos", "Visão geral"]);
  });

  it("por modificação, o mais recente primeiro", () => {
    expect(ordenarArquivos(docs, "modificacao", leitura).map((a) => a.titulo)).toEqual(["Visão geral", "Pedidos", "ADR 2", "ADR 10", "Autenticação"]);
  });

  it("por última leitura, os nunca abertos no fim por nome", () => {
    expect(ordenarArquivos(docs, "leitura", leitura).map((a) => a.titulo)).toEqual(["Pedidos", "Autenticação", "Visão geral", "ADR 2", "ADR 10"]);
  });

  it("não mexe na lista original", () => {
    const antes = [...docs];
    ordenarArquivos(docs, "nome", leitura);
    expect(docs).toEqual(antes);
  });
});

describe("continuarLendo", () => {
  it("só os já abertos, do mais recente pro mais antigo, até o limite", () => {
    expect(continuarLendo(todos, leitura).map((a) => a.titulo)).toEqual(["Pedidos", "Autenticação", "Visão geral"]);
    expect(continuarLendo(todos, leitura, 2)).toHaveLength(2);
    expect(continuarLendo(todos, {})).toEqual([]);
  });
});

describe("tags da pasta", () => {
  it("tagsPorUso conta documento e grifos e ordena pela contagem", () => {
    const comGrifo = resumirArquivo(`${MB}/g.md`, "# g", anotacoes(1, [], ["api"]));
    expect(tagsPorUso([...arquivosAbaixo(todos, MB), comGrifo])).toEqual([
      { nome: "api", arquivos: 3 },
      { nome: "docs", arquivos: 2 },
      { nome: "projeto", arquivos: 2 },
    ]);
  });

  it("filtrarTags acha pelo pedaço do nome, com a normalização das tags", () => {
    const tags = [
      { nome: "reforma-tributaria", arquivos: 5 },
      { nome: "comanda", arquivos: 4 },
      { nome: "controle-express", arquivos: 1 },
    ];
    expect(filtrarTags(tags, "").map((t) => t.nome)).toEqual(["reforma-tributaria", "comanda", "controle-express"]);
    expect(filtrarTags(tags, "co").map((t) => t.nome)).toEqual(["comanda", "controle-express"]);
    expect(filtrarTags(tags, "#Reforma Trib").map((t) => t.nome)).toEqual(["reforma-tributaria"]);
    expect(filtrarTags(tags, "xml")).toEqual([]);
  });
});

describe("arquivosAvulsos", () => {
  const lido = (ultimaLeitura: string): EntradaLeitura => ({ posicao: 0, progresso: 0, ultimaLeitura });
  it("lista só os de fora das pastas, do mais recente pro mais antigo", () => {
    const leitura = {
      "/notas/a.md": lido("2026-01-03T00:00:00Z"),
      "/tmp/b.md": lido("2026-01-01T00:00:00Z"),
      "/home/c.md": lido("2026-01-02T00:00:00Z"),
      "/notas-velhas/d.md": lido("2026-01-04T00:00:00Z"),
    };
    expect(arquivosAvulsos(leitura, ["/notas"]).map((a) => a.caminho)).toEqual(["/notas-velhas/d.md", "/home/c.md", "/tmp/b.md"]);
    expect(arquivosAvulsos(leitura, ["/notas"], 1)).toHaveLength(1);
    expect(arquivosAvulsos(leitura, ["/"])).toEqual([]);
  });
});

describe("apelidos", () => {
  it("a raiz aparece com o apelido na árvore, na trilha e no local do arquivo", () => {
    const apelidos = { "/notas": "Trabalho" };
    expect(montarArvore(["/notas"], [], apelidos)[0].nome).toBe("Trabalho");
    expect(trilha("/notas/sub", ["/notas"], apelidos).map((p) => p.nome)).toEqual(["Biblioteca", "Trabalho", "sub"]);
    expect(localDoArquivo("/notas/sub/a.md", ["/notas"], apelidos)).toBe("Trabalho / sub");
    expect(localDoArquivo("/notas/a.md", ["/notas"])).toBe("notas");
  });
});

describe("no Windows", () => {
  const raiz = "C:/dev";
  const a = arquivo("C:/dev/a.md", "A");
  const b = arquivo("C:/dev/docs/api/b.md", "B");
  const fora = arquivo("C:/devtools/c.md", "C");

  it("monta a árvore e a trilha a partir de C:/dev", () => {
    const [no] = montarArvore([raiz], [a, b, fora]);
    expect(no.totalArquivos).toBe(2);
    expect(no.filhos.map((f) => f.caminho)).toEqual(["C:/dev/docs"]);
    expect(no.filhos[0].filhos.map((f) => f.caminho)).toEqual(["C:/dev/docs/api"]);
    expect(trilha("C:/dev/docs/api", [raiz]).map((p) => p.caminho)).toEqual([null, "C:/dev", "C:/dev/docs", "C:/dev/docs/api"]);
    expect(localDoArquivo(b.caminho, [raiz])).toBe("dev / docs / api");
  });

  it("aceita a unidade inteira como pasta da biblioteca", () => {
    const [no] = montarArvore(["C:/"], [a, fora]);
    expect(no.totalArquivos).toBe(2);
    expect(no.filhos.map((f) => f.caminho)).toEqual(["C:/dev", "C:/devtools"]);
    expect(relativo("C:/", "C:/dev/docs")).toBe("dev/docs");
  });
});
