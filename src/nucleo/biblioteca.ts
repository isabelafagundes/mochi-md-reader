import type { Anotacoes } from "./anotacoes";
import { nomeDe, pastaDe } from "./caminhos";
import { estaLido, type EntradaLeitura } from "./config";
import { CORES, type Cor } from "./cores";
import { lerFrontmatter, tagsDe } from "./frontmatter";
import { juntarTags, normalizarTag, type TagDoDocumento } from "./tags";

/**
 * Resumo dos arquivos pra tela da biblioteca. Lê só o frontmatter e as linhas de título do
 * Markdown, sem passar pelo unified, porque a biblioteca abre dezenas de arquivos.
 */

export interface Cabecalho {
  titulo: string | null;
  tags: string[];
  /** Todos os títulos (`#` a `######`) fora de blocos de código, na ordem, sem a marcação inline. */
  secoes: string[];
}

export interface NotaDeGrifo {
  nota: string;
  /** O trecho grifado a que a nota pertence. */
  trecho: string;
}

export type GrifosPorCor = Record<Cor, number>;

export interface ResumoArquivo {
  caminho: string;
  /** Pasta onde o arquivo está (não a pasta da biblioteca, que pode ser uma acima). */
  pasta: string;
  titulo: string;
  tags: TagDoDocumento[];
  /** Títulos de seção do documento, pra busca. */
  secoes: string[];
  /** Grifos com nota, pra busca. */
  notas: NotaDeGrifo[];
  grifosPorCor: GrifosPorCor;
  totalGrifos: number;
  /** Tags usadas nos grifos, com quantos grifos têm cada uma. */
  tagsDosGrifos: { nome: string; grifos: number }[];
  modificadoEm: number;
}

export interface ContagemDeTag {
  nome: string;
  /** Quantos arquivos têm a tag, no documento ou em algum grifo. */
  arquivos: number;
}

export interface ResumoPasta {
  pasta: string;
  totalArquivos: number;
  grifosPorCor: GrifosPorCor;
  totalGrifos: number;
  tags: ContagemDeTag[];
}

export interface ResultadoDoFiltro {
  arquivo: ResumoArquivo;
  noDocumento: boolean;
  emGrifos: number;
}

const FRONTMATTER = /^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/;
const CERCA = /^ {0,3}(`{3,}|~{3,})/;
const TITULO = /^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;

export function lerCabecalho(fonte: string): Cabecalho {
  const fm = FRONTMATTER.exec(fonte);
  const dados = fm ? lerFrontmatter(fm[1]) : {};
  const corpo = fm ? fonte.slice(fm[0].length) : fonte;
  const tituloFm = typeof dados.title === "string" && dados.title.trim() ? dados.title.trim() : null;
  const titulos = titulosDoCorpo(corpo);
  const primeiro = titulos.find((t) => t.nivel === 1)?.texto ?? null;
  return { titulo: tituloFm ?? primeiro, tags: tagsDe(dados.tags), secoes: titulos.map((t) => t.texto) };
}

/** Linhas `#` a `######` fora de bloco de código cercado, sem a marcação inline. */
function titulosDoCorpo(corpo: string): { nivel: number; texto: string }[] {
  const titulos: { nivel: number; texto: string }[] = [];
  let cerca: string | null = null;
  for (const linha of corpo.split(/\r?\n/)) {
    const abre = CERCA.exec(linha);
    if (cerca) {
      if (abre && abre[1][0] === cerca[0] && abre[1].length >= cerca.length) cerca = null;
      continue;
    }
    if (abre) {
      cerca = abre[1];
      continue;
    }
    const t = TITULO.exec(linha);
    if (t) {
      const texto = textoSemMarcacao(t[2]);
      if (texto) titulos.push({ nivel: t[1].length, texto });
    }
  }
  return titulos;
}

function textoSemMarcacao(md: string): string {
  return md
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/(\*\*|__|\*|_|~~|`)/g, "")
    .trim();
}

export function grifosVazios(): GrifosPorCor {
  return { amarelo: 0, rosa: 0, verde: 0, azul: 0, lilas: 0 };
}

export function resumirArquivo(caminho: string, fonte: string, anotacoes: Anotacoes | null, modificadoEm = 0): ResumoArquivo {
  const cabecalho = lerCabecalho(fonte);
  const grifos = anotacoes?.grifos ?? [];
  const grifosPorCor = grifosVazios();
  const porTag = new Map<string, number>();
  for (const g of grifos) {
    grifosPorCor[g.cor] += 1;
    for (const t of new Set(g.tags.map(normalizarTag).filter(Boolean))) porTag.set(t, (porTag.get(t) ?? 0) + 1);
  }
  return {
    caminho,
    pasta: pastaDe(caminho),
    titulo: cabecalho.titulo ?? nomeDe(caminho).replace(/\.(md|markdown)$/i, ""),
    tags: juntarTags(cabecalho.tags, anotacoes?.tags ?? []),
    secoes: cabecalho.secoes,
    notas: grifos.filter((g) => g.nota.trim()).map((g) => ({ nota: g.nota.trim(), trecho: g.ancora.exato })),
    grifosPorCor,
    totalGrifos: grifos.length,
    tagsDosGrifos: [...porTag].map(([nome, n]) => ({ nome, grifos: n })).sort((a, b) => a.nome.localeCompare(b.nome)),
    modificadoEm,
  };
}

/** O arquivo está dentro da pasta (em qualquer nível)? */
export function estaNaPasta(pasta: string, caminho: string): boolean {
  return caminho.startsWith(pasta === "/" ? "/" : `${pasta}/`);
}

/** Todas as tags dos arquivos (documento e grifos), com quantos arquivos têm cada uma, em ordem alfabética. */
export function contarTags(arquivos: ResumoArquivo[]): ContagemDeTag[] {
  const contagem = new Map<string, number>();
  for (const a of arquivos) {
    const nomes = new Set([...a.tags.map((t) => t.nome), ...a.tagsDosGrifos.map((t) => t.nome)]);
    for (const n of nomes) contagem.set(n, (contagem.get(n) ?? 0) + 1);
  }
  return [...contagem].map(([nome, n]) => ({ nome, arquivos: n })).sort((a, b) => a.nome.localeCompare(b.nome));
}

export function resumirPasta(pasta: string, arquivos: ResumoArquivo[]): ResumoPasta {
  const daPasta = arquivos.filter((a) => estaNaPasta(pasta, a.caminho));
  const grifosPorCor = grifosVazios();
  for (const a of daPasta) for (const c of CORES) grifosPorCor[c] += a.grifosPorCor[c];
  return {
    pasta,
    totalArquivos: daPasta.length,
    grifosPorCor,
    totalGrifos: daPasta.reduce((s, a) => s + a.totalGrifos, 0),
    tags: contarTags(daPasta),
  };
}

/** A cor mais usada, pra folha grifada do cartão da pasta. Sem grifos, amarelo. */
export function corPredominante(grifos: GrifosPorCor): Cor {
  return CORES.reduce((melhor, c) => (grifos[c] > grifos[melhor] ? c : melhor), CORES[0]);
}

/** Arquivos com a tag no documento ou em algum grifo, na ordem em que vieram. */
export function filtrarPorTag(arquivos: ResumoArquivo[], tag: string): ResultadoDoFiltro[] {
  const nome = normalizarTag(tag);
  return arquivos.flatMap((arquivo) => {
    const noDocumento = arquivo.tags.some((t) => t.nome === nome);
    const emGrifos = arquivo.tagsDosGrifos.find((t) => t.nome === nome)?.grifos ?? 0;
    return noDocumento || emGrifos > 0 ? [{ arquivo, noDocumento, emGrifos }] : [];
  });
}

/** "no documento", "em 2 grifos" ou "no documento e em 1 grifo". */
export function descreverOrigem(r: Pick<ResultadoDoFiltro, "noDocumento" | "emGrifos">): string {
  const partes: string[] = [];
  if (r.noDocumento) partes.push("no documento");
  if (r.emGrifos > 0) partes.push(r.emGrifos === 1 ? "em 1 grifo" : `em ${r.emGrifos} grifos`);
  return partes.join(" e ");
}

export function ordenarPorModificacao(arquivos: ResumoArquivo[]): ResumoArquivo[] {
  return [...arquivos].sort((a, b) => b.modificadoEm - a.modificadoEm || a.titulo.localeCompare(b.titulo));
}

export type Leituras = Record<string, EntradaLeitura>;

/**
 * Ordem de "Continuar lendo": primeiro os já abertos, da leitura mais recente pra mais antiga;
 * depois os nunca abertos, do mais modificado pro menos.
 */
export function ordenarParaContinuar(arquivos: ResumoArquivo[], leitura: Leituras): ResumoArquivo[] {
  const quando = (a: ResumoArquivo) => {
    const e = leitura[a.caminho];
    return e ? Date.parse(e.ultimaLeitura) : null;
  };
  const abertos = arquivos.filter((a) => quando(a) !== null);
  const nuncaAbertos = arquivos.filter((a) => quando(a) === null);
  abertos.sort((a, b) => quando(b)! - quando(a)! || a.titulo.localeCompare(b.titulo));
  return [...abertos, ...ordenarPorModificacao(nuncaAbertos)];
}

/** Quantos arquivos da pasta (em qualquer nível) já foram lidos até o fim. */
export function contarLidos(pasta: string, arquivos: ResumoArquivo[], leitura: Leituras): number {
  return arquivos.filter((a) => estaNaPasta(pasta, a.caminho) && estaLido(leitura[a.caminho])).length;
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "hoje", "ontem", "17 nov" ou, de outro ano, "17 nov 2025". */
export function formatarData(ms: number, agora: Date = new Date()): string {
  if (!ms) return "";
  const d = new Date(ms);
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diferenca = Math.round((dia(agora) - dia(d)) / 86_400_000);
  if (diferenca === 0) return "hoje";
  if (diferenca === 1) return "ontem";
  const curta = `${d.getDate()} ${MESES[d.getMonth()]}`;
  return d.getFullYear() === agora.getFullYear() ? curta : `${curta} ${d.getFullYear()}`;
}

/** "1 arquivo", "3 arquivos". */
export function plural(n: number, singular: string, pluralizado = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : pluralizado}`;
}

/** A pasta da biblioteca que contém o arquivo. Com pastas aninhadas, a mais funda. */
export function pastaDaBiblioteca(caminho: string, pastas: string[]): string | null {
  return pastas.filter((p) => estaNaPasta(p, caminho)).sort((a, b) => b.length - a.length)[0] ?? null;
}
