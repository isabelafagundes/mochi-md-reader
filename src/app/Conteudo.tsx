import { useEffect, useLayoutEffect, useRef } from "react";
import { resolverAncora, type Intervalo } from "../nucleo/ancora";
import type { Grifo } from "../nucleo/anotacoes";
import { envolverIntervalo, intervaloDaRange, textoVisivel } from "../nucleo/dom";
import { ehMarkdown, resolverRelativo } from "../nucleo/caminhos";
import type { Plataforma } from "../plataforma";

export interface Selecao {
  intervalo: Intervalo;
  texto: string;
  retangulo: DOMRect;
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
}

/**
 * O documento renderizado. O HTML entra direto no DOM (já sanitizado) e os grifos são
 * aplicados por cima, envolvendo o texto em <mark>. A cada mudança o HTML é reposto do zero
 * e os grifos reaplicados, assim nunca sobra marca velha.
 */
export function Conteudo(props: Props) {
  const { html, caminho, grifos, grifoAtivo, plataforma } = props;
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
    callbacks.current.aoPosicionar(posicoes);
  }, [html, caminho, grifos, grifoAtivo, plataforma]);

  // Seleção feita com mouse ou teclado.
  useEffect(() => {
    const aoMudarSelecao = () => {
      const el = raiz.current;
      const sel = document.getSelection();
      if (!el || !sel || sel.rangeCount === 0 || sel.isCollapsed) return callbacks.current.aoSelecionar(null);
      const range = sel.getRangeAt(0);
      if (!el.contains(range.commonAncestorContainer)) return callbacks.current.aoSelecionar(null);
      const texto = textoVisivel(el);
      const bruto = intervaloDaRange(el, range);
      const intervalo = bruto && aparar(texto, bruto);
      if (!intervalo) return callbacks.current.aoSelecionar(null);
      callbacks.current.aoSelecionar({ intervalo, texto, retangulo: range.getBoundingClientRect() });
    };
    document.addEventListener("selectionchange", aoMudarSelecao);
    return () => document.removeEventListener("selectionchange", aoMudarSelecao);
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

  return <article ref={raiz} className="leitura" style={props.estilo as React.CSSProperties} onClick={aoClicar} />;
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
