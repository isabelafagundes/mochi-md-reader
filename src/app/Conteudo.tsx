import { useEffect, useLayoutEffect, useRef } from "react";
import { resolverAncora, type Intervalo } from "../nucleo/ancora";
import type { Grifo } from "../nucleo/anotacoes";
import { envolverIntervalo, intervaloDaRange, posicaoNoTexto, rangeDoIntervalo, recortarNaRaiz, textoVisivel } from "../nucleo/dom";
import { BLOCOS_DE_TEXTO, filtrarSoGrifos, fraseEm } from "../nucleo/ferramentas";
import { ehMarkdown, resolverRelativo } from "../nucleo/caminhos";
import type { Plataforma } from "../plataforma";

export interface Selecao {
  intervalo: Intervalo;
  texto: string;
  retangulo: DOMRect;
}

/** O que aconteceu quando o botão do mouse soltou sobre o texto (as ferramentas agem aqui). */
export interface Soltura {
  /** O trecho arrastado, ou `null` num clique sem arrastar. */
  selecao: Selecao | null;
  /** Num clique sem arrastar fora de grifo e de link: a frase sob o cursor. */
  frase: Selecao | null;
  /** Grifos que o trecho arrastado toca. */
  grifosTocados: string[];
  /** Quantos cliques seguidos (2 no duplo clique). */
  cliques: number;
  /** Alt segurado: a ferramenta não age e a seleção fica como seleção comum. */
  alt: boolean;
}

export interface PosicaoDoGrifo {
  inicio: number;
  secao: string | null;
}

interface Props {
  html: string;
  /** Variáveis CSS dos ajustes de leitura (tamanho, largura, entrelinhas, fonte). */
  estilo?: Record<string, string>;
  caminho: string;
  grifos: Grifo[];
  grifoAtivo: string | null;
  plataforma: Plataforma;
  aoSelecionar: (s: Selecao | null) => void;
  aoClicarGrifo: (id: string, retangulo: DOMRect) => void;
  /** Onde cada grifo caiu no texto. Os que não aparecem no mapa são órfãos. */
  aoPosicionar: (posicoes: Map<string, PosicaoDoGrifo>) => void;
  aoAbrirMarkdown: (caminho: string) => void;
  /** Mouse solto depois de apertar dentro do texto. */
  aoSoltar?: (s: Soltura) => void;
  /** Esconde o que não tem grifo (ver `filtrarSoGrifos`). */
  soGrifos?: boolean;
}

/**
 * O documento renderizado. O HTML entra direto no DOM (já sanitizado) e os grifos são
 * aplicados por cima, envolvendo o texto em <mark>. A cada mudança o HTML é reposto do zero
 * e os grifos reaplicados, assim nunca sobra marca velha.
 */
export function Conteudo(props: Props) {
  const { html, caminho, grifos, grifoAtivo, plataforma, soGrifos = false } = props;
  const raiz = useRef<HTMLElement>(null);
  const callbacks = useRef(props);
  callbacks.current = props;

  useLayoutEffect(() => {
    const el = raiz.current!;
    el.innerHTML = html;

    for (const img of el.querySelectorAll("img")) {
      const src = img.getAttribute("src");
      if (src && !/^[a-z]+:/i.test(src)) img.src = plataforma.urlDoArquivo(resolverRelativo(caminho, src));
      img.loading = "lazy";
    }

    const texto = textoVisivel(el);
    const posicoes = new Map<string, PosicaoDoGrifo>();
    for (const g of grifos) {
      const intervalo = resolverAncora(texto, g.ancora);
      if (!intervalo) continue;
      const marcas = envolverIntervalo(el, intervalo, () => {
        const m = el.ownerDocument.createElement("mark");
        m.className = `grifo grifo--${g.cor}${g.id === grifoAtivo ? " grifo--ativo" : ""}`;
        m.dataset.grifo = g.id;
        return m;
      });
      if (marcas.length) posicoes.set(g.id, { inicio: intervalo.inicio, secao: secaoAntes(el, marcas[0]) });
    }
    if (soGrifos) filtrarSoGrifos(el);
    callbacks.current.aoPosicionar(posicoes);
  }, [html, caminho, grifos, grifoAtivo, plataforma, soGrifos]);

  // Seleção feita com mouse ou teclado.
  useEffect(() => {
    const aoMudarSelecao = () => {
      const el = raiz.current;
      callbacks.current.aoSelecionar(el && lerSelecao(el));
    };
    document.addEventListener("selectionchange", aoMudarSelecao);
    return () => document.removeEventListener("selectionchange", aoMudarSelecao);
  }, []);

  // As ferramentas agem quando o botão solta, com a seleção já completa. Só conta se o clique
  // começou no texto ou na margem em volta dele (o papel, que contém o texto): quem grifa a
  // primeira linha costuma começar o arrasto à esquerda dela. Soltar aqui depois de arrastar no
  // painel não é com elas.
  const apertouAqui = useRef(false);
  useEffect(() => {
    const aoApertar = (e: MouseEvent) => {
      const el = raiz.current;
      const alvo = e.target instanceof Node ? e.target : null;
      apertouAqui.current = e.button === 0 && !!el && !!alvo && (el.contains(alvo) || alvo.contains(el));
    };
    document.addEventListener("mousedown", aoApertar);
    return () => document.removeEventListener("mousedown", aoApertar);
  }, []);
  useEffect(() => {
    const aoSoltar = (e: MouseEvent) => {
      const el = raiz.current;
      if (!apertouAqui.current || !el || e.button !== 0) return;
      apertouAqui.current = false;
      const selecao = lerSelecao(el);
      const alvo = e.target instanceof Element ? e.target : null;
      const range = selecao && recortarNaRaiz(el, document.getSelection()!.getRangeAt(0));
      const grifosTocados = range
        ? [...new Set([...el.querySelectorAll<HTMLElement>("mark[data-grifo]")].filter((m) => range.intersectsNode(m)).map((m) => m.dataset.grifo!))]
        : [];
      const frase = !selecao && alvo && !alvo.closest("mark[data-grifo], a[href]") ? fraseSobOClique(el, alvo) : null;
      callbacks.current.aoSoltar?.({ selecao, frase, grifosTocados, cliques: e.detail, alt: e.altKey });
    };
    document.addEventListener("mouseup", aoSoltar);
    return () => document.removeEventListener("mouseup", aoSoltar);
  }, []);

  const aoClicar = (e: React.MouseEvent) => {
    const alvo = e.target as HTMLElement;

    const link = alvo.closest("a[href]");
    if (link) {
      e.preventDefault();
      const href = link.getAttribute("href")!;
      if (href.startsWith("#")) {
        raiz.current?.querySelector(`[id="${CSS.escape(decodeURIComponent(href.slice(1)))}"]`)?.scrollIntoView();
      } else if (/^(https?|mailto):/i.test(href)) {
        void plataforma.abrirLink(href);
      } else {
        const destino = resolverRelativo(caminho, href);
        if (ehMarkdown(destino)) callbacks.current.aoAbrirMarkdown(destino);
        else void plataforma.abrirCaminho(destino);
      }
      return;
    }

    const marca = alvo.closest<HTMLElement>("mark[data-grifo]");
    if (marca && document.getSelection()?.isCollapsed !== false) {
      callbacks.current.aoClicarGrifo(marca.dataset.grifo!, marca.getBoundingClientRect());
    }
  };

  return (
    <article
      ref={raiz}
      className={`leitura${soGrifos ? " leitura--so-grifos" : ""}`}
      style={props.estilo as React.CSSProperties}
      onClick={aoClicar}
    />
  );
}

/** A seleção atual, se estiver dentro do texto e tiver algo além de espaço. */
function lerSelecao(el: HTMLElement): Selecao | null {
  const sel = document.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const range = recortarNaRaiz(el, sel.getRangeAt(0));
  if (!range) return null;
  const texto = textoVisivel(el);
  const bruto = intervaloDaRange(el, range);
  const intervalo = bruto && aparar(texto, bruto);
  if (!intervalo) return null;
  return { intervalo, texto, retangulo: range.getBoundingClientRect() };
}

/** A frase do bloco clicado onde o cursor caiu, pronta pra virar grifo. */
function fraseSobOClique(el: HTMLElement, alvo: Element): Selecao | null {
  const sel = document.getSelection();
  const bloco = alvo.closest(BLOCOS_DE_TEXTO);
  if (!sel || sel.rangeCount === 0 || !bloco || !el.contains(bloco)) return null;
  const ponto = sel.getRangeAt(0);
  const texto = textoVisivel(el);
  const doBloco = el.ownerDocument.createRange();
  doBloco.selectNodeContents(bloco);
  const limites = intervaloDaRange(el, doBloco);
  const pos = posicaoNoTexto(el, ponto.startContainer, ponto.startOffset);
  if (!limites || pos === null || pos < limites.inicio || pos > limites.fim) return null;
  const frase = fraseEm(texto.slice(limites.inicio, limites.fim), pos - limites.inicio);
  if (!frase) return null;
  const intervalo = { inicio: limites.inicio + frase.inicio, fim: limites.inicio + frase.fim };
  return { intervalo, texto, retangulo: rangeDoIntervalo(el, intervalo).getBoundingClientRect() };
}

/** Tira espaços das pontas da seleção. */
function aparar(texto: string, { inicio, fim }: Intervalo): Intervalo | null {
  while (inicio < fim && /\s/.test(texto[inicio])) inicio++;
  while (fim > inicio && /\s/.test(texto[fim - 1])) fim--;
  return fim > inicio ? { inicio, fim } : null;
}

/** Título mais próximo antes do elemento, pra mostrar "Recheio" embaixo do grifo no painel. */
function secaoAntes(raiz: HTMLElement, el: HTMLElement): string | null {
  let titulo: string | null = null;
  for (const h of raiz.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    if (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) titulo = h.textContent;
    else break;
  }
  return titulo;
}
