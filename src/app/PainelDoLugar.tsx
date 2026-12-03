import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink, FolderMinus } from "lucide-react";
import { plural, type ContagemDeTag, type ResumoPasta } from "../nucleo/biblioteca";
import { caminhoCurto } from "../nucleo/caminhos";
import { CORES, NOME_DA_COR, type Cor } from "../nucleo/cores";
import { fundoDaTag } from "../nucleo/tags";
import { Amostra } from "./pecas";

interface Props {
  titulo: string;
  /** Arquivos, grifos e cores do lugar, contando todas as subpastas. */
  resumo: ResumoPasta;
  /** Tags do lugar, das mais usadas pras menos. */
  tags: ContagemDeTag[];
  /** Caminho da pasta; na raiz, `null`, e o cabeçalho mostra quantas pastas a biblioteca tem. */
  caminho: string | null;
  totalPastas: number;
  comErro: boolean;
  /** Só pastas de primeiro nível saem da biblioteca. */
  aoRemover: (() => void) | null;
  soLeitura: boolean;
  /** Cor do cartão da pasta. Só pastas de primeiro nível têm; nas outras fica `undefined`. */
  cor?: Cor | null;
  aoMudarCor?: (cor: Cor | null) => void;
  aoCopiarCaminho: () => Promise<boolean>;
  aoMostrarNoSistema: () => void;
  /** Cor de grifo que está filtrando o centro, ou `null`. */
  corAtual: Cor | null;
  /** Clicar numa cor liga o filtro por ela; clicar na que já está ligada desliga. */
  aoEscolherCor: (cor: Cor | null) => void;
  /** Tag que está filtrando o centro, ou `null`. */
  tagAtual: string | null;
  aoEscolherTag: (tag: string | null) => void;
}

/**
 * Painel da direita: o lugar atual, seja a biblioteca inteira ou uma pasta com as subpastas.
 * Grifos e Pasta ficam em cima com a altura que precisam; as tags ocupam o resto e rolam por dentro;
 * "Remover da biblioteca" fica preso na base.
 */
export function PainelDoLugar(p: Props) {
  const { resumo, tags, caminho } = p;
  const raiz = caminho === null;
  const onde = raiz ? "na biblioteca" : "nesta pasta";
  const sub = raiz
    ? `${plural(p.totalPastas, "pasta")} · ${plural(resumo.totalArquivos, "arquivo")}`
    : plural(resumo.totalArquivos, "arquivo");
  const comGrifo = CORES.filter((c) => resumo.grifosPorCor[c] > 0);

  return (
    <aside className="painel painel-lugar" aria-label={raiz ? "Biblioteca" : "Pasta"}>
      <div className="painel__cabecalho">
        <strong className="painel__titulo" title={caminho ?? undefined}>{p.titulo}</strong>
        <span className="painel__sub">{sub}</span>
      </div>

      <div className="painel-lugar__corpo">
        <div className="painel-lugar__topo">
          {p.comErro && <div className="aviso aviso--painel">Não consegui ler esta pasta. Ela pode ter sido movida ou apagada.</div>}

          <section className="bloco">
            {/* Com uma cor só, a contagem já está na linha dela. */}
            <TituloDoBloco conta={comGrifo.length > 1 ? resumo.totalGrifos : null}>Grifos</TituloDoBloco>
            {resumo.totalGrifos === 0 ? (
              <p className="bloco__vazio">Nenhum grifo {onde} ainda.</p>
            ) : (
              <>
                {comGrifo.length > 1 && (
                  <div className="grifos-por-cor" aria-hidden>
                    {comGrifo.map((c) => (
                      <span key={c} className={`amostra--${c}`} style={{ flex: resumo.grifosPorCor[c] }} />
                    ))}
                  </div>
                )}
                <div className="painel-lugar__linhas">
                  {comGrifo.map((c) => {
                    const ativa = p.corAtual === c;
                    const nome = NOME_DA_COR[c];
                    return (
                      <LinhaDoPainel
                        key={c}
                        marca={<Amostra cor={c} largura={8} altura={14} />}
                        nome={nome}
                        conta={resumo.grifosPorCor[c]}
                        ativa={ativa}
                        titulo={ativa ? `Tirar o filtro por grifo ${nome.toLowerCase()}` : `Mostrar só os arquivos com grifo ${nome.toLowerCase()}`}
                        aoClicar={() => p.aoEscolherCor(ativa ? null : c)}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {caminho !== null && (
            <section className="bloco">
              <TituloDoBloco>Pasta</TituloDoBloco>
              {/* Onde a pasta está: o caminho e as duas ações que agem sobre ele, colados. */}
              <div className="painel-lugar__onde">
                <p className="painel-lugar__caminho" title={caminho}>
                  <CaminhoQuebravel texto={caminhoCurto(caminho)} />
                </p>
                <div className="painel-lugar__linhas">
                  <BotaoCopiar aoCopiar={p.aoCopiarCaminho} />
                  <button className="linha painel-lugar__acao" onClick={p.aoMostrarNoSistema}>
                    <span className="linha__icone">
                      <ExternalLink size={16} strokeWidth={1.5} />
                    </span>
                    <span className="linha__texto">Abrir no gerenciador de arquivos</span>
                  </button>
                </div>
              </div>

              {/* Como o cartão aparece na biblioteca: separado por espaço, com rótulo próprio. */}
              {p.aoMudarCor && p.cor !== undefined && (
                <div className="painel-lugar__cor">
                  <div className="painel-lugar__rotulo" id="painel-cor-da-pasta">Cor da pasta</div>
                  <div className="cores-da-pasta" role="radiogroup" aria-labelledby="painel-cor-da-pasta">
                    {[null, ...CORES].map((c) => (
                      <button
                        key={c ?? "neutra"}
                        className={`cor-da-pasta${c ? "" : " cor-da-pasta--neutra"}`}
                        style={c ? { background: `var(--tag-${c})` } : undefined}
                        role="radio"
                        aria-checked={p.cor === c}
                        aria-label={c ? NOME_DA_COR[c] : "Sem cor"}
                        title={c ? NOME_DA_COR[c] : "Sem cor"}
                        disabled={p.soLeitura}
                        onClick={() => p.aoMudarCor?.(c)}
                      >
                        {p.cor === c && <Check size={14} strokeWidth={2} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Tags: pegam o espaço que sobra até o rodapé, com a lista rolando por dentro. */}
        <section className="painel-lugar__tags">
          <TituloDoBloco id="painel-tags" conta={tags.length || null}>Tags</TituloDoBloco>
          {tags.length === 0 ? (
            <p className="bloco__vazio">Nenhuma tag nos arquivos {onde}.</p>
          ) : (
            <div className="painel-lugar__lista" role="group" aria-labelledby="painel-tags">
              {tags.map((t) => {
                const ativa = p.tagAtual === t.nome;
                return (
                  <LinhaDoPainel
                    key={t.nome}
                    marca={<span className="ponto" style={{ background: fundoDaTag(t.nome) }} />}
                    nome={t.nome}
                    conta={t.arquivos}
                    ativa={ativa}
                    titulo={ativa ? `Tirar o filtro por ${t.nome}` : `Mostrar só os arquivos com ${t.nome}`}
                    aoClicar={() => p.aoEscolherTag(ativa ? null : t.nome)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>

      {p.aoRemover && (
        <div className="painel-lugar__rodape">
          <button className="linha painel-lugar__acao painel-lugar__acao--perigo" onClick={p.aoRemover} disabled={p.soLeitura}>
            <span className="linha__icone">
              <FolderMinus size={16} strokeWidth={1.5} />
            </span>
            <span className="linha__texto">Remover da biblioteca</span>
          </button>
          <p className="painel-lugar__nota">Os arquivos continuam no disco.</p>
        </div>
      )}
    </aside>
  );
}

function TituloDoBloco({ children, conta, id }: { children: string; conta?: number | null; id?: string }) {
  return (
    <div className="bloco__titulo painel-lugar__titulo">
      <span id={id}>{children}</span>
      {conta != null && <span className="painel-lugar__conta">{conta}</span>}
    </div>
  );
}

/** Linha de 32px que liga e desliga um filtro do centro: marca, nome e contagem. */
function LinhaDoPainel({
  marca,
  nome,
  conta,
  ativa,
  titulo,
  aoClicar,
}: {
  marca: ReactNode;
  nome: string;
  conta: number;
  ativa: boolean;
  titulo: string;
  aoClicar: () => void;
}) {
  return (
    <button className="linha painel-lugar__filtro" aria-pressed={ativa} title={titulo} onClick={aoClicar}>
      <span className="linha__icone">{marca}</span>
      <span className="linha__texto">{nome}</span>
      <span className="linha__extra">{conta}</span>
    </button>
  );
}

/** "Copiar caminho" vira "Copiado" por um instante, pra confirmar sem toast. */
function BotaoCopiar({ aoCopiar }: { aoCopiar: () => Promise<boolean> }) {
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 1500);
    return () => clearTimeout(t);
  }, [copiado]);
  return (
    <button className="linha painel-lugar__acao" onClick={() => void aoCopiar().then(setCopiado)}>
      <span className="linha__icone">{copiado ? <Check size={16} strokeWidth={1.5} /> : <Copy size={16} strokeWidth={1.5} />}</span>
      <span className="linha__texto" aria-live="polite">{copiado ? "Copiado" : "Copiar caminho"}</span>
    </button>
  );
}

/**
 * O caminho só quebra depois das barras. O hífen vira inseparável (U+2011): sem isso o
 * navegador partia "mercurio-megabrain" no hífen.
 */
function CaminhoQuebravel({ texto }: { texto: string }) {
  const partes = texto.split("/");
  return (
    <>
      {partes.map((parte, i) => (
        <span key={i}>
          {parte.replace(/-/g, "‑")}
          {i < partes.length - 1 && (
            <>
              /<wbr />
            </>
          )}
        </span>
      ))}
    </>
  );
}
