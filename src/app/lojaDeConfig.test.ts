import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adicionarPasta, lerConfig, registrarLeitura, serializarConfig, configPadrao } from "../nucleo/config";
import { criarLojaDeConfig } from "./lojaDeConfig";

const CAMINHO = "/cfg/config.json";

function discoFalso(inicial: string | null) {
  const arquivos = new Map<string, string>(inicial === null ? [] : [[CAMINHO, inicial]]);
  const gravacoes: string[] = [];
  let emAndamento = 0;
  let maximoAoMesmoTempo = 0;
  const disco = {
    pastaDeConfig: async () => "/cfg",
    existe: async (c: string) => arquivos.has(c),
    lerTexto: async (c: string) => arquivos.get(c)!,
    escreverTexto: async (c: string, t: string) => {
      emAndamento += 1;
      maximoAoMesmoTempo = Math.max(maximoAoMesmoTempo, emAndamento);
      await new Promise((r) => setTimeout(r, 10));
      arquivos.set(c, t);
      gravacoes.push(t);
      emAndamento -= 1;
    },
  };
  return { disco, arquivos, gravacoes, maximo: () => maximoAoMesmoTempo };
}

describe("lojaDeConfig", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const hoje = new Date("2026-11-24T10:00:00.000Z");

  it("carrega uma vez e começa do padrão sem arquivo", async () => {
    const d = discoFalso(null);
    const ler = vi.spyOn(d.disco, "pastaDeConfig");
    const loja = criarLojaDeConfig(async () => d.disco);
    await Promise.all([loja.carregar(), loja.carregar()]);
    expect(loja.obter()).toEqual({ tipo: "pronto", config: configPadrao(), soLeitura: false });
    expect(ler).toHaveBeenCalledTimes(1);
  });

  it("junta mudanças seguidas numa gravação só, depois do debounce", async () => {
    const d = discoFalso(null);
    const loja = criarLojaDeConfig(async () => d.disco, 500);
    await loja.carregar();
    for (let i = 1; i <= 10; i++) loja.alterar((c) => registrarLeitura(c, "/a.md", { posicao: i / 10, progresso: i / 10 }, hoje));
    await vi.advanceTimersByTimeAsync(400);
    expect(d.gravacoes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(200);
    expect(d.gravacoes).toHaveLength(1);
    expect(lerConfig(d.gravacoes[0]).leitura["/a.md"].posicao).toBe(1);
  });

  it("biblioteca e leitura não apagam a mudança uma da outra", async () => {
    const d = discoFalso(serializarConfig(adicionarPasta(configPadrao(), "/notas")));
    const loja = criarLojaDeConfig(async () => d.disco, 500);
    await loja.carregar();
    loja.alterar((c) => registrarLeitura(c, "/notas/a.md", { posicao: 0.5, progresso: 0.5 }, hoje));
    loja.alterar((c) => adicionarPasta(c, "/estudos"));
    const gravando = loja.gravarJa();
    await vi.advanceTimersByTimeAsync(50);
    await gravando;
    const gravada = lerConfig(d.arquivos.get(CAMINHO)!);
    expect(gravada.pastas).toEqual(["/notas", "/estudos"]);
    expect(gravada.leitura["/notas/a.md"].posicao).toBe(0.5);
  });

  it("grava uma vez por vez e sempre a versão mais nova", async () => {
    const d = discoFalso(null);
    const loja = criarLojaDeConfig(async () => d.disco, 500);
    await loja.carregar();
    loja.alterar((c) => adicionarPasta(c, "/a"));
    const primeira = loja.gravarJa();
    loja.alterar((c) => adicionarPasta(c, "/b"));
    const segunda = loja.gravarJa();
    await vi.advanceTimersByTimeAsync(50);
    await Promise.all([primeira, segunda]);
    expect(d.maximo()).toBe(1);
    expect(lerConfig(d.arquivos.get(CAMINHO)!).pastas).toEqual(["/a", "/b"]);
  });

  it("gravarJa sem nada pendente não escreve", async () => {
    const d = discoFalso(null);
    const loja = criarLojaDeConfig(async () => d.disco);
    await loja.carregar();
    await loja.gravarJa();
    expect(d.gravacoes).toHaveLength(0);
  });

  it("config de versão mais nova fica só leitura e nunca é regravada", async () => {
    const original = JSON.stringify({ version: 2, pastas: ["/x"] });
    const d = discoFalso(original);
    const loja = criarLojaDeConfig(async () => d.disco, 500);
    await loja.carregar();
    expect(loja.obter()).toMatchObject({ tipo: "pronto", soLeitura: true });
    expect(loja.alterar((c) => adicionarPasta(c, "/y"))).toBe(false);
    await vi.advanceTimersByTimeAsync(1000);
    await loja.gravarJa();
    expect(d.arquivos.get(CAMINHO)).toBe(original);
  });

  it("avisa quem está ouvindo a cada mudança", async () => {
    const d = discoFalso(null);
    const loja = criarLojaDeConfig(async () => d.disco);
    const ouvinte = vi.fn();
    const parar = loja.ouvir(ouvinte);
    await loja.carregar();
    loja.alterar((c) => adicionarPasta(c, "/a"));
    expect(loja.alterar((c) => adicionarPasta(c, "/a"))).toBe(false);
    parar();
    loja.alterar((c) => adicionarPasta(c, "/b"));
    expect(ouvinte).toHaveBeenCalledTimes(2);
  });
});
