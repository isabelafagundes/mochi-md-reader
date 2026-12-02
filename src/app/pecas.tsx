import { X } from "lucide-react";
import type { Cor } from "../nucleo/cores";
import { corDaTag, type TagDoDocumento } from "../nucleo/tags";

export function Marca({ tamanho = 24 }: { tamanho?: number }) {
  return (
    <span className="marca" style={{ width: tamanho, height: tamanho, borderRadius: tamanho * 0.3, fontSize: tamanho * 0.6 }} aria-hidden>
      <span className="marca__traco" />
      <span className="marca__letra" style={{ marginTop: -tamanho * 0.08 }}>m</span>
    </span>
  );
}

/** Amostra de marca-texto, a assinatura visual do Mochi. */
export function Amostra({ cor, largura = 8, altura = 14 }: { cor: Cor; largura?: number; altura?: number }) {
  return <span className={`amostra amostra--${cor}`} style={{ width: largura, height: altura }} aria-hidden />;
}

interface PropsDoChip {
  tag: TagDoDocumento;
  aoRemover?: () => void;
  /** Com `aoClicar`, o chip vira um botão que liga e desliga o filtro por essa tag; `ativo` diz se ele está ligado. */
  aoClicar?: () => void;
  ativo?: boolean;
}

export function Chip({ tag, aoRemover, aoClicar, ativo = false }: PropsDoChip) {
  const doFrontmatter = tag.origem === "frontmatter";
  if (aoClicar) {
    return (
      <button
        className={`chip chip--filtro${ativo ? " chip--ativo" : ""}`}
        aria-pressed={ativo}
        title={ativo ? `Tirar o filtro por ${tag.nome}` : `Mostrar só os arquivos com ${tag.nome}`}
        onClick={aoClicar}
      >
        <span className="chip__ponto" style={{ background: `var(--tag-${corDaTag(tag.nome)})` }} />
        {tag.nome}
      </button>
    );
  }
  return (
    <span className={`chip${doFrontmatter ? " chip--frontmatter" : ""}`} title={doFrontmatter ? "Vem do frontmatter do arquivo" : undefined}>
      <span className="chip__ponto" style={{ background: `var(--tag-${corDaTag(tag.nome)})` }} />
      {tag.nome}
      {aoRemover && !doFrontmatter && (
        <button className="chip__remover" onClick={aoRemover} aria-label={`Remover a tag ${tag.nome}`}>
          <X size={12} strokeWidth={1.5} />
        </button>
      )}
    </span>
  );
}
