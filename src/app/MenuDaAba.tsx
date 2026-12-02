import { useEffect, type KeyboardEvent } from "react";
import { Copy, X } from "lucide-react";
import { useMenuFlutuante } from "./useMenuFlutuante";

export interface MenuDaAbaAberto {
  caminho: string;
  /** Onde o clique direito caiu, em coordenadas da janela. */
  x: number;
  y: number;
}

interface Props extends MenuDaAbaAberto {
  rotulo: string;
  temOutras: boolean;
  temAEsquerda: boolean;
  temADireita: boolean;
  aoFechar: () => void;
  aoFecharAba: () => void;
  aoFecharOutras: () => void;
  aoFecharAEsquerda: () => void;
  aoFecharADireita: () => void;
  aoFecharTodas: () => void;
  aoCopiarCaminho: () => void;
}

/** Menu do clique direito numa aba, como o do IntelliJ. Esc ou clique fora fecham. */
export function MenuDaAba(p: Props) {
  const { caixa, posicao, navegar, focarPrimeiro } = useMenuFlutuante(p.x, p.y, p.aoFechar);

  useEffect(() => {
    focarPrimeiro();
  }, []);

  const aoTeclar = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      p.aoFechar();
    } else navegar(e);
  };

  const fazer = (acao: () => void) => () => {
    acao();
    p.aoFechar();
  };

  return (
    <div
      ref={caixa}
      className="menu-pasta"
      style={posicao}
      role="menu"
      aria-label={`Aba ${p.rotulo}`}
      onKeyDown={aoTeclar}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="menu-pasta__titulo" title={p.caminho}>{p.rotulo}</div>
      <button className="menu-pasta__item" role="menuitem" onClick={fazer(p.aoFecharAba)}>
        <X size={16} strokeWidth={1.5} /> Fechar <kbd className="menu-pasta__atalho">Ctrl+W</kbd>
      </button>
      <button className="menu-pasta__item menu-pasta__item--sem-icone" role="menuitem" disabled={!p.temOutras} onClick={fazer(p.aoFecharOutras)}>
        Fechar as outras abas
      </button>
      <button className="menu-pasta__item menu-pasta__item--sem-icone" role="menuitem" disabled={!p.temAEsquerda} onClick={fazer(p.aoFecharAEsquerda)}>
        Fechar as abas à esquerda
      </button>
      <button className="menu-pasta__item menu-pasta__item--sem-icone" role="menuitem" disabled={!p.temADireita} onClick={fazer(p.aoFecharADireita)}>
        Fechar as abas à direita
      </button>
      <button className="menu-pasta__item menu-pasta__item--sem-icone" role="menuitem" onClick={fazer(p.aoFecharTodas)}>
        Fechar todas <kbd className="menu-pasta__atalho">Ctrl+Shift+W</kbd>
      </button>
      <div className="menu-pasta__divisor" role="separator" />
      <button className="menu-pasta__item" role="menuitem" onClick={fazer(p.aoCopiarCaminho)}>
        <Copy size={16} strokeWidth={1.5} /> Copiar caminho
      </button>
    </div>
  );
}
