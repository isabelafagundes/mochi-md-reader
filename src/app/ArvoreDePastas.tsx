import { ChevronRight, Folder, FolderOpen } from "lucide-react";
import type { Cor } from "../nucleo/cores";
import type { NoDePasta } from "../nucleo/navegacao";

interface Props {
  arvore: NoDePasta[];
  /** Pasta mostrada no centro; `null` na raiz. */
  lugar: string | null;
  abertos: Set<string>;
  /** Cor escolhida pra cada pasta de primeiro nível; pinta o ícone dela. */
  cores: Record<string, Cor>;
  aoAlternar: (caminho: string) => void;
  aoIr: (caminho: string) => void;
  /** Clique direito numa pasta de primeiro nível. */
  aoMenu?: (caminho: string, x: number, y: number) => void;
}

/** Árvore de diretórios da lateral. Clicar no nome entra na pasta; a seta só abre e fecha. */
export function ArvoreDePastas({ arvore, lugar, abertos, cores, aoAlternar, aoIr, aoMenu }: Props) {
  return (
    <div className="arvore" role="tree" aria-label="Pastas">
      {arvore.map((no) => (
        <Ramo key={no.caminho} no={no} nivel={0} lugar={lugar} abertos={abertos} cores={cores} aoAlternar={aoAlternar} aoIr={aoIr} aoMenu={aoMenu} />
      ))}
    </div>
  );
}

function Ramo({ no, nivel, ...resto }: { no: NoDePasta; nivel: number } & Omit<Props, "arvore">) {
  const { lugar, abertos, cores, aoAlternar, aoIr, aoMenu } = resto;
  const cor = nivel === 0 ? cores[no.caminho] : undefined;
  const temFilhos = no.filhos.length > 0;
  const aberto = temFilhos && abertos.has(no.caminho);
  const atual = no.caminho === lugar;
  const Icone = aberto ? FolderOpen : Folder;
  return (
    <>
      <button
        className={`linha arvore__linha${atual ? " linha--ativa" : ""}`}
        style={{ paddingLeft: 4 + nivel * 16 }}
        role="treeitem"
        aria-level={nivel + 1}
        aria-expanded={temFilhos ? aberto : undefined}
        aria-current={atual ? "location" : undefined}
        title={no.caminho}
        onContextMenu={
          nivel === 0 && aoMenu
            ? (e) => {
                e.preventDefault();
                aoMenu(no.caminho, e.clientX, e.clientY);
              }
            : undefined
        }
        onClick={() => {
          // Clicar de novo na pasta atual abre ou fecha os filhos dela.
          if (atual && temFilhos) aoAlternar(no.caminho);
          else {
            if (temFilhos && !aberto) aoAlternar(no.caminho);
            aoIr(no.caminho);
          }
        }}
        onKeyDown={(e) => {
          if (!temFilhos || e.altKey) return;
          if ((e.key === "ArrowRight" && !aberto) || (e.key === "ArrowLeft" && aberto)) {
            e.preventDefault();
            aoAlternar(no.caminho);
          }
        }}
      >
        <span
          className={`arvore__seta${aberto ? " arvore__seta--aberta" : ""}`}
          aria-hidden
          onClick={(e) => {
            if (!temFilhos) return;
            e.stopPropagation();
            aoAlternar(no.caminho);
          }}
        >
          {temFilhos && <ChevronRight size={14} strokeWidth={1.5} />}
        </span>
        <span className="linha__icone" style={cor ? { color: `var(--tag-${cor})` } : undefined}>
          <Icone size={16} strokeWidth={1.5} />
        </span>
        <span className="linha__texto">{no.nome}</span>
        <span className="linha__extra">{no.totalArquivos}</span>
      </button>
      {aberto && no.filhos.map((f) => <Ramo key={f.caminho} no={f} nivel={nivel + 1} {...resto} />)}
    </>
  );
}
