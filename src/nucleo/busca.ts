import type { Intervalo } from "./ancora";
import type { ResumoArquivo } from "./biblioteca";
import { nomeDe } from "./caminhos";

/**
 * Busca sem diferenciar maiúsculas nem acentos: "feijao" acha "Feijão".
 *
 * A normalização troca cada caractere por exatamente um, então uma posição no texto
 * normalizado vale no original. É o que deixa a busca no documento usar as mesmas posições
 * do texto visível que os grifos usam.
 */

const cache = new Map<string, string>();

function normalizarCaractere(ch: string): string {
  const pronto = cache.get(ch);
  if (pronto !== undefined) return pronto;
  // Tira o acento (decompõe e descarta as marcas) e passa pra minúscula. Se o resultado não
  // tiver exatamente um caractere (marca solta, "İ" que vira dois), fica o original em minúscula
  // ou o próprio original, pra não deslocar as posições.
  const semAcento = ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const minuscula = ch.toLowerCase();
  const final = semAcento.length === 1 ? semAcento : minuscula.length === 1 ? minuscula : ch;
  cache.set(ch, final);
  return final;
}

/** Minúsculas e sem acento, com o mesmo comprimento do original (posição por posição). */
export function normalizarParaBusca(texto: string): string {
  let saida = "";
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    saida += ch < "\u0080" ? ch.toLowerCase() : normalizarCaractere(ch);
  }
  return saida;
}

/** Todas as ocorrências da consulta no texto, sem sobreposição. Consulta vazia ou só de espaço não acha nada. */
export function buscarNoTexto(texto: string, consulta: string): Intervalo[] {
  if (!consulta.trim()) return [];
  const agulha = normalizarParaBusca(consulta);
  const palheiro = normalizarParaBusca(texto);
  const achados: Intervalo[] = [];
  for (let i = palheiro.indexOf(agulha); i !== -1; i = palheiro.indexOf(agulha, i + agulha.length)) {
    achados.push({ inicio: i, fim: i + agulha.length });
  }
  return achados;
}

export function contem(texto: string, consulta: string): boolean {
  return consulta.trim() !== "" && normalizarParaBusca(texto).includes(normalizarParaBusca(consulta));
}

/** Texto em pedaços, marcando os que batem com a consulta. Pra destacar o termo na tela. */
export function partesDestacadas(texto: string, consulta: string): { texto: string; destaque: boolean }[] {
  const partes: { texto: string; destaque: boolean }[] = [];
  let pos = 0;
  for (const { inicio, fim } of buscarNoTexto(texto, consulta)) {
    if (inicio > pos) partes.push({ texto: texto.slice(pos, inicio), destaque: false });
    partes.push({ texto: texto.slice(inicio, fim), destaque: true });
    pos = fim;
  }
  if (pos < texto.length || partes.length === 0) partes.push({ texto: texto.slice(pos), destaque: false });
  return partes;
}

/**
 * Um pedaço do texto em volta da primeira ocorrência, numa linha só, com reticências onde
 * cortou. Notas longas cabem na linha do resultado sem esconder o termo.
 */
export function recortarEmVolta(texto: string, consulta: string, antes = 24, total = 80): string {
  const linha = texto.replace(/\s+/g, " ").trim();
  if (linha.length <= total) return linha;
  const achado = buscarNoTexto(linha, consulta)[0];
  let inicio = achado ? Math.max(0, achado.inicio - antes) : 0;
  // Começa numa palavra inteira quando dá.
  if (inicio > 0) {
    const espaco = linha.indexOf(" ", inicio);
    if (espaco !== -1 && (!achado || espaco < achado.inicio)) inicio = espaco + 1;
  }
  const fim = Math.min(linha.length, inicio + total);
  return `${inicio > 0 ? "…" : ""}${linha.slice(inicio, fim).trim()}${fim < linha.length ? "…" : ""}`;
}

// ---------- Biblioteca ----------

export type TipoDeMotivo = "titulo" | "nome" | "secao" | "tag" | "nota";

export interface Motivo {
  tipo: TipoDeMotivo;
  /** O que bateu: o título, o nome do arquivo, o título da seção, a tag ou a nota. */
  texto: string;
  /** Só nas notas: o trecho grifado a que a nota pertence. */
  trecho?: string;
}

export interface ResultadoDaBusca {
  arquivo: ResumoArquivo;
  /** Por que o arquivo apareceu, do motivo mais forte pro mais fraco. */
  motivos: Motivo[];
}

/** Peso de cada motivo. Título e nome do arquivo vêm antes de seção, tag e nota. */
const PESO: Record<TipoDeMotivo, number> = { titulo: 4, nome: 3, secao: 2, tag: 1, nota: 1 };

export const ROTULO_DO_MOTIVO: Record<TipoDeMotivo, string> = {
  titulo: "Título",
  nome: "Arquivo",
  secao: "Seção",
  tag: "Tag",
  nota: "Nota",
};

/**
 * Arquivos em que a consulta aparece no nome, no título, num título de seção, numa tag ou
 * na nota de um grifo. Os mais relevantes primeiro; entre iguais, a ordem de entrada.
 * Não olha o texto completo dos arquivos.
 */
export function buscarNaBiblioteca(resumos: ResumoArquivo[], consulta: string): ResultadoDaBusca[] {
  if (!consulta.trim()) return [];
  const bate = (texto: string) => contem(texto, consulta);
  const resultados = resumos.flatMap((arquivo, ordem) => {
    const motivos: Motivo[] = [];
    const titulo = normalizarParaBusca(arquivo.titulo.trim());

    if (bate(arquivo.titulo)) motivos.push({ tipo: "titulo", texto: arquivo.titulo });
    // O nome do arquivo só conta quando o título não bateu: "daifuku-de-morango.md" ao lado
    // de "Daifuku de morango" não diz nada novo.
    const nome = nomeDe(arquivo.caminho);
    if (!motivos.length && bate(nome)) motivos.push({ tipo: "nome", texto: nome });

    const vistas = new Set([titulo]);
    for (const secao of arquivo.secoes) {
      const chave = normalizarParaBusca(secao.trim());
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      if (bate(secao)) motivos.push({ tipo: "secao", texto: secao });
    }

    const tags = new Set([...arquivo.tags.map((t) => t.nome), ...arquivo.tagsDosGrifos.map((t) => t.nome)]);
    for (const tag of tags) if (bate(tag)) motivos.push({ tipo: "tag", texto: tag });

    for (const { nota, trecho } of arquivo.notas) if (bate(nota)) motivos.push({ tipo: "nota", texto: nota, trecho });

    return motivos.length ? [{ arquivo, motivos, peso: Math.max(...motivos.map((m) => PESO[m.tipo])), ordem }] : [];
  });
  resultados.sort((a, b) => b.peso - a.peso || a.ordem - b.ordem);
  return resultados.map(({ arquivo, motivos }) => ({ arquivo, motivos }));
}
