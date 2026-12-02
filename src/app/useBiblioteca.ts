import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { plataforma, type Plataforma } from "../plataforma";
import { caminhoDasAnotacoes, lerAnotacoes, type Anotacoes } from "../nucleo/anotacoes";
import { resumirArquivo, type ResumoArquivo } from "../nucleo/biblioteca";
import {
  adicionarPasta as adicionarNaConfig,
  definirApelidoDaPasta,
  definirCorDaPasta,
  removerPasta as removerDaConfig,
  type Config,
} from "../nucleo/config";
import type { Cor } from "../nucleo/cores";
import { alterarConfig, gravarConfigJa, useConfig } from "./useConfig";

export type EstadoBiblioteca =
  | { tipo: "carregando" }
  | {
      tipo: "pronto";
      /** A config atual (pastas já listadas, leitura sempre a mais recente). */
      config: Config;
      /** Todos os arquivos das pastas, sem repetir (pastas podem estar uma dentro da outra). */
      arquivos: ResumoArquivo[];
      /** Pastas da config que não deu pra ler (apagadas, sem permissão). */
      pastasComErro: string[];
      /** Config de uma versão mais nova: a biblioteca mostra, mas não grava. */
      soLeitura: boolean;
    };

interface Listagem {
  pastas: string[];
  arquivos: ResumoArquivo[];
  pastasComErro: string[];
}

/**
 * Lista os Markdown de cada pasta da config e monta o resumo de cada arquivo (cabeçalho e
 * anotações). A config vem de `useConfig`, a mesma que a leitura usa. Nada aqui escreve na
 * pasta dos arquivos: só a config é gravada.
 */
export function useBiblioteca() {
  const estadoConfig = useConfig();
  const [listagem, setListagem] = useState<Listagem | null>(null);
  const geracao = useRef(0);

  const config = estadoConfig.tipo === "pronto" ? estadoConfig.config : null;
  const pastas = config?.pastas;

  const listar = useCallback(async (pastas: string[]) => {
    const minha = ++geracao.current;
    const p = await plataforma();
    const pastasComErro: string[] = [];
    const listas = await Promise.all(
      pastas.map(async (pasta) => {
        try {
          return await p.listarMarkdown(pasta);
        } catch (e) {
          console.error(`Não consegui listar ${pasta}`, e);
          pastasComErro.push(pasta);
          return [];
        }
      }),
    );
    const unicos = new Map(listas.flat().map((a) => [a.caminho, a]));
    const resumos = await Promise.all([...unicos.values()].map((a) => resumir(p, a.caminho, a.modificadoEm)));
    if (minha !== geracao.current) return;
    setListagem({
      pastas,
      arquivos: resumos.filter((r): r is ResumoArquivo => r !== null),
      pastasComErro: pastas.filter((c) => pastasComErro.includes(c)),
    });
  }, []);

  // Lista de novo quando as pastas mudam. Mudanças só na leitura não relistam nada.
  useEffect(() => {
    if (pastas) void listar(pastas);
  }, [pastas, listar]);

  const pastasAtuais = useRef(pastas);
  pastasAtuais.current = pastas;

  /** Relê os arquivos das pastas (os grifos podem ter mudado durante a leitura). */
  const recarregar = useCallback(async () => {
    if (pastasAtuais.current) await listar(pastasAtuais.current);
  }, [listar]);

  // As pastas mostradas são as da última listagem, pra uma pasta nova não aparecer vazia
  // enquanto os arquivos dela ainda estão sendo lidos.
  const estado: EstadoBiblioteca = useMemo(() => {
    if (estadoConfig.tipo !== "pronto" || !listagem) return { tipo: "carregando" };
    const c = estadoConfig.config;
    return {
      tipo: "pronto",
      config: listagem.pastas === c.pastas ? c : { ...c, pastas: listagem.pastas },
      arquivos: listagem.arquivos,
      pastasComErro: listagem.pastasComErro,
      soLeitura: estadoConfig.soLeitura,
    };
  }, [estadoConfig, listagem]);

  const mudarPastas = useCallback(async (mudar: (c: Config) => Config) => {
    if (alterarConfig(mudar)) await gravarConfigJa();
  }, []);

  /** Abre o diálogo de pasta. Devolve a pasta escolhida, ou null se cancelou. */
  const adicionarPasta = useCallback(async () => {
    const p = await plataforma();
    const pasta = await p.escolherPasta();
    if (pasta) await mudarPastas((c) => adicionarNaConfig(c, pasta));
    return pasta;
  }, [mudarPastas]);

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

async function resumir(p: Plataforma, caminho: string, modificadoEm: number): Promise<ResumoArquivo | null> {
  try {
    const fonte = await p.lerTexto(caminho);
    let anotacoes: Anotacoes | null = null;
    const caminhoNotas = caminhoDasAnotacoes(caminho);
    if (await p.existe(caminhoNotas)) {
      try {
        anotacoes = lerAnotacoes(await p.lerTexto(caminhoNotas));
      } catch {
        // Anotações ilegíveis ou de versão mais nova: o arquivo aparece, só sem grifos.
      }
    }
    return resumirArquivo(caminho, fonte, anotacoes, modificadoEm);
  } catch (e) {
    console.error(`Não consegui ler ${caminho}`, e);
    return null;
  }
}
