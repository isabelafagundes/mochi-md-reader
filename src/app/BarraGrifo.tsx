import { Check, NotebookPen, Quote, Tag, Trash2 } from "lucide-react";
import { CORES, NOME_DA_COR, type Cor } from "../nucleo/cores";

interface Props {
  retangulo: DOMRect;
  /** Cor atual quando é um grifo que já existe. */
  corAtual?: Cor;
  aoEscolherCor: (cor: Cor) => void;
  aoTag: () => void;
  aoNota: () => void;
  /** Copia o trecho como citação em Markdown. */
  aoCitar: () => void;
  /** Acabou de copiar: o botão mostra "Copiado" por um instante. */
  citado: boolean;
  aoApagar?: () => void;
}

const ALTURA = 40;
const FOLGA = 10;

/** Pílula escura sobre a seleção (ou sobre o grifo clicado). Os números são os atalhos 1 a 5. */
export function BarraGrifo({ retangulo, corAtual, aoEscolherCor, aoTag, aoNota, aoCitar, citado, aoApagar }: Props) {
  // Acima do trecho; se não couber (perto do topo), embaixo.
  const acima = retangulo.top - ALTURA - FOLGA;
  const top = acima > 64 ? acima : retangulo.bottom + FOLGA;
  const left = Math.max(12, Math.min(retangulo.left - 8, window.innerWidth - 440));

  // mousedown com preventDefault: clicar na barra não desfaz a seleção do texto.
  const manter = (e: React.MouseEvent) => e.preventDefault();

  return (
    <div className="barra-grifo" style={{ top, left }} onMouseDown={manter} role="toolbar" aria-label="Grifar">
      {CORES.map((cor, i) => (
        <button
          key={cor}
          className={`cor cor--${cor}`}
          aria-pressed={cor === corAtual}
          aria-label={`${NOME_DA_COR[cor]} (${i + 1})`}
          title={`${NOME_DA_COR[cor]} · tecla ${i + 1}`}
          onClick={() => aoEscolherCor(cor)}
        >
          {i + 1}
        </button>
      ))}
      <span className="barra-grifo__divisor" />
      <button className="barra-grifo__acao" onClick={aoTag}>
        <Tag size={15} strokeWidth={1.5} /> Tag
      </button>
      <button className="barra-grifo__acao" onClick={aoNota}>
        <NotebookPen size={15} strokeWidth={1.5} /> Nota
      </button>
      <button className="barra-grifo__acao" onClick={aoCitar} title="Copiar como citação em Markdown · Ctrl+Shift+C">
        {citado ? (
          <>
            <Check size={15} strokeWidth={1.5} /> <span role="status">Copiado</span>
          </>
        ) : (
          <>
            <Quote size={15} strokeWidth={1.5} /> Citar
          </>
        )}
      </button>
      {aoApagar && (
        <button className="barra-grifo__acao" onClick={aoApagar} aria-label="Apagar grifo" title="Apagar grifo · Delete">
          <Trash2 size={15} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
