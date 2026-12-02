import { Check, FolderMinus } from "lucide-react";
import { plural, type ContagemDeTag, type ResumoPasta } from "../nucleo/biblioteca";
import { CORES, NOME_DA_COR, type Cor } from "../nucleo/cores";
import { Amostra, Chip } from "./pecas";

/** Quantas tags o painel mostra antes do "e mais". */
const TAGS_NO_PAINEL = 12;

interface Props {
  titulo: string;
  /** "biblioteca", "pasta" ou "subpasta". */
  sub: string;
  /** Arquivos, grifos e cores do lugar, contando todas as subpastas. */
  resumo: ResumoPasta;
  /** Quantos arquivos do lugar já foram lidos até o fim. */
  lidos: number;
  /** Tags do lugar, das mais usadas pras menos. */
  tags: ContagemDeTag[];
  /** Caminho da pasta; na raiz, `null`, e o painel mostra quantas pastas a biblioteca tem. */
  caminho: string | null;
  totalPastas: number;
  comErro: boolean;
  /** Só pastas de primeiro nível saem da biblioteca. */
  aoRemover: (() => void) | null;
  soLeitura: boolean;
  /** Cor do cartão da pasta. Só pastas de primeiro nível têm; nas outras fica `undefined`. */
  cor?: Cor | null;
  aoMudarCor?: (cor: Cor | null) => void;
  /** Tag que está filtrando o centro, ou `null`. */
  tagAtual: string | null;
  /** Clicar numa tag liga o filtro por ela; clicar na que já está ligada desliga. */
  aoEscolherTag: (tag: string | null) => void;
}

/** Painel da direita: o lugar atual, seja a biblioteca inteira ou uma pasta com as subpastas. */
export function PainelDoLugar({ titulo, sub, resumo, lidos, tags, caminho, totalPastas, comErro, aoRemover, soLeitura, cor, aoMudarCor, tagAtual, aoEscolherTag }: Props) {
  const comGrifo = CORES.filter((c) => resumo.grifosPorCor[c] > 0);
  const sobra = tags.length - TAGS_NO_PAINEL;
  const onde = caminho === null ? "na biblioteca" : "nesta pasta";
  return (
    <aside className="painel" aria-label={caminho === null ? "Biblioteca" : "Pasta"}>
      <div className="painel__cabecalho">
        <strong className="painel__titulo" title={caminho ?? undefined}>{titulo}</strong>
        <span className="painel__sub">{sub}</span>
      </div>
      <div className="painel__corpo">
        {comErro && <div className="aviso aviso--painel">Não consegui ler esta pasta. Ela pode ter sido movida ou apagada.</div>}

        <section className="bloco">
          <div className="bloco__titulo">Leitura</div>
          <div className="numero-grande">
            <strong>{lidos}</strong>
            <span>
              de {resumo.totalArquivos} {resumo.totalArquivos === 1 ? "arquivo lido" : "arquivos lidos"}
            </span>
          </div>
          <div className="barra bloco__barra" aria-hidden>
            <span style={{ width: `${resumo.totalArquivos ? (lidos / resumo.totalArquivos) * 100 : 0}%` }} />
          </div>
        </section>

        <section className="bloco">
          <div className="bloco__titulo">{plural(resumo.totalGrifos, "grifo")}</div>
          {resumo.totalGrifos === 0 ? (
            <p className="bloco__vazio">Nenhum grifo {onde} ainda.</p>
          ) : (
            <>
              <div className="grifos-por-cor" aria-hidden>
                {comGrifo.map((c) => (
                  <span key={c} className={`amostra--${c}`} style={{ flex: resumo.grifosPorCor[c] }} />
                ))}
              </div>
              <div className="legenda">
                {CORES.map((c) => (
                  <div key={c} className="legenda__item">
                    <Amostra cor={c} largura={8} altura={12} />
                    <span className="legenda__nome">{NOME_DA_COR[c]}</span>
                    <span className="legenda__numero">{resumo.grifosPorCor[c]}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="bloco">
          <div className="bloco__titulo">Propriedades</div>
          {caminho === null ? (
            <>
              <div className="propriedade">
                <span>Pastas</span>
                <span className="propriedade__valor propriedade__valor--numero">{totalPastas}</span>
              </div>
              <div className="propriedade">
                <span>Arquivos</span>
                <span className="propriedade__valor propriedade__valor--numero">{resumo.totalArquivos}</span>
              </div>
            </>
          ) : (
            <div className="propriedade">
              <span>Caminho</span>
              <span className="propriedade__valor propriedade__valor--caminho" title={caminho}>{caminho}</span>
            </div>
          )}
        </section>

        <section className="bloco">
          <div className="bloco__titulo">{caminho === null ? "Tags na biblioteca" : "Tags nesta pasta"}</div>
          {tags.length === 0 ? (
            <p className="bloco__vazio">Nenhuma tag nos arquivos {onde}.</p>
          ) : (
            <>
              <div className="chips">
                {tags.slice(0, TAGS_NO_PAINEL).map((t) => (
                  <Chip
                    key={t.nome}
                    tag={{ nome: t.nome, origem: "app" }}
                    ativo={tagAtual === t.nome}
                    aoClicar={() => aoEscolherTag(tagAtual === t.nome ? null : t.nome)}
                  />
                ))}
              </div>
              {sobra > 0 && <p className="bloco__vazio painel__mais">e mais {plural(sobra, "tag")}</p>}
            </>
          )}
        </section>

        {aoMudarCor && cor !== undefined && (
          <section className="bloco">
            <div className="bloco__titulo">Cor da pasta</div>
            <div className="cores-da-pasta" role="radiogroup" aria-label="Cor da pasta">
              {[null, ...CORES].map((c) => (
                <button
                  key={c ?? "neutra"}
                  className={`cor-da-pasta${c ? "" : " cor-da-pasta--neutra"}`}
                  style={c ? { background: `var(--tag-${c})` } : undefined}
                  role="radio"
                  aria-checked={cor === c}
                  aria-label={c ? NOME_DA_COR[c] : "Sem cor"}
                  title={c ? NOME_DA_COR[c] : "Sem cor"}
                  disabled={soLeitura}
                  onClick={() => aoMudarCor(c)}
                >
                  {cor === c && <Check size={14} strokeWidth={2} />}
                </button>
              ))}
            </div>
          </section>
        )}

        {aoRemover && (
          <section className="bloco">
            <button className="botao-texto botao-texto--perigo painel__remover" onClick={aoRemover} disabled={soLeitura}>
              <FolderMinus size={16} strokeWidth={1.5} /> Remover da biblioteca
            </button>
            <p className="bloco__vazio">Os arquivos continuam no disco. Só deixam de aparecer aqui.</p>
          </section>
        )}
      </div>
    </aside>
  );
}
