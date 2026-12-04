import type { Plataforma } from ".";
import type { Anotacoes, Grifo } from "../nucleo/anotacoes";
import { caminhoDasAnotacoes, serializarAnotacoes } from "../nucleo/anotacoes";
import { caminhoDaConfig, configPadrao, serializarConfig, type EntradaLeitura } from "../nucleo/config";
import { estaNaPasta } from "../nucleo/biblioteca";
import { ehMarkdown, pastaIgnorada } from "../nucleo/caminhos";
import daifuku from "./exemplo/daifuku-de-morango.md?raw";
import dicas from "./exemplo/dicas-de-anko.md?raw";
import tauri from "./exemplo/anotacoes-sobre-tauri.md?raw";
import emprestimos from "./exemplo/rust/emprestimos.md?raw";
import kyoto from "./exemplo/plano-de-viagem-kyoto.md?raw";
import clube from "./exemplo/clube-do-livro-novembro.md?raw";

/**
 * Disco de mentira pra desenvolver a interface no navegador (`npm run dev`).
 * Os arquivos de exemplo vêm do código; o que o app grava (anotações, config) fica no localStorage.
 *
 * Com `?primeira-vez` na URL, simula a primeira abertura: sem config, então sem pastas e com o
 * guia de boas-vindas ainda não visto. Esse modo grava num espaço próprio do localStorage, que
 * começa vazio a cada carga, e a carga sem o parâmetro continua com a config de exemplo.
 */
const RECEITAS = "/exemplo/receitas";
const ESTUDOS = "/exemplo/estudos";
const PESSOAL = "/exemplo/pessoal";
// Nome comprido de propósito, pra ver as reticências no título e nos cartões.
const PROJETO = "/exemplo/mercurio-megabrain-base-de-conhecimento-e-documentacao-interna";
const PASTAS = [RECEITAS, ESTUDOS, PESSOAL, PROJETO];
const CONFIG = "/exemplo/.config/mochi";

const DIA = 86_400_000;
const agora = Date.now();

/** Caminho → [texto, há quantos dias foi modificado]. */
const exemplos: [string, string, number][] = [
  [`${RECEITAS}/daifuku-de-morango.md`, daifuku, 0],
  [`${RECEITAS}/dicas-de-anko.md`, dicas, 9],
  [`${ESTUDOS}/anotacoes-sobre-tauri.md`, tauri, 3],
  [`${ESTUDOS}/rust/emprestimos.md`, emprestimos, 21],
  [`${PESSOAL}/plano-de-viagem-kyoto.md`, kyoto, 54],
  [`${PESSOAL}/clube-do-livro-novembro.md`, clube, 7],
  ...gerarProjeto(),
];

const arquivos = new Map<string, string>(exemplos.map(([c, t]) => [c, t]));
const modificacao = new Map<string, number>(exemplos.map(([c, , dias]) => [c, agora - dias * DIA]));

// Grifos e config iniciais, pra biblioteca ter o que mostrar na primeira abertura.
semear(`${RECEITAS}/daifuku-de-morango.md`, ["cozinha", "doce"], [
  ["rosa", "precisa estar firme", ["importante"]],
  ["amarelo", "até a massa ficar translúcida e elástica", []],
  ["verde", "Coma no mesmo dia", ["doce"]],
]);
semear(`${ESTUDOS}/anotacoes-sobre-tauri.md`, [], [
  ["lilas", "O que não estiver lá, o front não consegue chamar", ["duvida"]],
  ["azul", "Cada um tem um lado em Rust e um pacote npm", []],
]);
semear(`${PESSOAL}/plano-de-viagem-kyoto.md`, [], [["amarelo", "Fushimi Inari cedo, antes das nove", ["importante"]]]);
semear(`${PROJETO}/docs/arquitetura/filas-e-eventos.md`, [], [
  ["azul", "Filas e eventos: contexto", ["duvida"]],
  ["verde", "o que muda pra quem mantém o sistema", []],
]);
semear(`${PROJETO}/docs/api/autenticacao.md`, [], [["rosa", "Autenticação: contexto", ["importante"]]]);
semear(`${PROJETO}/notas/reunioes/2026/novembro/planejamento-q1.md`, [], [["lilas", "Planejamento do primeiro trimestre: contexto", []]]);

// Um arquivo fora das pastas, aberto pelo "Abrir arquivo": aparece em "Arquivos avulsos".
const AVULSO = "/home/voce/Downloads/notas-da-reuniao.md";
arquivos.set(AVULSO, "# Notas da reunião\n\nArquivo solto, fora das pastas da biblioteca.\n");

const PRIMEIRA_VEZ = typeof location !== "undefined" && new URLSearchParams(location.search).has("primeira-vez");

if (!PRIMEIRA_VEZ) {
  arquivos.set(
    caminhoDaConfig(CONFIG),
    serializarConfig({
      ...configPadrao(),
      pastas: PASTAS,
      boasVindasVista: true,
      // Alguns arquivos já começados e um lido, pra "Continuar lendo" ter o que mostrar.
      // `dicas-de-anko` e `emprestimos` ficam como nunca abertos.
      leitura: {
        [`${RECEITAS}/daifuku-de-morango.md`]: leitura(0.38, 0.38, 2 / 24),
        [`${ESTUDOS}/anotacoes-sobre-tauri.md`]: leitura(0.7, 0.7, 3),
        [`${PESSOAL}/clube-do-livro-novembro.md`]: leitura(0.15, 0.15, 7),
        [`${PESSOAL}/plano-de-viagem-kyoto.md`]: leitura(0.2, 1, 40),
        [`${PROJETO}/docs/arquitetura/filas-e-eventos.md`]: leitura(0.5, 0.5, 1),
        [`${PROJETO}/docs/api/autenticacao.md`]: leitura(1, 1, 5),
        [`${PROJETO}/leia-me.md`]: leitura(0.1, 0.1, 12),
        [AVULSO]: leitura(0.3, 0.3, 4),
      },
    }),
  );
}

const CHAVE = PRIMEIRA_VEZ ? "mochi-dev-primeira-vez:" : "mochi-dev:";

if (PRIMEIRA_VEZ) {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(CHAVE)) localStorage.removeItem(k);
  } catch {
    // Sem localStorage: o que for gravado fica só em memória.
  }
}

function lerGravado(caminho: string): string | null {
  try {
    return localStorage.getItem(CHAVE + caminho);
  } catch {
    return null;
  }
}

function gravados(): string[] {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(CHAVE))
      .map((k) => k.slice(CHAVE.length));
  } catch {
    return [];
  }
}

let proximaPasta = 0;

export function criarPlataformaNavegador(): Plataforma {
  return {
    async lerTexto(caminho) {
      const texto = lerGravado(caminho) ?? arquivos.get(caminho);
      if (texto === undefined) throw new Error(`Arquivo não encontrado: ${caminho}`);
      return texto;
    },
    async escreverTexto(caminho, texto) {
      try {
        localStorage.setItem(CHAVE + caminho, texto);
      } catch {
        arquivos.set(caminho, texto);
      }
      modificacao.set(caminho, Date.now());
    },
    existe: async (caminho) => lerGravado(caminho) !== null || arquivos.has(caminho),
    escolherArquivo: async () => `${RECEITAS}/daifuku-de-morango.md`,
    // Cada chamada devolve a próxima das três pastas de exemplo.
    escolherPasta: async () => PASTAS[proximaPasta++ % PASTAS.length],
    async lerPasta(pasta, aoProgredir) {
      if (!PASTAS.some((p) => p === pasta || estaNaPasta(p, pasta) || estaNaPasta(pasta, p))) {
        throw new Error(`Pasta não encontrada: ${pasta}`);
      }
      const todos = new Set([...arquivos.keys(), ...gravados()]);
      // Com `?lento` na URL, cada pasta leva uns segundos, como uma pasta grande no Windows.
      if (new URLSearchParams(location.search).has("lento")) {
        for (let i = 1; i <= 20; i++) {
          await new Promise((r) => setTimeout(r, 200));
          aoProgredir?.(i * 37);
        }
      }
      return [...todos]
        .filter((c) => estaNaPasta(pasta, c) && ehMarkdown(c))
        .filter((c) => !c.slice(pasta.length + 1).split("/").slice(0, -1).some(pastaIgnorada))
        .map((caminho) => ({
          caminho,
          modificadoEm: modificacao.get(caminho) ?? agora,
          fonte: lerGravado(caminho) ?? arquivos.get(caminho) ?? "",
          anotacoes: lerGravado(caminhoDasAnotacoes(caminho)) ?? arquivos.get(caminhoDasAnotacoes(caminho)) ?? null,
        }));
    },
    pastaDeConfig: async () => CONFIG,
    // Sem arquivo na linha de comando: o app abre na biblioteca.
    arquivoInicial: async () => null,
    // No navegador não dá pra saber o caminho de um arquivo solto: arrastar só funciona no app.
    aoArrastar: async () => () => {},
    observar: async () => () => {},
    abrirLink: async (url) => void window.open(url, "_blank", "noopener"),
    abrirCaminho: async () => {},
    urlDoArquivo: (caminho) => caminho,
  };
}

function semear(caminhoMd: string, tags: string[], grifos: [Grifo["cor"], string, string[]][]) {
  const texto = arquivos.get(caminhoMd) ?? "";
  const anotacoes: Anotacoes = {
    version: 1,
    tags,
    grifos: grifos.map(([cor, exato, tagsDoGrifo], i) => ({
      id: `exemplo-${caminhoMd}-${i}`,
      cor,
      ancora: { exato, prefixo: "", sufixo: "", inicio: Math.max(0, texto.indexOf(exato)) },
      tags: tagsDoGrifo,
      nota: "",
      criadoEm: new Date(agora).toISOString(),
    })),
  };
  arquivos.set(caminhoDasAnotacoes(caminhoMd), serializarAnotacoes(anotacoes));
}

/**
 * Uns vinte arquivos curtos em subpastas de até quatro níveis, pra navegação por pasta
 * ter o que mostrar. Caminho relativo, título, tags e há quantos dias foi modificado.
 */
function gerarProjeto(): [string, string, number][] {
  const arquivos: [string, string, string[], number][] = [
    ["leia-me.md", "Leia-me do projeto", ["projeto"], 30],
    ["changelog.md", "Changelog", ["projeto", "versoes"], 1],
    ["docs/visao-geral.md", "Visão geral", ["projeto", "arquitetura"], 20],
    ["docs/glossario.md", "Glossário", ["referencia"], 45],
    ["docs/arquitetura/servicos.md", "Serviços e responsabilidades", ["arquitetura", "backend"], 14],
    ["docs/arquitetura/filas-e-eventos.md", "Filas e eventos", ["arquitetura", "filas", "backend"], 6],
    ["docs/arquitetura/decisoes/0001-monorepo.md", "ADR 1: monorepo", ["adr", "arquitetura"], 90],
    ["docs/arquitetura/decisoes/0002-filas-com-nats.md", "ADR 2: filas com NATS", ["adr", "filas"], 60],
    ["docs/arquitetura/decisoes/0010-cache-de-sessao.md", "ADR 10: cache de sessão", ["adr", "seguranca"], 8],
    ["docs/api/autenticacao.md", "Autenticação", ["api", "seguranca"], 11],
    ["docs/api/pedidos.md", "Pedidos", ["api", "backend"], 4],
    ["docs/api/estoque.md", "Estoque", ["api"], 25],
    ["docs/guias/primeiros-passos.md", "Primeiros passos", ["guia", "onboarding"], 33],
    ["docs/guias/deploy.md", "Deploy", ["guia", "infra"], 2],
    ["notas/ideias.md", "Ideias soltas", ["ideias"], 3],
    ["notas/leituras/designing-data-intensive-applications.md", "Designing Data-Intensive Applications", ["leitura", "livros"], 50],
    ["notas/reunioes/2026/outubro/retro-de-outubro.md", "Retro de outubro", ["reuniao", "retro"], 35],
    ["notas/reunioes/2026/novembro/planejamento-q1.md", "Planejamento do primeiro trimestre", ["reuniao", "planejamento"], 5],
    ["notas/reunioes/2026/novembro/incidente-do-dia-12.md", "Incidente do dia 12", ["reuniao", "incidente", "infra"], 12],
    ["rascunhos/proposta-de-busca.md", "Proposta de busca", ["rascunho", "ideias"], 0],
  ];
  return arquivos.map(([relativo, titulo, tags, dias]) => [
    `${PROJETO}/${relativo}`,
    [
      "---",
      `tags: [${tags.join(", ")}]`,
      "---",
      "",
      `# ${titulo}`,
      "",
      `Nota curta de exemplo sobre ${titulo.toLowerCase()}, só pra biblioteca ter o que mostrar nas subpastas.`,
      "",
      "## Contexto",
      "",
      `${titulo}: contexto, o que já foi decidido e o que muda pra quem mantém o sistema.`,
      "",
      "## Próximos passos",
      "",
      "- Revisar com o time",
      "- Atualizar os links",
      "",
    ].join("\n"),
    dias,
  ]);
}

function leitura(posicao: number, progresso: number, diasAtras: number): EntradaLeitura {
  return { posicao, progresso, ultimaLeitura: new Date(agora - diasAtras * DIA).toISOString() };
}
