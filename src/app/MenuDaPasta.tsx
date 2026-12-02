import { useEffect, useState, type KeyboardEvent } from "react";
import { Check, Copy, ExternalLink, FolderMinus, FolderOpen, Pencil } from "lucide-react";
import { MAXIMO_APELIDO } from "../nucleo/config";
import { CORES, NOME_DA_COR, type Cor } from "../nucleo/cores";
import { nomeDe } from "../nucleo/caminhos";
import { useMenuFlutuante } from "./useMenuFlutuante";

export interface MenuAberto {
  pasta: string;
  /** Onde o clique direito caiu, em coordenadas da janela. */
  x: number;
  y: number;
}

interface Props extends MenuAberto {
  /** Como a pasta aparece hoje (o apelido, se houver). */
  nome: string;
  apelido: string;
  cor: Cor | null;
  soLeitura: boolean;
  aoFechar: () => void;
  aoAbrir: () => void;
  aoMudarCor: (cor: Cor | null) => void;
  aoMudarApelido: (apelido: string) => void;
  aoMostrarNoSistema: () => void;
  aoCopiarCaminho: () => void;
  aoRemover: () => void;
}

type Modo = "menu" | "apelido" | "remover";

/**
 * Menu do clique direito numa pasta da biblioteca (cartão ou raiz da árvore). Apelido e
 * remoção abrem no próprio menu, sem janela à parte. Esc ou clique fora fecham.
 */
export function MenuDaPasta(p: Props) {
  const [modo, setModo] = useState<Modo>("menu");
  const { caixa, posicao, navegar, focarPrimeiro } = useMenuFlutuante(p.x, p.y, p.aoFechar, modo);

  // No modo menu, o foco vai pro primeiro item.
  useEffect(() => {
    if (modo === "menu") focarPrimeiro();
  }, [modo]);

  const aoTeclar = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      if (modo === "menu") p.aoFechar();
      else setModo("menu");
      return;
    }
    if (modo === "menu") navegar(e);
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
      role={modo === "menu" ? "menu" : "dialog"}
      aria-label={modo === "menu" ? `Pasta ${p.nome}` : modo === "apelido" ? "Apelido da pasta" : "Remover da biblioteca"}
      onKeyDown={aoTeclar}
      onContextMenu={(e) => e.preventDefault()}
    >
      {modo === "menu" && (
        <>
          <div className="menu-pasta__titulo" title={p.pasta}>{p.nome}</div>
          <button className="menu-pasta__item" role="menuitem" onClick={fazer(p.aoAbrir)}>
            <FolderOpen size={16} strokeWidth={1.5} /> Abrir
          </button>
          <button className="menu-pasta__item" role="menuitem" disabled={p.soLeitura} onClick={() => setModo("apelido")}>
            <Pencil size={16} strokeWidth={1.5} /> {p.apelido ? "Mudar apelido…" : "Dar apelido…"}
          </button>
          <div className="menu-pasta__cores" role="group" aria-label="Cor da pasta">
            {[null, ...CORES].map((c) => (
              <button
                key={c ?? "neutra"}
                className={`cor-da-pasta${c ? "" : " cor-da-pasta--neutra"}`}
                style={c ? { background: `var(--tag-${c})` } : undefined}
                role="menuitemradio"
                aria-checked={p.cor === c}
                aria-label={c ? NOME_DA_COR[c] : "Sem cor"}
                title={c ? NOME_DA_COR[c] : "Sem cor"}
                disabled={p.soLeitura}
                onClick={() => p.aoMudarCor(c)}
              >
                {p.cor === c && <Check size={14} strokeWidth={2} />}
              </button>
            ))}
          </div>
          <div className="menu-pasta__divisor" role="separator" />
          <button className="menu-pasta__item" role="menuitem" onClick={fazer(p.aoMostrarNoSistema)}>
            <ExternalLink size={16} strokeWidth={1.5} /> Abrir no gerenciador de arquivos
          </button>
          <button className="menu-pasta__item" role="menuitem" onClick={fazer(p.aoCopiarCaminho)}>
            <Copy size={16} strokeWidth={1.5} /> Copiar caminho
          </button>
          <div className="menu-pasta__divisor" role="separator" />
          <button className="menu-pasta__item menu-pasta__item--perigo" role="menuitem" disabled={p.soLeitura} onClick={() => setModo("remover")}>
            <FolderMinus size={16} strokeWidth={1.5} /> Remover da biblioteca…
          </button>
        </>
      )}

      {modo === "apelido" && <FormApelido {...p} aoVoltar={() => setModo("menu")} />}

      {modo === "remover" && (
        <div className="menu-pasta__form">
          <strong className="menu-pasta__pergunta">Remover “{p.nome}” da biblioteca?</strong>
          <p className="menu-pasta__nota">Os arquivos continuam no disco. Só deixam de aparecer aqui.</p>
          <div className="nova-tag__rodape">
            <button className="botao-texto" onClick={() => setModo("menu")}>Cancelar</button>
            <button className="botao-perigo" autoFocus onClick={fazer(p.aoRemover)}>
              Remover
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FormApelido({ pasta, nome, apelido, aoMudarApelido, aoFechar, aoVoltar }: Props & { aoVoltar: () => void }) {
  const [texto, setTexto] = useState(nome);
  const salvar = (valor = texto) => {
    aoMudarApelido(valor.trim() === nomeDe(pasta) ? "" : valor);
    aoFechar();
  };
  return (
    <form
      className="menu-pasta__form"
      onSubmit={(e) => {
        e.preventDefault();
        salvar();
      }}
    >
      <label className="menu-pasta__rotulo" htmlFor="apelido-da-pasta">Apelido da pasta</label>
      <input
        id="apelido-da-pasta"
        className="menu-pasta__campo"
        autoFocus
        onFocus={(e) => e.currentTarget.select()}
        value={texto}
        maxLength={MAXIMO_APELIDO}
        spellCheck={false}
        onChange={(e) => setTexto(e.target.value)}
      />
      <p className="menu-pasta__nota">
        No disco ela continua <span className="menu-pasta__disco">{nomeDe(pasta) || pasta}</span>
      </p>
      <div className="menu-pasta__acoes">
        {apelido && (
          <button type="button" className="botao-texto menu-pasta__limpar" onClick={() => salvar("")}>
            Usar o nome da pasta
          </button>
        )}
        <button type="button" className="botao-texto" onClick={aoVoltar}>Cancelar</button>
        <button type="submit" className="botao-primario botao-primario--pequeno" disabled={!texto.trim()}>
          Salvar
        </button>
      </div>
    </form>
  );
}
