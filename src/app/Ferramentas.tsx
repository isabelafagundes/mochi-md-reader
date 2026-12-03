import { useEffect, useRef, useState } from "react";
import { Eraser, Highlighter, ListFilter, MousePointer2, NotebookPen, Redo2, Ruler, Tag, Undo2 } from "lucide-react";
import { CORES, NOME_DA_COR, type Cor } from "../nucleo/cores";
import { fundoDaTag, normalizarTag } from "../nucleo/tags";

/**
 * As ferramentas da leitura, no cabeçalho do documento. Seleção é o jeito de sempre (selecionar
 * e escolher na barrinha). As outras ficam ligadas até voltar pra Seleção (Esc): a Caneta grifa
 * o que você arrasta, a Borracha apaga, a Tag carimba uma tag em cada trecho e a Nota abre a
 * nota ali mesmo. Depois vêm desfazer e refazer, e dois modos de ver: só os grifos e a régua.
 */
export type Ferramenta = "selecao" | "caneta" | "borracha" | "tag" | "nota";

/** Ferramentas que criam grifo. Cada uma tem a sua cor. */
export const PINTAM = ["caneta", "tag", "nota"] as const;

export type FerramentaQuePinta = (typeof PINTAM)[number];

export function pinta(f: Ferramenta): f is FerramentaQuePinta {
  return (PINTAM as readonly Ferramenta[]).includes(f);
}

/** As cores com que cada ferramenta começa: diferentes, pra um grifo de tag não parecer de caneta. */
export const CORES_INICIAIS: Record<FerramentaQuePinta, Cor> = { caneta: "amarelo", tag: "azul", nota: "rosa" };

interface Props {
  ferramenta: Ferramenta;
  aoEscolher: (f: Ferramenta) => void;
  /** A cor de cada ferramenta que pinta. */
  cores: Record<FerramentaQuePinta, Cor>;
  /** Muda a cor da ferramenta ligada. */
  aoMudarCor: (cor: Cor) => void;
  /** Tag que a ferramenta Tag carimba. */
  carimbo: string | null;
  escolhendoCarimbo: boolean;
  aoEscolherCarimbo: (aberto: boolean) => void;
  aoMudarCarimbo: (tag: string) => void;
  sugestoesDeTag: string[];
  soGrifos: boolean;
  aoAlternarSoGrifos: () => void;
  regua: boolean;
  aoAlternarRegua: () => void;
  podeDesfazer: boolean;
  podeRefazer: boolean;
  aoDesfazer: () => void;
  aoRefazer: () => void;
  /** Anotações de uma versão mais nova: só os modos de ver ficam ligados. */
  soLeitura: boolean;
}

const BOTOES: { f: Ferramenta; rotulo: string; tecla: string; Icone: typeof Tag }[] = [
  { f: "selecao", rotulo: "Seleção", tecla: "Esc", Icone: MousePointer2 },
  { f: "caneta", rotulo: "Caneta", tecla: "C", Icone: Highlighter },
  { f: "borracha", rotulo: "Borracha", tecla: "B", Icone: Eraser },
  { f: "tag", rotulo: "Tag", tecla: "T", Icone: Tag },
  { f: "nota", rotulo: "Nota", tecla: "N", Icone: NotebookPen },
];

export function Ferramentas(p: Props) {
  const ligadaPinta = pinta(p.ferramenta);
  // As cores abrem num balão sob a ferramenta que pinta, ao clicar nela.
  const [coresAbertas, setCoresAbertas] = useState(false);
  useEffect(() => {
    if (!ligadaPinta) setCoresAbertas(false);
  }, [ligadaPinta]);
  return (
    <div className="ferramentas" role="toolbar" aria-label="Ferramentas de leitura">
      <div className="ferramentas__grupo">
        {BOTOES.map(({ f, rotulo, tecla, Icone }) => {
          const ligada = p.ferramenta === f;
          const desligada = p.soLeitura && f !== "selecao";
          const ehTag = f === "tag";
          // A Tag tem um balão próprio, com o nome da tag e as cores juntos; as outras, só as cores.
          const mostraCores = ligada && pinta(f) && !ehTag && coresAbertas;
          return (
            <div key={f} className={`ferramentas__item${ehTag ? " ferramentas__tag" : ""}`}>
              <button
                className={`botao-icone ferramenta${ligada ? " ferramenta--ligada" : ""}${ehTag && p.carimbo ? " ferramenta--com-rotulo" : ""}`}
                aria-pressed={ligada}
                aria-label={rotulo}
                title={`${rotulo} · ${tecla}`}
                disabled={desligada}
                onClick={() => {
                  // Nas que pintam, o clique abre o balão; de novo na já ligada, fecha.
                  if (ehTag) p.aoEscolherCarimbo(!(ligada && p.escolhendoCarimbo));
                  setCoresAbertas(pinta(f) && !ehTag && !(ligada && coresAbertas));
                  p.aoEscolher(f);
                }}
              >
                <Icone size={16} strokeWidth={1.5} />
                {/* O traço sob o ícone mostra a cor desta ferramenta. */}
                {pinta(f) && <span className={`ferramenta__tinta amostra--${p.cores[f]}`} aria-hidden />}
                {ehTag && p.carimbo && <span className="ferramenta__rotulo">#{p.carimbo}</span>}
              </button>
              {mostraCores && pinta(f) && (
                <BalaoDeCores
                  cor={p.cores[f]}
                  aoMudarCor={(cor) => {
                    p.aoMudarCor(cor);
                    setCoresAbertas(false);
                  }}
                  aoFechar={() => setCoresAbertas(false)}
                />
              )}
              {ehTag && p.escolhendoCarimbo && <span className="ponta-de-balao" aria-hidden />}
              {ehTag && p.escolhendoCarimbo && (
                <EscolhaDeCarimbo
                  cor={p.cores.tag}
                  aoMudarCor={p.aoMudarCor}
                  atual={p.carimbo}
                  sugestoes={p.sugestoesDeTag}
                  aoEscolher={(t) => {
                    p.aoMudarCarimbo(t);
                    p.aoEscolherCarimbo(false);
                  }}
                  aoFechar={() => p.aoEscolherCarimbo(false)}
                />
              )}
            </div>
          );
        })}
      </div>

      <span className="ferramentas__divisor" aria-hidden />
      <div className="ferramentas__grupo ferramentas__historico">
        <button className="botao-icone" aria-label="Desfazer" title="Desfazer · Ctrl+Z" disabled={!p.podeDesfazer} onClick={p.aoDesfazer}>
          <Undo2 size={16} strokeWidth={1.5} />
        </button>
        <button className="botao-icone" aria-label="Refazer" title="Refazer · Ctrl+Shift+Z" disabled={!p.podeRefazer} onClick={p.aoRefazer}>
          <Redo2 size={16} strokeWidth={1.5} />
        </button>
      </div>

      <span className="ferramentas__divisor" aria-hidden />
      <div className="ferramentas__grupo">
        <button
          className="botao-icone"
          aria-pressed={p.soGrifos}
          aria-label="Só os grifos"
          title="Só os grifos · G"
          onClick={p.aoAlternarSoGrifos}
        >
          <ListFilter size={16} strokeWidth={1.5} />
        </button>
        <button className="botao-icone" aria-pressed={p.regua} aria-label="Régua de leitura" title="Régua de leitura · R" onClick={p.aoAlternarRegua}>
          <Ruler size={16} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

/**
 * As cinco cores num balão que aponta pra ferramenta ligada. Escolher fecha; Esc e clique fora
 * também. As teclas 1 a 5 trocam a cor sem abrir o balão.
 */
function BalaoDeCores({ cor, aoMudarCor, aoFechar }: { cor: Cor; aoMudarCor: (c: Cor) => void; aoFechar: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const aoClicar = (e: PointerEvent) => {
      // O clique no próprio botão da ferramenta fica com ele (abre e fecha o balão).
      if (!caixa.current?.parentElement?.contains(e.target as Node)) aoFechar();
    };
    document.addEventListener("pointerdown", aoClicar);
    return () => document.removeEventListener("pointerdown", aoClicar);
  }, [aoFechar]);
  return (
    <div
      ref={caixa}
      className="balao-cores"
      role="radiogroup"
      aria-label="Cor da ferramenta"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          aoFechar();
        }
      }}
    >
      {CORES.map((c, i) => (
        <button
          key={c}
          className={`cor cor--${c}`}
          role="radio"
          aria-checked={c === cor}
          aria-label={NOME_DA_COR[c]}
          title={`${NOME_DA_COR[c]} · tecla ${i + 1}`}
          autoFocus={c === cor}
          onClick={() => aoMudarCor(c)}
        />
      ))}
    </div>
  );
}

/**
 * Balão da ferramenta Tag: o nome da tag que ela carimba e, sempre à vista embaixo, as cores.
 * O mesmo cartão do pop-up de nova tag, com as tags que já existem no documento como sugestão.
 * Salvar (ou Enter) escolhe; Cancelar, Esc ou clique fora fecham. Trocar a cor não fecha.
 */
function EscolhaDeCarimbo({
  cor,
  aoMudarCor,
  atual,
  sugestoes,
  aoEscolher,
  aoFechar,
}: {
  cor: Cor;
  aoMudarCor: (c: Cor) => void;
  atual: string | null;
  sugestoes: string[];
  aoEscolher: (t: string) => void;
  aoFechar: () => void;
}) {
  const [valor, setValor] = useState(atual ?? "");
  const [destaque, setDestaque] = useState(-1);
  const caixa = useRef<HTMLDivElement>(null);
  const tag = normalizarTag(valor);
  const filtradas = sugestoes.filter((s) => s.includes(tag) && s !== tag).slice(0, 6);
  const realce = destaque < filtradas.length ? destaque : -1;
  const salvar = () => {
    const escolhida = realce >= 0 ? filtradas[realce] : tag;
    if (escolhida) aoEscolher(escolhida);
  };

  useEffect(() => {
    const aoClicar = (e: PointerEvent) => {
      const alvo = e.target as HTMLElement;
      if (!caixa.current?.contains(alvo) && !alvo.closest(".ferramentas__tag")) aoFechar();
    };
    document.addEventListener("pointerdown", aoClicar);
    return () => document.removeEventListener("pointerdown", aoClicar);
  }, [aoFechar]);

  return (
    <div className="nova-tag carimbo" ref={caixa} role="dialog" aria-label="Tag da ferramenta">
      <label className="nova-tag__campo">
        <span className="chip__ponto" style={{ background: tag ? fundoDaTag(tag) : "var(--linha-forte)" }} />
        <input
          autoFocus
          value={valor}
          placeholder="Tag pra carimbar nos trechos"
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setValor(e.target.value);
            setDestaque(-1);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "ArrowDown" && filtradas.length) {
              e.preventDefault();
              setDestaque((realce + 1) % filtradas.length);
            } else if (e.key === "ArrowUp" && filtradas.length) {
              e.preventDefault();
              setDestaque(realce <= 0 ? filtradas.length - 1 : realce - 1);
            } else if (e.key === "Enter") {
              e.preventDefault();
              salvar();
            } else if (e.key === "Escape") {
              e.preventDefault();
              aoFechar();
            }
          }}
        />
      </label>
      {filtradas.length > 0 && (
        <div className="nova-tag__sugestoes" role="listbox">
          {filtradas.map((s, i) => (
            <div
              key={s}
              role="option"
              aria-selected={i === realce}
              className={`sugestoes__opcao${i === realce ? " sugestoes__opcao--destaque" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                aoEscolher(s);
              }}
            >
              <span className="chip__ponto" style={{ background: fundoDaTag(s) }} />
              {s}
            </div>
          ))}
        </div>
      )}
      <div className="carimbo__cores" role="radiogroup" aria-label="Cor da ferramenta Tag">
        {CORES.map((c, i) => (
          <button
            key={c}
            className={`cor cor--${c}`}
            role="radio"
            aria-checked={c === cor}
            aria-label={NOME_DA_COR[c]}
            title={`${NOME_DA_COR[c]} · tecla ${i + 1}`}
            onClick={() => aoMudarCor(c)}
          />
        ))}
      </div>
      <div className="nova-tag__previa">Cada trecho marcado com a ferramenta Tag ganha esta tag.</div>
      <div className="nova-tag__rodape">
        <button className="botao-texto" onClick={aoFechar}>Cancelar</button>
        <button className="botao-primario botao-primario--pequeno" onClick={salvar} disabled={!tag && realce < 0} title="Salvar · Enter">
          Salvar
        </button>
      </div>
    </div>
  );
}
