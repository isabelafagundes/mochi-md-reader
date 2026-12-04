import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { plataforma, type ArquivoLido } from "../plataforma";
import { lerAnotacoes, type Anotacoes } from "../nucleo/anotacoes";
import { resumirArquivo, type ResumoArquivo } from "../nucleo/biblioteca";
import {
  adicionarPasta as adicionarNaConfig,
  definirApelidoDaPasta,
  definirCorDaPasta,
  removerPasta as removerDaConfig,
  type Config,
} from "../nucleo/config";
import type { Cor } from "../nucleo/cores";
import { registrar } from "../plataforma/registro";
import { alterarConfig, gravarConfigJa, useConfig } from "./useConfig";

/** Pasta que entrou na biblioteca e ainda está sendo lida. */
export interface PastaLendo {
  pasta: string;
  /** Quantos Markdown já foram lidos. */
  arquivos: number;
}

export type EstadoBiblioteca =
  | { tipo: "carregando"; lendo: PastaLendo[] }
  | {
      tipo: "pronto";
      /** A config atual, mas só com as pastas já lidas (leitura sempre a mais recente). */
      config: Config;
      /** Todos os arquivos das pastas, sem repetir (pastas podem estar uma dentro da outra). */
      arquivos: ResumoArquivo[];
      /** Pastas da config que não deu pra ler (apagadas, sem permissão). */
      pastasComErro: string[];
      /** Pastas que acabaram de entrar e ainda estão sendo lidas: ficam fora de `config.pastas`. */
      lendo: PastaLendo[];
      /** Config de uma versão mais nova: a biblioteca mostra, mas não grava. */
      soLeitura: boolean;
    };

const NENHUMA: PastaLendo[] = [];

type Lida = { tipo: "ok"; arquivos: ResumoArquivo[] } | { tipo: "erro" };

/**
 * Lê os Markdown de cada pasta da config e monta o resumo de cada arquivo (cabeçalho e
 * anotações). Cada pasta é lida e guardada à parte: adicionar uma pasta lê só ela. A config vem
 * de `useConfig`, a mesma que a leitura usa. Nada aqui escreve na pasta dos arquivos: só a
 * config é gravada.
 */
export function useBiblioteca() {
  const estadoConfig = useConfig();
  const [lidas, setLidas] = useState<ReadonlyMap<string, Lida>>(new Map());
  /** Pastas sendo lidas agora, com quantos arquivos já leram. */
  const [lendo, setLendo] = useState<ReadonlyMap<string, number>>(new Map());
  /** Último pedido de cada pasta: resposta de pedido antigo (pasta removida, relida) é descartada. */
  const pedidos = useRef(new Map<string, number>());

  const config = estadoConfig.tipo === "pronto" ? estadoConfig.config : null;
  const pastas = config?.pastas;
  const pastasAtuais = useRef(pastas);
  pastasAtuais.current = pastas;
  const lidasAtuais = useRef(lidas);
  lidasAtuais.current = lidas;

  const contador = useRef(0);
  const ler = useCallback(async (pastas: readonly string[]) => {
    if (pastas.length === 0) return;
    // Os pedidos são marcados antes de qualquer espera, pra o efeito não pedir a mesma pasta duas vezes.
    const meus = pastas.map((pasta) => {
      const pedido = ++contador.current;
      pedidos.current.set(pasta, pedido);
      return { pasta, atual: () => pedidos.current.get(pasta) === pedido };
    });
    setLendo((m) => new Map([...m, ...pastas.map((c) => [c, 0] as const)]));
    const inicio = performance.now();
    registrar(`biblioteca: lendo ${pastas.length} pastas ${JSON.stringify(pastas)}`);
    const p = await plataforma();
    await Promise.all(
      meus.map(async ({ pasta, atual }) => {
        let lida: Lida;
        try {
          const arquivos = await p.lerPasta(pasta, (n) => {
            if (atual()) setLendo((m) => (m.has(pasta) ? new Map(m).set(pasta, n) : m));
          });
          lida = { tipo: "ok", arquivos: arquivos.map(resumir) };
        } catch (e) {
          console.error(`Não consegui listar ${pasta}`, e);
          lida = { tipo: "erro" };
        }
        if (!atual()) {
          registrar(`biblioteca: leitura de ${pasta} descartada (a pasta saiu ou foi relida)`);
          return;
        }
        setLendo((m) => {
          const novo = new Map(m);
          novo.delete(pasta);
          return novo;
        });
        setLidas((m) => new Map(m).set(pasta, lida));
      }),
    );
    registrar(`biblioteca: ${pastas.length} pastas lidas em ${Math.round(performance.now() - inicio)} ms`);
  }, []);

  // Lê as pastas que entraram e esquece as que saíram. Mudanças só na leitura não releem nada.
  useEffect(() => {
    if (!pastas) return;
    const saiu = (c: string) => !pastas.includes(c);
    for (const c of pedidos.current.keys()) if (saiu(c)) pedidos.current.delete(c);
    setLidas((m) => ([...m.keys()].some(saiu) ? new Map([...m].filter(([c]) => !saiu(c))) : m));
    setLendo((m) => ([...m.keys()].some(saiu) ? new Map([...m].filter(([c]) => !saiu(c))) : m));
    void ler(pastas.filter((c) => !lidasAtuais.current.has(c) && !pedidos.current.has(c)));
  }, [pastas, ler]);

  /** Relê os arquivos das pastas (os grifos podem ter mudado durante a leitura). */
  const recarregar = useCallback(async () => {
    if (pastasAtuais.current) await ler(pastasAtuais.current);
  }, [ler]);

  // Na primeira abertura, a biblioteca espera todas as pastas (pra voltar à pasta onde estava).
  // Depois, pasta nova aparece como "lendo" e entra quando termina, sem esconder as outras.
  const [jaAbriu, setJaAbriu] = useState(false);
  const todasLidas = pastas !== undefined && pastas.every((c) => lidas.has(c));
  useEffect(() => {
    if (todasLidas) setJaAbriu(true);
  }, [todasLidas]);

  // Arquivos e config só mudam quando uma pasta termina; a contagem de quem está lendo muda o
  // tempo todo e fica num memo à parte, pra não refazer a biblioteca a cada passo.
  const base = useMemo(() => {
    if (estadoConfig.tipo !== "pronto") return null;
    const c = estadoConfig.config;
    const prontas = c.pastas.every((p) => lidas.has(p)) ? c.pastas : c.pastas.filter((p) => lidas.has(p));
    const unicos = new Map<string, ResumoArquivo>();
    for (const p of prontas) {
      const lida = lidas.get(p);
      if (lida?.tipo === "ok") for (const a of lida.arquivos) unicos.set(a.caminho, a);
    }
    return {
      config: prontas === c.pastas ? c : { ...c, pastas: prontas },
      arquivos: [...unicos.values()],
      pastasComErro: prontas.filter((p) => lidas.get(p)?.tipo === "erro"),
      soLeitura: estadoConfig.soLeitura,
    };
  }, [estadoConfig, lidas]);

  const pendentes = useMemo(() => {
    const faltam = (pastas ?? []).filter((c) => !lidas.has(c));
    return faltam.length ? faltam.map((c) => ({ pasta: c, arquivos: lendo.get(c) ?? 0 })) : NENHUMA;
  }, [pastas, lidas, lendo]);

  const estado: EstadoBiblioteca = useMemo(
    () => (base && (jaAbriu || pendentes.length === 0) ? { tipo: "pronto", ...base, lendo: pendentes } : { tipo: "carregando", lendo: pendentes }),
    [base, pendentes, jaAbriu],
  );

  const mudarPastas = useCallback(async (mudar: (c: Config) => Config) => {
    if (alterarConfig(mudar)) await gravarConfigJa();
  }, []);

  /** Abre o diálogo de pasta. Devolve a pasta escolhida, ou null se cancelou. */
  const adicionarPasta = useCallback(async () => {
    const p = await plataforma();
    const pasta = await p.escolherPasta();
    if (pasta) {
      const antes = pastasAtuais.current ?? [];
      const mudou = alterarConfig((c) => adicionarNaConfig(c, pasta));
      registrar(
        `adicionarPasta: ${pasta} | ${mudou ? "entrou na config" : "NÃO mudou a config (já estava, caminho inválido ou config só leitura/carregando)"} | antes ${JSON.stringify(antes)}`,
      );
      if (mudou) await gravarConfigJa();
    } else {
      registrar("adicionarPasta: cancelado no diálogo");
    }
    return pasta;
  }, []);

  const removerPasta = useCallback((pasta: string) => mudarPastas((c) => removerDaConfig(c, pasta)), [mudarPastas]);

  const mudarCorDaPasta = useCallback(
    (pasta: string, cor: Cor | null) => mudarPastas((c) => definirCorDaPasta(c, pasta, cor)),
    [mudarPastas],
  );

  const mudarApelidoDaPasta = useCallback(
    (pasta: string, apelido: string) => mudarPastas((c) => definirApelidoDaPasta(c, pasta, apelido)),
    [mudarPastas],
  );

  return useMemo(
    () => ({ estado, adicionarPasta, removerPasta, mudarCorDaPasta, mudarApelidoDaPasta, recarregar }),
    [estado, adicionarPasta, removerPasta, mudarCorDaPasta, mudarApelidoDaPasta, recarregar],
  );
}

function resumir(a: ArquivoLido): ResumoArquivo {
  let anotacoes: Anotacoes | null = null;
  if (a.anotacoes !== null) {
    try {
      anotacoes = lerAnotacoes(a.anotacoes);
    } catch {
      // Anotações ilegíveis ou de versão mais nova: o arquivo aparece, só sem grifos.
    }
  }
  return resumirArquivo(a.caminho, a.fonte, anotacoes, a.modificadoEm);
}
