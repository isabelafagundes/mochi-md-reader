import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { buscarNoTexto } from "../nucleo/busca";
import { rangesDosIntervalos, textoVisivel } from "../nucleo/dom";

interface Props {
  /** O papel que rola; o texto é o `.leitura` dentro dele. */
  papel: RefObject<HTMLDivElement | null>;
  campo: RefObject<HTMLInputElement | null>;
  consultaInicial: string;
  aoMudarConsulta: (consulta: string) => void;
  aoFechar: () => void;
}

const TODAS = "busca";
const ATUAL = "busca-atual";

/** O navegador tem a CSS Custom Highlight API? Sem ela, a ocorrência atual vira seleção. */
function temHighlights(): boolean {
  return typeof CSS !== "undefined" && !!(CSS as { highlights?: HighlightRegistry }).highlights && typeof Highlight === "function";
}

/**
 * Barra de busca do cabeçalho da leitura (Ctrl+F). As ocorrências são pintadas com a CSS
 * Custom Highlight API, sem tocar no DOM, porque o texto já tem as <mark> dos grifos e o
 * Conteudo refaz esse DOM a cada mudança.
 */
export function BuscaNoDocumento({ papel, campo, consultaInicial, aoMudarConsulta, aoFechar }: Props) {
  const [consulta, setConsulta] = useState(consultaInicial);
  const [ocorrencias, setOcorrencias] = useState<Range[]>([]);
  const [atual, setAtual] = useState(0);
  // A próxima pintura rola até a ocorrência atual? Sim ao digitar e navegar, não quando o
  // texto muda por baixo (grifo novo, recarga do disco).
  const rolar = useRef(false);
  const consultaAtual = useRef(consulta);
  consultaAtual.current = consulta;

  const procurar = useCallback((): Range[] => {
    const raiz = papel.current?.querySelector<HTMLElement>(".leitura");
    if (!raiz) return [];
    return rangesDosIntervalos(raiz, buscarNoTexto(textoVisivel(raiz), consultaAtual.current));
  }, [papel]);

  // Consulta nova: começa na primeira ocorrência da parte visível pra baixo, como no navegador.
  useLayoutEffect(() => {
    const achadas = procurar();
    const topo = papel.current?.getBoundingClientRect().top ?? 0;
    const primeira = achadas.findIndex((r) => r.getBoundingClientRect().bottom >= topo);
    rolar.current = true;
    setOcorrencias(achadas);
    setAtual(Math.max(0, primeira));
  }, [consulta, procurar, papel]);

  // O texto mudou (grifo criado ou apagado, arquivo recarregado): refaz as Ranges e mantém a posição.
  useEffect(() => {
    const el = papel.current;
    if (!el) return;
    const observador = new MutationObserver(() => {
      const achadas = procurar();
      setOcorrencias(achadas);
      setAtual((a) => Math.min(a, Math.max(0, achadas.length - 1)));
    });
    observador.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observador.disconnect();
  }, [papel, procurar]);

  // Pinta as ocorrências e leva a atual pro centro do papel.
  useEffect(() => {
    const range = ocorrencias[atual];
    if (temHighlights()) {
      const todas = new Highlight(...ocorrencias);
      const destaque = new Highlight(...(range ? [range] : []));
      destaque.priority = 1;
      CSS.highlights.set(TODAS, todas);
      CSS.highlights.set(ATUAL, destaque);
    } else if (range) {
      const sel = document.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    if (rolar.current && range) centralizar(papel.current, range);
    rolar.current = false;
  }, [ocorrencias, atual, papel]);

  useEffect(
    () => () => {
      if (temHighlights()) {
        CSS.highlights.delete(TODAS);
        CSS.highlights.delete(ATUAL);
      }
    },
    [],
  );

  const ir = (passo: 1 | -1) => {
    if (!ocorrencias.length) return;
    rolar.current = true;
    setAtual((a) => (a + passo + ocorrencias.length) % ocorrencias.length);
  };

  const aoTeclar = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      ir(e.shiftKey ? -1 : 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      aoFechar();
    }
  };

  const temConsulta = consulta.trim() !== "";
  const total = ocorrencias.length;

  return (
    <div className="busca-doc" role="search">
      <Search className="busca-doc__icone" size={16} strokeWidth={1.5} aria-hidden />
      <input
        ref={campo}
        className="busca-doc__campo"
        type="search"
        value={consulta}
        placeholder="Buscar no texto"
        aria-label="Buscar no texto"
        spellCheck={false}
        autoComplete="off"
        enterKeyHint="search"
        onChange={(e) => {
          setConsulta(e.target.value);
          aoMudarConsulta(e.target.value);
        }}
        onKeyDown={aoTeclar}
      />
      <span className={`busca-doc__contador${temConsulta && total === 0 ? " busca-doc__contador--nada" : ""}`} aria-live="polite">
        {temConsulta ? `${total ? atual + 1 : 0} de ${total}` : ""}
      </span>
      <span className="busca-doc__divisor" aria-hidden />
      <button className="botao-icone busca-doc__botao" onClick={() => ir(-1)} disabled={total === 0} aria-label="Anterior" title="Anterior · Shift+Enter">
        <ChevronUp size={16} strokeWidth={1.5} />
      </button>
      <button className="botao-icone busca-doc__botao" onClick={() => ir(1)} disabled={total === 0} aria-label="Próxima" title="Próxima · Enter">
        <ChevronDown size={16} strokeWidth={1.5} />
      </button>
      <button className="botao-icone busca-doc__botao" onClick={aoFechar} aria-label="Fechar a busca" title="Fechar · Esc">
        <X size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}

/** Rola o papel pra ocorrência ficar no meio da altura visível. */
function centralizar(papel: HTMLElement | null, range: Range) {
  if (!papel) return;
  const r = range.getBoundingClientRect();
  const p = papel.getBoundingClientRect();
  papel.scrollTo({ top: papel.scrollTop + (r.top - p.top) - (papel.clientHeight - r.height) / 2 });
}
