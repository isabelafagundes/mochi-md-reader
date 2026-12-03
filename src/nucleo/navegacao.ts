import { estaNaPasta, pastaDaBiblioteca, type ContagemDeTag, type Leituras, type ResumoArquivo } from "./biblioteca";
import { nomeDe, pastaDe } from "./caminhos";
import { estaLido, type EntradaLeitura } from "./config";
import { normalizarTag } from "./tags";
import type { Cor } from "./cores";

/**
 * Navegação da biblioteca por diretório: a árvore das pastas, os arquivos de cada nível,
 * os filtros da tabela e a trilha até o lugar atual. Tudo calculado a partir dos resumos,
 * sem ler o disco de novo.
 */

export interface NoDePasta {
  caminho: string;
  nome: string;
  /** Subpastas que têm algum Markdown em algum nível, em ordem alfabética. */
  filhos: NoDePasta[];
  /** Arquivos nesta pasta e em todas as de baixo. */
  totalArquivos: number;
  totalGrifos: number;
}

/**
 * Uma raiz por pasta da biblioteca, na ordem da config. A raiz aparece mesmo vazia; as
 * subpastas só aparecem quando têm algum `.md` nelas ou abaixo delas.
 */
export function montarArvore(pastas: string[], arquivos: ResumoArquivo[], apelidos: Apelidos = {}): NoDePasta[] {
  return pastas.map((raiz) => {
    const no = novoNo(raiz);
    no.nome = nomeDaRaiz(raiz, apelidos);
    for (const a of arquivos) {
      if (!estaNaPasta(raiz, a.caminho)) continue;
      no.totalArquivos += 1;
      no.totalGrifos += a.totalGrifos;
      let atual = no;
      for (const parte of partesRelativas(raiz, a.pasta)) {
        const caminho = juntarCaminho(atual.caminho, parte);
        let filho = atual.filhos.find((f) => f.caminho === caminho);
        if (!filho) {
          filho = novoNo(caminho);
          atual.filhos.push(filho);
        }
        filho.totalArquivos += 1;
        filho.totalGrifos += a.totalGrifos;
        atual = filho;
      }
    }
    ordenarFilhos(no);
    return no;
  });
}

function novoNo(caminho: string): NoDePasta {
  return { caminho, nome: nomeDe(caminho) || caminho, filhos: [], totalArquivos: 0, totalGrifos: 0 };
}

function ordenarFilhos(no: NoDePasta) {
  no.filhos.sort((a, b) => compararNomes(a.nome, b.nome));
  no.filhos.forEach(ordenarFilhos);
}

/** Procura o nó do caminho em toda a árvore. */
export function acharNo(arvore: NoDePasta[], caminho: string): NoDePasta | null {
  for (const no of arvore) {
    if (no.caminho === caminho) return no;
    if (estaNaPasta(no.caminho, caminho)) {
      const achado = acharNo(no.filhos, caminho);
      if (achado) return achado;
    }
  }
  return null;
}

/** Os arquivos que estão direto na pasta, sem os das subpastas. */
export function arquivosDiretos(arquivos: ResumoArquivo[], pasta: string): ResumoArquivo[] {
  return arquivos.filter((a) => a.pasta === pasta);
}

/** Os arquivos da pasta e de todas as subpastas. */
export function arquivosAbaixo(arquivos: ResumoArquivo[], pasta: string): ResumoArquivo[] {
  return arquivos.filter((a) => estaNaPasta(pasta, a.caminho));
}

/** `relativo("/n/a", "/n/a/b/c")` → `"b/c"`. O próprio caminho (ou um de fora) dá `""`. */
export function relativo(base: string, caminho: string): string {
  return partesRelativas(base, caminho).join("/");
}

function partesRelativas(base: string, caminho: string): string[] {
  if (!estaNaPasta(base, caminho)) return [];
  return caminho.slice(base === "/" ? 1 : base.length + 1).split("/").filter(Boolean);
}

function juntarCaminho(pasta: string, nome: string): string {
  return pasta === "/" ? `/${nome}` : `${pasta}/${nome}`;
}

/**
 * Onde o arquivo está, a partir da pasta da biblioteca: `"estudos / rust"`. Arquivo fora das
 * pastas da biblioteca mostra a pasta dele.
 */
export function localDoArquivo(caminho: string, pastas: string[], apelidos: Apelidos = {}): string {
  const pasta = pastaDe(caminho);
  const raiz = pastaDaBiblioteca(caminho, pastas);
  if (!raiz) return nomeDe(pasta) || pasta;
  return [nomeDaRaiz(raiz, apelidos), ...partesRelativas(raiz, pasta)].join(" / ");
}

/** Pasta da biblioteca → apelido dado pelo usuário (vem da config). */
export type Apelidos = Record<string, string>;

/** Como uma pasta da biblioteca aparece: o apelido, se houver, ou o nome dela no disco. */
export function nomeDaRaiz(raiz: string, apelidos: Apelidos = {}): string {
  return apelidos[raiz] || nomeDe(raiz) || raiz;
}

/** Subpasta do arquivo em relação à pasta mostrada, `"docs / api"`, ou `""` quando está direto nela. */
export function subpastaDoArquivo(arquivo: ResumoArquivo, pasta: string): string {
  return partesRelativas(pasta, arquivo.pasta).join(" / ");
}

export interface PassoDaTrilha {
  nome: string;
  /** `null` é a raiz, a biblioteca inteira. */
  caminho: string | null;
}

/** Biblioteca → pasta da biblioteca → subpastas até o lugar. Lugar fora da biblioteca dá só a raiz. */
export function trilha(lugar: string | null, pastas: string[], apelidos: Apelidos = {}): PassoDaTrilha[] {
  const passos: PassoDaTrilha[] = [{ nome: "Biblioteca", caminho: null }];
  if (lugar === null) return passos;
  const raiz = pastas.includes(lugar) ? lugar : pastaDaBiblioteca(`${lugar}/`, pastas);
  if (!raiz) return passos;
  passos.push({ nome: nomeDaRaiz(raiz, apelidos), caminho: raiz });
  let atual = raiz;
  for (const parte of partesRelativas(raiz, lugar)) {
    atual = juntarCaminho(atual, parte);
    passos.push({ nome: parte, caminho: atual });
  }
  return passos;
}

/** Um nível acima: da pasta da biblioteca volta pra raiz; na raiz fica na raiz. */
export function nivelAcima(lugar: string | null, pastas: string[]): string | null {
  const passos = trilha(lugar, pastas);
  return passos.length >= 2 ? passos[passos.length - 2].caminho : null;
}

/** Os caminhos que precisam estar abertos na árvore pra mostrar o lugar (ele incluso). */
export function ancestrais(lugar: string | null, pastas: string[]): string[] {
  return trilha(lugar, pastas).flatMap((p) => (p.caminho === null ? [] : [p.caminho]));
}

// ---------- Filtros e ordem da tabela ----------

export type EstadoDeLeitura = "nao-lido" | "em-andamento" | "lido";
export type FiltroDeLeitura = "todos" | EstadoDeLeitura;
export type Ordem = "nome" | "modificacao" | "leitura";

export interface Filtros {
  comGrifos: boolean;
  leitura: FiltroDeLeitura;
  /** Só arquivos com algum grifo desta cor. */
  cor?: Cor | null;
}

/** Nunca aberto ou parado no topo é não lido; a partir de `LIMITE_LIDO`, lido. */
export function estadoDeLeitura(entrada: EntradaLeitura | undefined): EstadoDeLeitura {
  if (estaLido(entrada)) return "lido";
  return (entrada?.progresso ?? 0) > 0 ? "em-andamento" : "nao-lido";
}

export function filtrarArquivos(arquivos: ResumoArquivo[], filtros: Filtros, leitura: Leituras): ResumoArquivo[] {
  return arquivos.filter(
    (a) =>
      (!filtros.comGrifos || a.totalGrifos > 0) &&
      (!filtros.cor || a.grifosPorCor[filtros.cor] > 0) &&
      (filtros.leitura === "todos" || estadoDeLeitura(leitura[a.caminho]) === filtros.leitura),
  );
}

/**
 * Nome: pelo título, com números em ordem natural. Modificação: o mais recente primeiro.
 * Última leitura: o lido mais recentemente primeiro, e os nunca abertos no fim, por nome.
 */
export function ordenarArquivos(arquivos: ResumoArquivo[], ordem: Ordem, leitura: Leituras): ResumoArquivo[] {
  const porNome = (a: ResumoArquivo, b: ResumoArquivo) => compararNomes(a.titulo, b.titulo) || a.caminho.localeCompare(b.caminho);
  const lidoEm = (a: ResumoArquivo) => {
    const e = leitura[a.caminho];
    return e ? Date.parse(e.ultimaLeitura) : -Infinity;
  };
  const copia = [...arquivos];
  if (ordem === "nome") return copia.sort(porNome);
  if (ordem === "modificacao") return copia.sort((a, b) => b.modificadoEm - a.modificadoEm || porNome(a, b));
  return copia.sort((a, b) => {
    const qa = lidoEm(a);
    const qb = lidoEm(b);
    if (qa === qb) return porNome(a, b);
    return qb > qa ? 1 : -1;
  });
}

/** Só os já abertos, do lido mais recentemente pro mais antigo, até `limite`. */
export function continuarLendo(arquivos: ResumoArquivo[], leitura: Leituras, limite = 8): ResumoArquivo[] {
  return ordenarArquivos(
    arquivos.filter((a) => leitura[a.caminho]),
    "leitura",
    leitura,
  ).slice(0, limite);
}

/**
 * Arquivos abertos fora das pastas da biblioteca (pelo "Abrir arquivo", arrastando ou pelo
 * sistema), dos lidos mais recentemente pros mais antigos. Saem da config de leitura.
 */
export function arquivosAvulsos(leitura: Leituras, pastas: string[], limite = 6): { caminho: string; ultimaLeitura: string }[] {
  return Object.entries(leitura)
    .filter(([caminho]) => pastaDaBiblioteca(caminho, pastas) === null)
    .map(([caminho, e]) => ({ caminho, ultimaLeitura: e.ultimaLeitura }))
    .sort((a, b) => Date.parse(b.ultimaLeitura) - Date.parse(a.ultimaLeitura))
    .slice(0, limite);
}

/** Tags dos arquivos, das mais usadas pras menos; empate em ordem alfabética. */
export function tagsPorUso(arquivos: ResumoArquivo[]): ContagemDeTag[] {
  const contagem = new Map<string, number>();
  for (const a of arquivos) {
    const nomes = new Set([...a.tags.map((t) => t.nome), ...a.tagsDosGrifos.map((t) => t.nome)]);
    for (const n of nomes) contagem.set(n, (contagem.get(n) ?? 0) + 1);
  }
  return [...contagem]
    .map(([nome, n]) => ({ nome, arquivos: n }))
    .sort((a, b) => b.arquivos - a.arquivos || a.nome.localeCompare(b.nome));
}

/**
 * Tags cujo nome contém o que foi digitado no "Filtrar tags" da lateral. A consulta passa pela
 * mesma normalização das tags (`#Reforma Trib` acha `reforma-tributaria`); vazia devolve todas.
 */
export function filtrarTags(tags: ContagemDeTag[], consulta: string): ContagemDeTag[] {
  const alvo = normalizarTag(consulta);
  return alvo ? tags.filter((t) => t.nome.includes(alvo)) : tags;
}

function compararNomes(a: string, b: string): number {
  return a.localeCompare(b, "pt-BR", { numeric: true, sensitivity: "base" });
}

// ---------- Estado da tela ----------

/** Onde a biblioteca está e como a tabela está filtrada. Vive no App, não na config. */
export interface VistaDaBiblioteca {
  /** Pasta mostrada; `null` é a raiz. */
  lugar: string | null;
  tag: string | null;
  /** Cor de grifo que filtra o centro, escolhida no painel da direita. */
  cor: Cor | null;
  incluirSubpastas: boolean;
  comGrifos: boolean;
  leitura: FiltroDeLeitura;
  ordem: Ordem;
  /** Lista mostrada na lateral: a árvore de pastas ou as tags. */
  abaLateral: AbaLateral;
}

export type AbaLateral = "pastas" | "tags";

export function vistaInicial(): VistaDaBiblioteca {
  return { lugar: null, tag: null, cor: null, incluirSubpastas: false, comGrifos: false, leitura: "todos", ordem: "nome", abaLateral: "pastas" };
}
