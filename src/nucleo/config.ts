/**
 * Configuração pessoal do Mochi, em `~/.config/mochi/config.json`. Guarda o que é do usuário
 * e não do documento: as pastas da biblioteca, onde a leitura de cada arquivo parou e os
 * ajustes de leitura.
 *
 * Pra acrescentar um campo: põe no tipo, em `configPadrao` e uma linha em `lerConfig` que
 * valida o valor do disco e cai no padrão quando ele não serve.
 */
import { ehAbsoluto, normalizar } from "./caminhos";
import { ehCor, type Cor } from "./cores";
import { lerPreferencias, mudarPreferencias, preferenciasPadrao, type Preferencias } from "./preferencias";

export const VERSAO_CONFIG = 1;

export interface Config {
  version: typeof VERSAO_CONFIG;
  /** Pastas adicionadas à biblioteca, na ordem em que entraram. Caminhos absolutos, sem barra no fim. */
  pastas: string[];
  /** Caminho absoluto do `.md` → onde a leitura parou. Campo novo da versão 1: config antiga lê como `{}`. */
  leitura: Record<string, EntradaLeitura>;
  /** Ajustes de leitura e tema, os mesmos pra todos os arquivos. Config antiga lê como o padrão. */
  preferencias: Preferencias;
  /**
   * O guia de boas-vindas já abriu sozinho uma vez. Config antiga sem o campo conta como vista
   * quando já tem pastas (quem usava o Mochi antes do guia não precisa dele).
   */
  boasVindasVista: boolean;
  /** Pasta da biblioteca → cor do cartão dela. Pasta sem entrada fica na cor neutra. */
  coresDasPastas: Record<string, Cor>;
  /** Pasta da biblioteca → nome mostrado no lugar do nome da pasta no disco. */
  apelidosDasPastas: Record<string, string>;
}

export interface EntradaLeitura {
  /** Onde a rolagem parou, como fração de 0 a 1 do quanto dá pra rolar. */
  posicao: number;
  /** O mais longe que a leitura já chegou, de 0 a 1. Voltar pro topo não diminui. */
  progresso: number;
  /** Data ISO da última vez que o arquivo foi lido. */
  ultimaLeitura: string;
}

/** Quantos arquivos a config lembra. Passou disso, os lidos há mais tempo saem. */
export const MAXIMO_LEITURAS = 500;
/** A partir daqui o arquivo conta como lido (o fim do texto às vezes nem chega ao topo da tela). */
export const LIMITE_LIDO = 0.95;

export class ConfigMaisNova extends Error {
  constructor(public readonly versao: number) {
    super(`A configuração é da versão ${versao}, mais nova que a ${VERSAO_CONFIG} que este Mochi entende`);
  }
}

export function configPadrao(): Config {
  return { version: VERSAO_CONFIG, pastas: [], leitura: {}, preferencias: preferenciasPadrao(), boasVindasVista: false, coresDasPastas: {}, apelidosDasPastas: {} };
}

export function caminhoDaConfig(pastaDeConfig: string): string {
  return `${pastaDeConfig.replace(/\/+$/, "")}/config.json`;
}

/**
 * Lê o JSON do disco. Campo inválido vira o valor padrão sem derrubar os outros.
 * Lança `ConfigMaisNova` pra quem chamar não sobrescrever um arquivo que não entende,
 * e `SyntaxError` quando o arquivo nem é um objeto JSON.
 */
export function lerConfig(json: string): Config {
  const bruto: unknown = JSON.parse(json);
  if (!ehObjeto(bruto)) throw new SyntaxError("A configuração não é um objeto JSON");

  const versao = typeof bruto.version === "number" ? bruto.version : VERSAO_CONFIG;
  if (versao > VERSAO_CONFIG) throw new ConfigMaisNova(versao);

  const padrao = configPadrao();
  const pastas = Array.isArray(bruto.pastas) ? listaDePastas(bruto.pastas) : padrao.pastas;
  return {
    version: VERSAO_CONFIG,
    pastas,
    leitura: ehObjeto(bruto.leitura) ? mapaDeLeitura(bruto.leitura) : padrao.leitura,
    preferencias: lerPreferencias(bruto.preferencias),
    boasVindasVista: typeof bruto.boasVindasVista === "boolean" ? bruto.boasVindasVista : pastas.length > 0,
    coresDasPastas: ehObjeto(bruto.coresDasPastas) ? mapaDeCores(bruto.coresDasPastas, pastas) : padrao.coresDasPastas,
    apelidosDasPastas: ehObjeto(bruto.apelidosDasPastas) ? mapaDeApelidos(bruto.apelidosDasPastas, pastas) : padrao.apelidosDasPastas,
  };
}

export function serializarConfig(c: Config): string {
  return JSON.stringify(c, null, 2) + "\n";
}

// Operações. Todas devolvem um objeto novo, ou o mesmo quando nada muda.

export function adicionarPasta(c: Config, pasta: string): Config {
  const limpa = limparPasta(pasta);
  if (!limpa || c.pastas.includes(limpa)) return c;
  return { ...c, pastas: [...c.pastas, limpa] };
}

export function removerPasta(c: Config, pasta: string): Config {
  const limpa = limparPasta(pasta);
  if (!c.pastas.includes(limpa)) return c;
  const { [limpa]: _, ...coresDasPastas } = c.coresDasPastas;
  const { [limpa]: __, ...apelidosDasPastas } = c.apelidosDasPastas;
  return { ...c, pastas: c.pastas.filter((p) => p !== limpa), coresDasPastas, apelidosDasPastas };
}

/** Quantos caracteres um apelido guarda. */
export const MAXIMO_APELIDO = 60;

/** Dá um apelido à pasta da biblioteca. Vazio (ou só espaços) volta pro nome da pasta. */
export function definirApelidoDaPasta(c: Config, pasta: string, apelido: string): Config {
  const limpa = limparPasta(pasta);
  const novo = limparApelido(apelido);
  if (!c.pastas.includes(limpa) || (c.apelidosDasPastas[limpa] ?? "") === novo) return c;
  const { [limpa]: _, ...resto } = c.apelidosDasPastas;
  return { ...c, apelidosDasPastas: novo ? { ...resto, [limpa]: novo } : resto };
}

/** Pinta o cartão de uma pasta da biblioteca. `null` volta pra cor neutra. */
export function definirCorDaPasta(c: Config, pasta: string, cor: Cor | null): Config {
  const limpa = limparPasta(pasta);
  if (!c.pastas.includes(limpa) || (c.coresDasPastas[limpa] ?? null) === cor) return c;
  const { [limpa]: _, ...resto } = c.coresDasPastas;
  return { ...c, coresDasPastas: cor ? { ...resto, [limpa]: cor } : resto };
}

export function marcarBoasVindasVista(c: Config): Config {
  return c.boasVindasVista ? c : { ...c, boasVindasVista: true };
}

/** Muda os ajustes de leitura dentro dos limites. Devolve a mesma config quando nada muda. */
export function alterarPreferencias(c: Config, mudar: (p: Preferencias) => Preferencias): Config {
  const preferencias = mudarPreferencias(c.preferencias, mudar(c.preferencias));
  return preferencias === c.preferencias ? c : { ...c, preferencias };
}

/**
 * Guarda onde a leitura de `caminho` parou. O progresso fica com o maior já atingido e a data
 * vira `agora`. Com mais de `MAXIMO_LEITURAS` arquivos, esquece os lidos há mais tempo.
 */
export function registrarLeitura(
  c: Config,
  caminho: string,
  { posicao, progresso }: { posicao: number; progresso: number },
  agora: Date,
): Config {
  if (!ehAbsoluto(caminho)) return c;
  const anterior = c.leitura[caminho];
  const entrada: EntradaLeitura = {
    posicao: fracao(posicao),
    progresso: Math.max(anterior?.progresso ?? 0, fracao(progresso)),
    ultimaLeitura: agora.toISOString(),
  };
  if (
    anterior &&
    anterior.posicao === entrada.posicao &&
    anterior.progresso === entrada.progresso &&
    anterior.ultimaLeitura === entrada.ultimaLeitura
  ) {
    return c;
  }
  return { ...c, leitura: limitarLeituras({ ...c.leitura, [caminho]: entrada }) };
}

export function estaLido(entrada: EntradaLeitura | undefined): boolean {
  return (entrada?.progresso ?? 0) >= LIMITE_LIDO;
}

/** Só caminhos absolutos, com `/`. Tira a barra do fim, menos da raiz (`/` ou `C:/`). */
function limparPasta(pasta: string): string {
  const aparada = normalizar(pasta.trim());
  if (!ehAbsoluto(aparada)) return "";
  const semBarra = aparada.replace(/\/+$/, "");
  return semBarra === "" ? "/" : /^[A-Za-z]:$/.test(semBarra) ? `${semBarra}/` : semBarra;
}

function listaDePastas(v: unknown[]): string[] {
  const pastas = v.filter((p): p is string => typeof p === "string").map(limparPasta).filter(Boolean);
  return [...new Set(pastas)];
}

function limparApelido(apelido: string): string {
  return apelido.replace(/\s+/g, " ").trim().slice(0, MAXIMO_APELIDO).trim();
}

/** Só textos não vazios, de pastas que ainda estão na biblioteca. */
function mapaDeApelidos(bruto: Record<string, unknown>, pastas: string[]): Record<string, string> {
  const apelidos: Record<string, string> = {};
  for (const [pasta, apelido] of Object.entries(bruto)) {
    const limpa = limparPasta(pasta);
    const texto = typeof apelido === "string" ? limparApelido(apelido) : "";
    if (pastas.includes(limpa) && texto) apelidos[limpa] = texto;
  }
  return apelidos;
}

/** Só cores conhecidas e só de pastas que ainda estão na biblioteca. */
function mapaDeCores(bruto: Record<string, unknown>, pastas: string[]): Record<string, Cor> {
  const cores: Record<string, Cor> = {};
  for (const [pasta, cor] of Object.entries(bruto)) {
    const limpa = limparPasta(pasta);
    if (pastas.includes(limpa) && ehCor(cor)) cores[limpa] = cor;
  }
  return cores;
}

/** Entradas com caminho absoluto, números e data válidos; valores fora de 0–1 voltam pra dentro. */
function mapaDeLeitura(bruto: Record<string, unknown>): Record<string, EntradaLeitura> {
  const leitura: Record<string, EntradaLeitura> = {};
  for (const [chave, v] of Object.entries(bruto)) {
    const caminho = normalizar(chave);
    if (!ehAbsoluto(caminho) || !ehObjeto(v)) continue;
    const { posicao, progresso, ultimaLeitura } = v;
    if (!ehNumero(posicao) || !ehNumero(progresso)) continue;
    if (typeof ultimaLeitura !== "string" || Number.isNaN(Date.parse(ultimaLeitura))) continue;
    leitura[caminho] = { posicao: fracao(posicao), progresso: fracao(progresso), ultimaLeitura };
  }
  return limitarLeituras(leitura);
}

function limitarLeituras(leitura: Record<string, EntradaLeitura>): Record<string, EntradaLeitura> {
  const entradas = Object.entries(leitura);
  if (entradas.length <= MAXIMO_LEITURAS) return leitura;
  entradas.sort(([, a], [, b]) => Date.parse(b.ultimaLeitura) - Date.parse(a.ultimaLeitura));
  return Object.fromEntries(entradas.slice(0, MAXIMO_LEITURAS));
}

/** Limita a 0–1 e arredonda em 4 casas, pra config não guardar ruído da rolagem. */
function fracao(x: number): number {
  const limitado = Math.min(1, Math.max(0, Number.isFinite(x) ? x : 0));
  return Math.round(limitado * 10_000) / 10_000;
}

function ehNumero(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
