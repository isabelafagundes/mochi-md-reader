import { describe, expect, it } from "vitest";
import { aumentarTamanho, mudarTema, preferenciasPadrao } from "./preferencias";
import {
  adicionarPasta,
  alterarPreferencias,
  caminhoDaConfig,
  ConfigMaisNova,
  configPadrao,
  definirApelidoDaPasta,
  definirCorDaPasta,
  estaLido,
  lerConfig,
  MAXIMO_APELIDO,
  MAXIMO_LEITURAS,
  registrarLeitura,
  removerPasta,
  serializarConfig,
  type Config,
} from "./config";

describe("caminhoDaConfig", () => {
  it("junta a pasta e o nome do arquivo sem barra dupla", () => {
    expect(caminhoDaConfig("/home/i/.config/mochi")).toBe("/home/i/.config/mochi/config.json");
    expect(caminhoDaConfig("/home/i/.config/mochi/")).toBe("/home/i/.config/mochi/config.json");
  });
});

describe("lerConfig", () => {
  it("o que sai de serializar volta igual", () => {
    const c = adicionarPasta(adicionarPasta(configPadrao(), "/notas/receitas"), "/notas/estudos");
    expect(lerConfig(serializarConfig(c))).toEqual(c);
  });

  it("campos inválidos viram o padrão", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: "nao-e-lista" }))).toEqual(configPadrao());
    expect(lerConfig("{}")).toEqual(configPadrao());
  });

  it("descarta pastas que não são caminho absoluto e tira repetidas", () => {
    const c = lerConfig(JSON.stringify({ version: 1, pastas: ["/a", "/a/", 3, "relativa", "", "/b"] }));
    expect(c.pastas).toEqual(["/a", "/b"]);
  });

  it("recusa configuração de uma versão mais nova", () => {
    expect(() => lerConfig(JSON.stringify({ version: 2, pastas: [] }))).toThrow(ConfigMaisNova);
  });

  it("recusa JSON que não é objeto", () => {
    expect(() => lerConfig("[]")).toThrow(SyntaxError);
    expect(() => lerConfig("{quebrado")).toThrow(SyntaxError);
  });
});

describe("pastas", () => {
  it("adiciona sem repetir e sem barra no fim", () => {
    let c = adicionarPasta(configPadrao(), "/notas/receitas/");
    c = adicionarPasta(c, "/notas/receitas");
    expect(c.pastas).toEqual(["/notas/receitas"]);
  });

  it("aceita pastas do Windows e guarda com /", () => {
    let c = adicionarPasta(configPadrao(), "C:\\dev\\");
    c = adicionarPasta(c, "C:/dev");
    c = adicionarPasta(c, "D:\\");
    expect(c.pastas).toEqual(["C:/dev", "D:/"]);
    expect(adicionarPasta(c, "notas")).toBe(c);
  });

  it("lê a config antiga do Windows, gravada com \\", () => {
    const c = lerConfig(JSON.stringify({ pastas: ["C:\\dev"], leitura: { "C:\\dev\\a.md": { posicao: 0.5, progresso: 0.5, ultimaLeitura: "2026-12-01T10:00:00Z" } } }));
    expect(c.pastas).toEqual(["C:/dev"]);
    expect(Object.keys(c.leitura)).toEqual(["C:/dev/a.md"]);
  });

  it("devolve o mesmo objeto quando nada muda", () => {
    const c = adicionarPasta(configPadrao(), "/a");
    expect(adicionarPasta(c, "/a")).toBe(c);
    expect(removerPasta(c, "/b")).toBe(c);
  });

  it("remove sem mexer no original", () => {
    const c = adicionarPasta(adicionarPasta(configPadrao(), "/a"), "/b");
    expect(removerPasta(c, "/a").pastas).toEqual(["/b"]);
    expect(c.pastas).toEqual(["/a", "/b"]);
  });
});

describe("leitura na config", () => {
  const ontem = new Date("2026-11-23T10:00:00.000Z");
  const hoje = new Date("2026-11-24T10:00:00.000Z");

  it("config antiga sem leitura vira um mapa vazio", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: ["/a"] })).leitura).toEqual({});
    expect(lerConfig(JSON.stringify({ version: 1, leitura: [1, 2] })).leitura).toEqual({});
  });

  it("o que sai de serializar volta igual", () => {
    const c = registrarLeitura(configPadrao(), "/notas/a.md", { posicao: 0.4, progresso: 0.6 }, hoje);
    expect(lerConfig(serializarConfig(c))).toEqual(c);
  });

  it("descarta entradas inválidas sem derrubar as boas", () => {
    const boa = { posicao: 0.5, progresso: 0.5, ultimaLeitura: hoje.toISOString() };
    const c = lerConfig(
      JSON.stringify({
        version: 1,
        leitura: {
          "/boa.md": boa,
          "relativo.md": boa,
          "/texto.md": "meio",
          "/sem-posicao.md": { progresso: 0.5, ultimaLeitura: hoje.toISOString() },
          "/posicao-texto.md": { ...boa, posicao: "0.5" },
          "/data-ruim.md": { ...boa, ultimaLeitura: "ontem" },
          "/sem-data.md": { posicao: 0.5, progresso: 0.5 },
        },
      }),
    );
    expect(c.leitura).toEqual({ "/boa.md": boa });
  });

  it("limita posição e progresso a 0–1", () => {
    const c = lerConfig(
      JSON.stringify({ version: 1, leitura: { "/a.md": { posicao: -2, progresso: 7, ultimaLeitura: hoje.toISOString() } } }),
    );
    expect(c.leitura["/a.md"]).toMatchObject({ posicao: 0, progresso: 1 });
  });

  it("registra posição, progresso e data", () => {
    const c = registrarLeitura(configPadrao(), "/a.md", { posicao: 0.3, progresso: 0.3 }, hoje);
    expect(c.leitura["/a.md"]).toEqual({ posicao: 0.3, progresso: 0.3, ultimaLeitura: hoje.toISOString() });
  });

  it("guarda o maior progresso: voltar pro topo não apaga o lido", () => {
    let c = registrarLeitura(configPadrao(), "/a.md", { posicao: 1, progresso: 1 }, ontem);
    c = registrarLeitura(c, "/a.md", { posicao: 0, progresso: 0 }, hoje);
    expect(c.leitura["/a.md"]).toEqual({ posicao: 0, progresso: 1, ultimaLeitura: hoje.toISOString() });
    expect(estaLido(c.leitura["/a.md"])).toBe(true);
  });

  it("limita os valores registrados e ignora caminho relativo", () => {
    const c = registrarLeitura(configPadrao(), "/a.md", { posicao: 1.4, progresso: -1 }, hoje);
    expect(c.leitura["/a.md"]).toMatchObject({ posicao: 1, progresso: 0 });
    const base = configPadrao();
    expect(registrarLeitura(base, "a.md", { posicao: 0.5, progresso: 0.5 }, hoje)).toBe(base);
  });

  it("devolve o mesmo objeto quando nada muda e não mexe no original", () => {
    const c = registrarLeitura(configPadrao(), "/a.md", { posicao: 0.5, progresso: 0.5 }, hoje);
    expect(registrarLeitura(c, "/a.md", { posicao: 0.5, progresso: 0.5 }, hoje)).toBe(c);
    const d = registrarLeitura(c, "/b.md", { posicao: 0.1, progresso: 0.1 }, hoje);
    expect(Object.keys(c.leitura)).toEqual(["/a.md"]);
    expect(Object.keys(d.leitura)).toEqual(["/a.md", "/b.md"]);
  });

  it(`guarda no máximo ${MAXIMO_LEITURAS} arquivos e esquece os lidos há mais tempo`, () => {
    const inicio = Date.parse("2026-01-01T00:00:00.000Z");
    const leitura: Config["leitura"] = {};
    for (let i = 0; i < MAXIMO_LEITURAS; i++) {
      leitura[`/arq-${i}.md`] = { posicao: 0, progresso: 0, ultimaLeitura: new Date(inicio + i * 60_000).toISOString() };
    }
    const c = registrarLeitura({ ...configPadrao(), leitura }, "/novo.md", { posicao: 0, progresso: 0 }, hoje);
    expect(Object.keys(c.leitura)).toHaveLength(MAXIMO_LEITURAS);
    expect(c.leitura["/novo.md"]).toBeDefined();
    expect(c.leitura["/arq-0.md"]).toBeUndefined();
    expect(c.leitura["/arq-1.md"]).toBeDefined();
  });

  it("lerConfig também corta o excesso, mantendo os mais recentes", () => {
    const leitura: Record<string, unknown> = {};
    for (let i = 0; i < MAXIMO_LEITURAS + 2; i++) {
      leitura[`/arq-${i}.md`] = { posicao: 0, progresso: 0, ultimaLeitura: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString() };
    }
    const c = lerConfig(JSON.stringify({ version: 1, leitura }));
    expect(Object.keys(c.leitura)).toHaveLength(MAXIMO_LEITURAS);
    expect(c.leitura["/arq-0.md"]).toBeUndefined();
    expect(c.leitura["/arq-1.md"]).toBeUndefined();
    expect(c.leitura[`/arq-${MAXIMO_LEITURAS + 1}.md`]).toBeDefined();
  });

  it("estaLido a partir de 95%", () => {
    const entrada = (progresso: number) => ({ posicao: 0, progresso, ultimaLeitura: hoje.toISOString() });
    expect(estaLido(entrada(0.95))).toBe(true);
    expect(estaLido(entrada(0.949))).toBe(false);
    expect(estaLido(undefined)).toBe(false);
  });
});

describe("preferências na config", () => {
  it("config antiga sem preferências lê o padrão", () => {
    expect(lerConfig(JSON.stringify({ version: 1, pastas: ["/a"] })).preferencias).toEqual(preferenciasPadrao());
  });

  it("o que sai de serializar volta igual", () => {
    const c = alterarPreferencias(configPadrao(), (p) => ({ ...p, tamanho: 20, fonte: "nunito", tema: "sepia" }));
    expect(lerConfig(serializarConfig(c))).toEqual(c);
  });

  it("valor inválido no disco cai no padrão e número sai limitado", () => {
    const c = lerConfig(
      JSON.stringify({ version: 1, preferencias: { tamanho: 40, largura: "larga", entrelinhas: "media", fonte: "x", tema: "escuro" } }),
    );
    expect(c.preferencias).toEqual({ ...preferenciasPadrao(), tamanho: 24, tema: "escuro" });
  });

  it("alterarPreferencias respeita os limites e devolve a mesma config quando nada muda", () => {
    const c = configPadrao();
    expect(alterarPreferencias(c, (p) => mudarTema(p, "claro"))).toBe(c);
    expect(alterarPreferencias(c, (p) => ({ ...p, largura: 9999 })).preferencias.largura).toBe(1200);
    expect(alterarPreferencias(c, aumentarTamanho).preferencias.tamanho).toBe(18.5);
    expect(c.preferencias).toEqual(preferenciasPadrao());
  });
});

describe("cores das pastas", () => {
  const base = adicionarPasta(adicionarPasta(configPadrao(), "/notas"), "/livros");

  it("pinta, troca e volta pra neutra", () => {
    const rosa = definirCorDaPasta(base, "/notas/", "rosa");
    expect(rosa.coresDasPastas).toEqual({ "/notas": "rosa" });
    expect(definirCorDaPasta(rosa, "/notas", "verde").coresDasPastas).toEqual({ "/notas": "verde" });
    expect(definirCorDaPasta(rosa, "/notas", null).coresDasPastas).toEqual({});
  });

  it("devolve a mesma config quando nada muda ou a pasta não está na biblioteca", () => {
    const rosa = definirCorDaPasta(base, "/notas", "rosa");
    expect(definirCorDaPasta(rosa, "/notas", "rosa")).toBe(rosa);
    expect(definirCorDaPasta(base, "/notas", null)).toBe(base);
    expect(definirCorDaPasta(base, "/outra", "azul")).toBe(base);
  });

  it("remover a pasta esquece a cor", () => {
    const c = removerPasta(definirCorDaPasta(base, "/notas", "azul"), "/notas");
    expect(c.coresDasPastas).toEqual({});
  });

  it("lê do disco só cores conhecidas de pastas da biblioteca", () => {
    const json = JSON.stringify({
      version: 1,
      pastas: ["/notas", "/livros"],
      coresDasPastas: { "/notas": "lilas", "/livros": "roxo", "/sumiu": "rosa", "/notas/": "verde" },
    });
    expect(lerConfig(json).coresDasPastas).toEqual({ "/notas": "verde" });
    const c = definirCorDaPasta(base, "/livros", "amarelo");
    expect(lerConfig(serializarConfig(c))).toEqual(c);
  });
});

describe("apelidos das pastas", () => {
  const base = adicionarPasta(adicionarPasta(configPadrao(), "/notas"), "/livros");

  it("dá apelido, limpa espaços e volta pro nome com texto vazio", () => {
    const c = definirApelidoDaPasta(base, "/notas/", "  Minhas   notas ");
    expect(c.apelidosDasPastas).toEqual({ "/notas": "Minhas notas" });
    expect(definirApelidoDaPasta(c, "/notas", "   ").apelidosDasPastas).toEqual({});
  });

  it("corta no tamanho máximo", () => {
    const c = definirApelidoDaPasta(base, "/notas", "a".repeat(MAXIMO_APELIDO + 10));
    expect(c.apelidosDasPastas["/notas"]).toHaveLength(MAXIMO_APELIDO);
  });

  it("devolve a mesma config quando nada muda ou a pasta não está na biblioteca", () => {
    const c = definirApelidoDaPasta(base, "/notas", "Notas");
    expect(definirApelidoDaPasta(c, "/notas", " Notas ")).toBe(c);
    expect(definirApelidoDaPasta(base, "/notas", "")).toBe(base);
    expect(definirApelidoDaPasta(base, "/outra", "X")).toBe(base);
  });

  it("remover a pasta esquece o apelido", () => {
    expect(removerPasta(definirApelidoDaPasta(base, "/notas", "N"), "/notas").apelidosDasPastas).toEqual({});
  });

  it("lê do disco só textos de pastas da biblioteca", () => {
    const json = JSON.stringify({ version: 1, pastas: ["/notas"], apelidosDasPastas: { "/notas": " Trabalho ", "/sumiu": "X", "/livros": 3 } });
    expect(lerConfig(json).apelidosDasPastas).toEqual({ "/notas": "Trabalho" });
    const c = definirApelidoDaPasta(base, "/livros", "Leituras");
    expect(lerConfig(serializarConfig(c))).toEqual(c);
  });
});
