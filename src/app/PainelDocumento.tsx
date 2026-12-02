import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { PanelRight, Pencil, Plus, Trash2 } from "lucide-react";
import type { Grifo } from "../nucleo/anotacoes";
import { CORES, NOME_DA_COR, type Cor } from "../nucleo/cores";
import { corDaTag, normalizarTag, type TagDoDocumento } from "../nucleo/tags";
import { Amostra, Chip } from "./pecas";
import type { PosicaoDoGrifo } from "./Conteudo";

export type FocoDoEditor = "nota" | "tag" | null;

interface Props {
  tags: TagDoDocumento[];
  grifos: Grifo[];
  posicoes: Map<string, PosicaoDoGrifo>;
  grifoAtivo: string | null;
  foco: FocoDoEditor;
  soLeitura: boolean;
  aoAdicionarTag: (tag: string) => void;
  aoRemoverTag: (tag: string) => void;
  aoAtivarGrifo: (id: string | null) => void;
  aoMudarGrifo: (id: string, mudanca: Partial<Pick<Grifo, "cor" | "nota" | "tags">>) => void;
  aoApagarGrifo: (id: string) => void;
  aoFechar: () => void;
}

export function PainelDocumento(p: Props) {
  const noTexto = p.grifos.filter((g) => p.posicoes.has(g.id)).sort((a, b) => p.posicoes.get(a.id)!.inicio - p.posicoes.get(b.id)!.inicio);
  const orfaos = p.grifos.filter((g) => !p.posicoes.has(g.id));

  return (
    <aside className="painel" aria-label="Documento">
      <div className="painel__cabecalho">
        <strong>Documento</strong>
        <button className="botao-icone" style={{ marginLeft: "auto" }} onClick={p.aoFechar} aria-label="Esconder painel" title="Esconder painel">
          <PanelRight size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div className="painel__corpo">
        <section className="bloco">
          <div className="bloco__titulo">Tags</div>
          <CampoDeTags tags={p.tags} soLeitura={p.soLeitura} aoAdicionar={p.aoAdicionarTag} aoRemover={p.aoRemoverTag} />
        </section>

        <section className="bloco">
          <div className="bloco__titulo">{rotuloGrifos(noTexto.length)}</div>
          {noTexto.length === 0 ? (
            <p className="bloco__vazio">Selecione um trecho do texto e aperte um número de 1 a 5 pra grifar.</p>
          ) : (
            <div className="grifos">
              {noTexto.map((g) => (
                <ItemGrifo key={g.id} g={g} secao={p.posicoes.get(g.id)!.secao} {...p} />
              ))}
            </div>
          )}
        </section>

        {orfaos.length > 0 && (
          <section className="bloco">
            <div className="bloco__titulo">{orfaos.length === 1 ? "1 grifo sem lugar no texto" : `${orfaos.length} grifos sem lugar no texto`}</div>
            <p className="bloco__vazio" style={{ marginBottom: 12 }}>O trecho mudou ou saiu do arquivo. Apague ou mantenha pra referência.</p>
            <div className="grifos">
              {orfaos.map((g) => (
                <ItemGrifo key={g.id} g={g} secao={null} orfao {...p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}

function rotuloGrifos(n: number) {
  return n === 1 ? "1 grifo" : `${n} grifos`;
}

function ItemGrifo({ g, secao, orfao, ...p }: Props & { g: Grifo; secao: string | null; orfao?: boolean }) {
  const ativo = p.grifoAtivo === g.id;
  const meta = [secao, ...g.tags.map((t) => `#${t}`)].filter(Boolean).join(" · ");
  return (
    <div
      className={`grifo-item${ativo ? " grifo-item--ativo" : ""}${orfao ? " grifo-item--orfao" : ""}`}
      onClick={() => !ativo && p.aoAtivarGrifo(g.id)}
    >
      <span style={{ marginTop: 3 }}>
        <Amostra cor={g.cor} />
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="grifo-item__trecho">{g.ancora.exato}</div>
        {!ativo && g.nota && <div className="grifo-item__nota">{g.nota}</div>}
        {!ativo && meta && <div className="grifo-item__meta">{meta}</div>}
        {ativo && <EditorGrifo g={g} {...p} />}
      </div>
    </div>
  );
}

function EditorGrifo({ g, foco, soLeitura, aoMudarGrifo, aoApagarGrifo, tags }: Props & { g: Grifo }) {
  // A nota abre num pop-up, como a tag. A barrinha de grifo pode pedir pra abrir direto.
  const [notaAberta, setNotaAberta] = useState(foco === "nota");
  useEffect(() => {
    if (foco === "nota") setNotaAberta(true);
  }, [foco, g.id]);
  const tagsDoGrifo: TagDoDocumento[] = g.tags.map((nome) => ({ nome, origem: "app" }));

  return (
    <div className="editor" onClick={(e) => e.stopPropagation()}>
      <div className="cores" role="group" aria-label="Cor do grifo">
        {CORES.map((cor: Cor, i) => (
          <button
            key={cor}
            className={`cor cor--${cor}`}
            aria-pressed={cor === g.cor}
            aria-label={NOME_DA_COR[cor]}
            disabled={soLeitura}
            onClick={() => aoMudarGrifo(g.id, { cor })}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {g.nota &&
        (soLeitura ? (
          <div className="editor__nota">{g.nota}</div>
        ) : (
          <button className="editor__nota editor__nota--editavel" onClick={() => setNotaAberta(true)} title="Editar nota">
            {g.nota}
          </button>
        ))}
      <CampoDeTags
        tags={tagsDoGrifo}
        sugestoes={tags.map((t) => t.nome)}
        soLeitura={soLeitura}
        abrir={foco === "tag"}
        aoAdicionar={(t) => aoMudarGrifo(g.id, { tags: [...new Set([...g.tags, t])] })}
        aoRemover={(t) => aoMudarGrifo(g.id, { tags: g.tags.filter((x) => x !== t) })}
        antes={
          !soLeitura && (
            <button
              className={`chip chip--nota${notaAberta ? " chip--nova-aberta" : ""}`}
              onClick={() => setNotaAberta(!notaAberta)}
              aria-haspopup="dialog"
              aria-expanded={notaAberta}
            >
              <Pencil size={13} strokeWidth={1.5} /> Nota
            </button>
          )
        }
        depois={
          notaAberta && (
            <NovaNota
              inicial={g.nota}
              aoSalvar={(nota) => {
                if (nota !== g.nota) aoMudarGrifo(g.id, { nota });
                setNotaAberta(false);
              }}
              aoFechar={() => setNotaAberta(false)}
            />
          )
        }
      />
      {!soLeitura && (
        <div className="editor__linha">
          <button className="botao-texto botao-texto--perigo editor__apagar" onClick={() => aoApagarGrifo(g.id)}>
            <Trash2 size={14} strokeWidth={1.5} /> Apagar grifo
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Rola o painel até o pop-up aparecer inteiro. O foco automático só traz o campo pra vista,
 * e num grifo perto do fim do painel o resto do pop-up (dicas e botões) ficava cortado.
 */
function useMostrarInteiro(caixa: RefObject<HTMLElement | null>) {
  useEffect(() => {
    caixa.current?.scrollIntoView({ block: "nearest" });
  }, [caixa]);
}

/**
 * Pop-up da nota, no mesmo molde do de tag. Ctrl+Enter ou "Salvar" gravam; Esc ou "Cancelar"
 * descartam. Clicar fora grava o que mudou, pra nenhuma nota escrita se perder num clique distraído.
 */
function NovaNota({ inicial, aoSalvar, aoFechar }: { inicial: string; aoSalvar: (nota: string) => void; aoFechar: () => void }) {
  const [texto, setTexto] = useState(inicial);
  const caixa = useRef<HTMLDivElement>(null);
  useMostrarInteiro(caixa);
  const mudou = texto.trim() !== inicial.trim();
  const salvar = () => aoSalvar(texto.trim());

  // O clique fora lê o texto mais recente por aqui, sem reassinar o evento a cada tecla.
  const aoClicarFora = useRef(() => {});
  aoClicarFora.current = () => (mudou ? salvar() : aoFechar());
  useEffect(() => {
    const aoClicar = (e: PointerEvent) => {
      const alvo = e.target as HTMLElement;
      if (!caixa.current?.contains(alvo) && !alvo.closest(".chip--nota")) aoClicarFora.current();
    };
    document.addEventListener("pointerdown", aoClicar);
    return () => document.removeEventListener("pointerdown", aoClicar);
  }, []);

  return (
    <div className="nova-tag nova-nota" ref={caixa} role="dialog" aria-label="Nota">
      <textarea
        className="nova-nota__campo"
        autoFocus
        value={texto}
        placeholder="Escreva uma nota sobre o trecho"
        onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            salvar();
          } else if (e.key === "Escape") {
            e.preventDefault();
            aoFechar();
          }
        }}
      />
      <div className="nova-tag__previa">
        <kbd className="tecla">Ctrl</kbd>+<kbd className="tecla">Enter</kbd> salva{"\u00a0·\u00a0"}<kbd className="tecla">Esc</kbd> cancela
      </div>
      <div className="nova-tag__rodape">
        <button className="botao-texto" onClick={aoFechar}>Cancelar</button>
        <button className="botao-primario botao-primario--pequeno" onClick={salvar} disabled={!mudou}>
          Salvar
        </button>
      </div>
    </div>
  );
}

interface CampoDeTagsProps {
  tags: TagDoDocumento[];
  sugestoes?: string[];
  soLeitura: boolean;
  abrir?: boolean;
  aoAdicionar: (tag: string) => void;
  aoRemover: (tag: string) => void;
  /** Vem antes das tags na mesma linha (o botão "Nota" do grifo). */
  antes?: ReactNode;
  /** Vem no fim da linha, onde os pop-ups se prendem (o pop-up da nota). */
  depois?: ReactNode;
}

function CampoDeTags({ tags, sugestoes = [], soLeitura, abrir = false, aoAdicionar, aoRemover, antes, depois }: CampoDeTagsProps) {
  const [aberto, setAberto] = useState(abrir);
  useEffect(() => {
    if (abrir) setAberto(true);
  }, [abrir]);

  return (
    <div className="chips">
      {antes}
      {tags.map((t) => (
        <Chip key={t.nome} tag={t} aoRemover={soLeitura ? undefined : () => aoRemover(t.nome)} />
      ))}
      {!soLeitura && (
        <button
          className={`chip chip--nova${aberto ? " chip--nova-aberta" : ""}`}
          onClick={() => setAberto(!aberto)}
          aria-haspopup="dialog"
          aria-expanded={aberto}
        >
          <Plus size={13} strokeWidth={1.5} /> Tag
        </button>
      )}
      {aberto && (
        <NovaTag
          sugestoes={sugestoes.filter((s) => !tags.some((t) => t.nome === s))}
          aoAdicionar={(tag) => {
            aoAdicionar(tag);
            setAberto(false);
          }}
          aoFechar={() => setAberto(false)}
        />
      )}
      {depois}
    </div>
  );
}

/**
 * Pop-up de nova tag, preso à linha de tags: campo, sugestões filtradas pelo que foi digitado,
 * e os botões Cancelar e Adicionar. Enter adiciona, Esc ou clique fora fecham sem salvar.
 */
function NovaTag({ sugestoes, aoAdicionar, aoFechar }: { sugestoes: string[]; aoAdicionar: (tag: string) => void; aoFechar: () => void }) {
  const [valor, setValor] = useState("");
  // Sugestão realçada pelas setas; -1 é "nenhuma" e o Enter usa o que foi digitado.
  const [destaque, setDestaque] = useState(-1);
  const caixa = useRef<HTMLDivElement>(null);
  useMostrarInteiro(caixa);
  const idLista = useRef(`sugestoes-${Math.random().toString(36).slice(2)}`).current;

  const tag = normalizarTag(valor);
  const filtradas = sugestoes.filter((s) => s.includes(tag)).slice(0, 6);
  const realce = destaque < filtradas.length ? destaque : -1;

  // Clicar fora fecha. O clique no botão "+ Tag" também cai aqui, mas ele mesmo alterna.
  useEffect(() => {
    const aoClicar = (e: PointerEvent) => {
      const alvo = e.target as HTMLElement;
      if (!caixa.current?.contains(alvo) && !alvo.closest(".chip--nova")) aoFechar();
    };
    document.addEventListener("pointerdown", aoClicar);
    return () => document.removeEventListener("pointerdown", aoClicar);
  }, [aoFechar]);

  const confirmar = (escolhida = tag) => {
    if (escolhida) aoAdicionar(escolhida);
  };

  return (
    <div className="nova-tag" ref={caixa} role="dialog" aria-label="Nova tag">
      <label className="nova-tag__campo">
        <span className="chip__ponto" style={{ background: tag ? `var(--tag-${corDaTag(tag)})` : "var(--linha-forte)" }} />
        <input
          autoFocus
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={filtradas.length > 0}
          aria-controls={idLista}
          aria-activedescendant={realce >= 0 ? `${idLista}-${realce}` : undefined}
          value={valor}
          placeholder="Nome da tag"
          spellCheck={false}
          onChange={(e) => {
            setValor(e.target.value);
            setDestaque(-1);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "ArrowDown" && filtradas.length) {
              e.preventDefault();
              setDestaque(realce + 1 >= filtradas.length ? 0 : realce + 1);
            } else if (e.key === "ArrowUp" && filtradas.length) {
              e.preventDefault();
              setDestaque(realce <= 0 ? filtradas.length - 1 : realce - 1);
            } else if (e.key === "Enter") {
              e.preventDefault();
              confirmar(realce >= 0 ? filtradas[realce] : tag);
            } else if (e.key === "Escape") {
              e.preventDefault();
              aoFechar();
            }
          }}
        />
      </label>
      <div className="nova-tag__previa">
        {valor.trim() && tag !== valor.trim() ? (
          <>Vai ficar assim: {tag}</>
        ) : (
          <>
            <kbd className="tecla">Enter</kbd> adiciona{"\u00a0·\u00a0"}<kbd className="tecla">Esc</kbd> cancela
          </>
        )}
      </div>

      {filtradas.length > 0 && (
        <div className="nova-tag__sugestoes" role="listbox" id={idLista} aria-label="Tags do documento">
          {filtradas.map((s, i) => (
            <div
              key={s}
              id={`${idLista}-${i}`}
              role="option"
              aria-selected={i === realce}
              className={`sugestoes__opcao${i === realce ? " sugestoes__opcao--destaque" : ""}`}
              onPointerDown={(e) => e.preventDefault()}
              onPointerEnter={() => setDestaque(i)}
              onClick={() => confirmar(s)}
            >
              <span className="chip__ponto" style={{ background: `var(--tag-${corDaTag(s)})` }} />
              {s}
            </div>
          ))}
        </div>
      )}

      <div className="nova-tag__rodape">
        <button className="botao-texto" onClick={aoFechar}>Cancelar</button>
        <button className="botao-primario botao-primario--pequeno" onClick={() => confirmar()} disabled={!tag}>
          Adicionar
        </button>
      </div>
    </div>
  );
}
