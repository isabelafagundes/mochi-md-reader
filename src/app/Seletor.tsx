import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

interface Props<T extends string> {
  valor: T;
  opcoes: readonly (readonly [T, string])[];
  aoMudar: (valor: T) => void;
  /** Nome acessível do botão, quando não há um <label> visível ligado a ele. */
  rotulo?: string;
  id?: string;
}

/**
 * Menu de escolha com a cara do app, no lugar do <select>, que no Linux abre a lista nativa do
 * GTK. Teclado: setas, Home/End, Enter ou Espaço escolhem, Esc e Tab fecham.
 */
export function Seletor<T extends string>({ valor, opcoes, aoMudar, rotulo, id }: Props<T>) {
  const [aberto, setAberto] = useState(false);
  const [destaque, setDestaque] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const idLista = useId();
  const atual = opcoes.find(([v]) => v === valor)?.[1] ?? "";

  const abrir = () => {
    setDestaque(Math.max(0, opcoes.findIndex(([v]) => v === valor)));
    setAberto(true);
  };
  const fechar = (devolverFoco = true) => {
    setAberto(false);
    if (devolverFoco) botao.current?.focus();
  };
  const escolher = (i: number) => {
    aoMudar(opcoes[i][0]);
    fechar();
  };

  // Clicar fora fecha sem roubar o foco de onde o clique caiu.
  useEffect(() => {
    if (!aberto) return;
    const aoClicar = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) fechar(false);
    };
    document.addEventListener("pointerdown", aoClicar);
    return () => document.removeEventListener("pointerdown", aoClicar);
  }, [aberto]);

  const aoTeclar = (e: KeyboardEvent) => {
    if (!aberto) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        abrir();
      }
      return;
    }
    const ultimo = opcoes.length - 1;
    const mover: Record<string, number> = {
      ArrowDown: Math.min(ultimo, destaque + 1),
      ArrowUp: Math.max(0, destaque - 1),
      Home: 0,
      End: ultimo,
    };
    if (e.key in mover) {
      e.preventDefault();
      setDestaque(mover[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      escolher(destaque);
    } else if (e.key === "Escape") {
      // Não deixa o Esc chegar na biblioteca, que limparia o filtro de tag.
      e.preventDefault();
      e.stopPropagation();
      fechar();
    } else if (e.key === "Tab") {
      fechar(false);
    }
  };

  return (
    <div className="seletor" ref={raiz}>
      <button
        ref={botao}
        id={id}
        type="button"
        className="seletor__botao"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? idLista : undefined}
        aria-activedescendant={aberto ? `${idLista}-${destaque}` : undefined}
        aria-label={rotulo ? `${rotulo}: ${atual}` : undefined}
        onClick={() => (aberto ? fechar() : abrir())}
        onKeyDown={aoTeclar}
      >
        <span className="seletor__valor">{atual}</span>
        <ChevronDown className="seletor__seta" size={14} strokeWidth={1.5} aria-hidden />
      </button>
      {aberto && (
        <div className="seletor__lista" role="listbox" id={idLista} aria-label={rotulo}>
          {opcoes.map(([v, nome], i) => (
            <div
              key={v}
              id={`${idLista}-${i}`}
              role="option"
              aria-selected={v === valor}
              className={`seletor__opcao${i === destaque ? " seletor__opcao--destaque" : ""}`}
              onPointerEnter={() => setDestaque(i)}
              onClick={() => escolher(i)}
            >
              <span>{nome}</span>
              {v === valor && <Check size={14} strokeWidth={1.5} aria-hidden />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
