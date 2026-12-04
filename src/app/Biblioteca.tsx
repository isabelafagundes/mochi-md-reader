import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronRight, FileText, Library, LoaderCircle, Plus, Search, X } from "lucide-react";
import { NOME_DA_COR, type Cor } from "../nucleo/cores";
import {
  corPredominante,
  filtrarPorTag,
  ordenarParaContinuar,
  plural,
  resumirPasta,
  type ResultadoDoFiltro,
  type ResumoArquivo,
  type ResumoPasta,
} from "../nucleo/biblioteca";
import { buscarNaBiblioteca, partesDestacadas, recortarEmVolta, ROTULO_DO_MOTIVO, type Motivo, type ResultadoDaBusca } from "../nucleo/busca";
import {
  acharNo,
  ancestrais,
  arquivosAbaixo,
  arquivosAvulsos,
  arquivosDiretos,
  continuarLendo,
  filtrarArquivos,
  localDoArquivo,
  montarArvore,
  nivelAcima,
  nomeDaRaiz,
  ordenarArquivos,
  subpastaDoArquivo,
  tagsPorUso,
  filtrarTags,
  trilha,
  type VistaDaBiblioteca,
} from "../nucleo/navegacao";
import { nativo, nomeDe, pastaDe } from "../nucleo/caminhos";
import { fundoDaTag } from "../nucleo/tags";
import { progressoDoGuia } from "../nucleo/boasVindas";
import { ArvoreDePastas } from "./ArvoreDePastas";
import { copiarTexto } from "./copiar";
import { MenuDaPasta, type MenuAberto } from "./MenuDaPasta";
import { Amostra } from "./pecas";
import { PainelDoLugar } from "./PainelDoLugar";
import { SemPastas } from "./SemPastas";
import { BarraDeFiltros, SeletorDeOrdem, TabelaDeArquivos } from "./TabelaDeArquivos";
import type { EstadoBiblioteca, PastaLendo } from "./useBiblioteca";

interface Props {
  estado: EstadoBiblioteca;
  /** Onde a biblioteca está e os filtros da tabela. Fica no App pra sobreviver à leitura. */
  vista: VistaDaBiblioteca;
  aoMudarVista: (mudar: (v: VistaDaBiblioteca) => VistaDaBiblioteca) => void;
  aoAbrir: (caminho: string) => void;
  /** Abre o guia de boas-vindas, recriando o arquivo se ele tiver sido apagado. */
  aoAbrirGuia: () => void;
  /** Abre o diálogo pra escolher um `.md` de qualquer lugar, fora das pastas. */
  aoAbrirArquivo: () => void;
  aoAdicionarPasta: () => Promise<string | null>;
  aoRemoverPasta: (pasta: string) => void;
  aoMudarCorDaPasta: (pasta: string, cor: Cor | null) => void;
  aoMudarApelidoDaPasta: (pasta: string, apelido: string) => void;
  /** Abre a pasta no gerenciador de arquivos do sistema. */
  aoMostrarNoSistema: (pasta: string) => void;
}

export function Biblioteca({
  estado,
  vista,
  aoMudarVista,
  aoAbrir,
  aoAbrirGuia,
  aoAbrirArquivo,
  aoAdicionarPasta,
  aoRemoverPasta,
  aoMudarCorDaPasta,
  aoMudarApelidoDaPasta,
  aoMostrarNoSistema,
}: Props) {
  const [menu, setMenu] = useState<MenuAberto | null>(null);
  const fecharMenu = useCallback(() => setMenu(null), []);
  const abrirMenu = useCallback((pasta: string, x: number, y: number) => setMenu({ pasta, x, y }), []);
  const [consulta, setConsulta] = useState("");
  const [filtroTags, setFiltroTags] = useState("");
  const [buscaEmFoco, setBuscaEmFoco] = useState(false);
  const campoBusca = useRef<HTMLInputElement>(null);
  const centro = useRef<HTMLElement>(null);

  const pronto = estado.tipo === "pronto" ? estado : null;
  const lendo = estado.lendo;
  const pastas = useMemo(() => pronto?.config.pastas ?? [], [pronto]);
  const arquivos = useMemo(() => pronto?.arquivos ?? [], [pronto]);
  const leitura = useMemo(() => pronto?.config.leitura ?? {}, [pronto]);
  const cores = useMemo(() => pronto?.config.coresDasPastas ?? {}, [pronto]);
  const apelidos = useMemo(() => pronto?.config.apelidosDasPastas ?? {}, [pronto]);

  const arvore = useMemo(() => montarArvore(pastas, arquivos, apelidos), [pastas, arquivos, apelidos]);
  // Pasta removida ou que deixou de ter Markdown: volta pra raiz.
  const no = vista.lugar ? acharNo(arvore, vista.lugar) : null;
  const lugar = no?.caminho ?? null;
  const ehPastaDaBiblioteca = lugar !== null && pastas.includes(lugar);

  const mudar = useCallback((m: Partial<VistaDaBiblioteca>) => aoMudarVista((v) => ({ ...v, ...m })), [aoMudarVista]);
  const ir = useCallback((caminho: string | null) => mudar({ lugar: caminho }), [mudar]);

  // A árvore abre os ancestrais do lugar; o resto abre e fecha à mão.
  const [abertos, setAbertos] = useState(() => new Set(ancestrais(lugar, pastas)));
  useEffect(() => {
    const precisa = ancestrais(lugar, pastas);
    setAbertos((a) => (precisa.every((c) => a.has(c)) ? a : new Set([...a, ...precisa])));
    centro.current?.scrollTo({ top: 0 });
  }, [lugar, pastas]);
  const alternar = useCallback((caminho: string) => {
    setAbertos((a) => {
      const novo = new Set(a);
      if (novo.has(caminho)) novo.delete(caminho);
      else novo.add(caminho);
      return novo;
    });
  }, []);

  const doLugar = useMemo(() => (lugar ? arquivosAbaixo(arquivos, lugar) : arquivos), [arquivos, lugar]);
  const tags = useMemo(() => tagsPorUso(doLugar), [doLugar]);
  const tagAtual = vista.tag && tags.some((t) => t.nome === vista.tag) ? vista.tag : null;
  const tagsNaLateral = filtrarTags(tags, filtroTags);
  const aba = vista.abaLateral;

  const resumo: ResumoPasta = useMemo(() => resumirPasta(lugar ?? "/", doLugar), [lugar, doLugar]);
  // A cor só vale se o lugar tiver grifo dela (como a tag, que só vale se o lugar a tiver).
  const corAtual = vista.cor && resumo.grifosPorCor[vista.cor] > 0 ? vista.cor : null;
  const filtrando = tagAtual !== null || corAtual !== null;

  // Na raiz, a lista filtrada fica embaixo dos cartões das pastas. Quem liga o filtro pelo painel
  // da direita não via mudança nenhuma no meio, então a lista rola até ficar à vista.
  const secaoDeArquivos = useRef<HTMLElement>(null);
  const rolarAteArquivos = useRef(false);
  useEffect(() => {
    if (!rolarAteArquivos.current || !filtrando) return;
    rolarAteArquivos.current = false;
    const secao = secaoDeArquivos.current;
    if (!secao || secao.getBoundingClientRect().top < window.innerHeight - 120) return;
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    secao.scrollIntoView({ block: "start", behavior: semMovimento ? "auto" : "smooth" });
  }, [tagAtual, corAtual, filtrando]);
  const escolherNoPainel = (m: { tag: string | null } | { cor: Cor | null }) => {
    rolarAteArquivos.current = Object.values(m)[0] !== null;
    mudar(m);
  };
  const subpastas = useMemo(
    () => (lugar ? (no?.filhos ?? []).map((f) => resumirPasta(f.caminho, arquivos)) : pastas.map((p) => resumirPasta(p, arquivos))),
    [lugar, no, pastas, arquivos],
  );

  // Tabela: arquivos do nível (ou de tudo abaixo), filtros, ordem e por fim a tag.
  const filtros = { comGrifos: vista.comGrifos, leitura: vista.leitura, cor: corAtual };
  const prepararLinhas = (base: ResumoArquivo[]): ResultadoDoFiltro[] => {
    const ordenados = ordenarArquivos(filtrarArquivos(base, filtros, leitura), vista.ordem, leitura);
    return tagAtual
      ? filtrarPorTag(ordenados, tagAtual)
      : ordenados.map((arquivo) => ({
          arquivo,
          noDocumento: false,
          emGrifos: 0,
        }));
  };
  const linhas = lugar
    ? prepararLinhas(vista.incluirSubpastas ? doLugar : arquivosDiretos(arquivos, lugar))
    : filtrando
      ? prepararLinhas(arquivos)
      : [];
  // Sem "Incluir subpastas", quantos arquivos apareceriam com ele ligado: o vazio oferece o atalho.
  const comSubpastas = lugar && !vista.incluirSubpastas && linhas.length === 0 ? prepararLinhas(doLugar).length : 0;
  // Dentro de uma pasta, as subpastas viram linhas no topo da tabela (somem quando ela já mostra tudo abaixo).
  const pastasNaTabela = lugar && !vista.incluirSubpastas ? subpastas : [];
  const recentes = useMemo(() => continuarLendo(arquivos, leitura), [arquivos, leitura]);
  const avulsos = useMemo(() => arquivosAvulsos(leitura, pastas), [leitura, pastas]);

  // A busca é sempre na biblioteca toda (com os filtros de cor e de tag, se houver), na ordem de "Continuar lendo".
  const buscando = consulta.trim() !== "";
  const resultados = useMemo(() => {
    if (!buscando) return [];
    const ordenados = ordenarParaContinuar(arquivos, leitura).filter((a) => !corAtual || a.grifosPorCor[corAtual] > 0);
    return buscarNaBiblioteca(tagAtual ? filtrarPorTag(ordenados, tagAtual).map((r) => r.arquivo) : ordenados, consulta);
  }, [buscando, arquivos, leitura, tagAtual, corAtual, consulta]);

  const totalGrifos = arquivos.reduce((s, a) => s + a.totalGrifos, 0);
  const passos = trilha(lugar, pastas, apelidos);

  const adicionar = async () => {
    const pasta = await aoAdicionarPasta();
    if (pasta) ir(pasta.replace(/\/+$/, "") || "/");
  };

  // "/" (ou Ctrl+F) vai pro campo de busca; Esc solta os filtros de tag e de cor; Backspace e Alt+← sobem um nível.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const emCampo = (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      const atalho =
        (e.key === "/" && !e.ctrlKey && !e.metaKey && !emCampo) || ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "f");
      if (atalho && campoBusca.current) {
        e.preventDefault();
        campoBusca.current.focus();
        campoBusca.current.select();
      } else if (e.key === "Escape") {
        mudar({ tag: null, cor: null });
      } else if (
        !emCampo &&
        lugar !== null &&
        ((e.key === "Backspace" && !e.altKey && !e.ctrlKey && !e.metaKey) || (e.key === "ArrowLeft" && e.altKey))
      ) {
        e.preventDefault();
        ir(nivelAcima(lugar, pastas));
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [mudar, ir, lugar, pastas]);

  return (
    <div className="app app--biblioteca">
      <nav className="lateral" aria-label="Navegação">
        <button
          className={`linha${lugar === null && !filtrando ? " linha--ativa" : ""}`}
          aria-current={lugar === null ? "location" : undefined}
          title="Início da biblioteca: pastas e o que você leu por último"
          onClick={() => {
            // Volta pro começo de verdade: sem pasta, sem filtro e sem busca.
            mudar({ lugar: null, tag: null, cor: null });
            setConsulta("");
            centro.current?.scrollTo({ top: 0 });
          }}
        >
          <span className="linha__icone">
            <Library size={16} strokeWidth={1.5} />
          </span>
          <span className="linha__texto">Biblioteca</span>
        </button>

        {/* Pastas e tags dividem a lateral em abas: cada lista tem a altura toda e uma árvore
            grande não empurra mais as tags pra fora da tela. */}
        <div className="segmentos lateral__abas" role="group" aria-label="Lista da lateral">
          <button className="segmentos__opcao" aria-pressed={aba === "pastas"} aria-controls="lateral-lista" onClick={() => mudar({ abaLateral: "pastas" })}>
            Pastas <span className="linha__extra">{pastas.length}</span>
          </button>
          <button className="segmentos__opcao" aria-pressed={aba === "tags"} aria-controls="lateral-lista" onClick={() => mudar({ abaLateral: "tags" })}>
            Tags <span className="linha__extra">{tags.length}</span>
            {/* Com a aba Pastas aberta, o ponto lembra que há uma tag filtrando o centro. */}
            {tagAtual && aba !== "tags" && (
              <span className="ponto lateral__aviso-tag" role="img" aria-label={`Filtro de tag ativo: ${tagAtual}`} style={{ background: fundoDaTag(tagAtual) }} />
            )}
          </button>
        </div>

        <div className="lateral__rolagem" id="lateral-lista">
          {aba === "pastas" ? (
            <div className="lateral__lista">
              <ArvoreDePastas arvore={arvore} lugar={lugar} abertos={abertos} cores={cores} aoAlternar={alternar} aoIr={ir} aoMenu={abrirMenu} />
              {pronto &&
                lendo.map((l) => (
                  <div key={l.pasta} className="linha linha--muda linha--importando" role="status" title={`Importando ${l.pasta}`}>
                    <span className="linha__icone">
                      <LoaderCircle className="girando" size={16} strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="linha__texto">{nomeDaRaiz(l.pasta, apelidos)}</span>
                    <span className="linha__extra">{l.arquivos > 0 ? l.arquivos : "…"}</span>
                  </div>
                ))}
              <button className="linha linha--muda" onClick={() => void adicionar()} disabled={pronto?.soLeitura}>
                <span className="linha__icone">
                  <Plus size={16} strokeWidth={1.5} />
                </span>
                <span className="linha__texto">Adicionar pasta</span>
              </button>
            </div>
          ) : tags.length === 0 ? (
            <p className="bloco__vazio lateral__vazio">{lugar ? "Nenhuma tag nesta pasta." : "Nenhuma tag ainda. Elas vêm do frontmatter dos arquivos e dos grifos."}</p>
          ) : (
            <>
              <label className="campo-busca lateral__filtro">
                <Search size={16} strokeWidth={1.5} aria-hidden />
                <input
                  type="search"
                  value={filtroTags}
                  placeholder={lugar ? "Filtrar tags nesta pasta" : "Filtrar tags"}
                  aria-label={lugar ? "Filtrar tags nesta pasta" : "Filtrar tags"}
                  spellCheck={false}
                  autoComplete="off"
                  onChange={(e) => setFiltroTags(e.target.value)}
                  onKeyDown={(e) => {
                    // Esc limpa o filtro; só com o campo vazio ele chega ao atalho que solta a tag.
                    if (e.key === "Escape" && filtroTags) {
                      e.stopPropagation();
                      setFiltroTags("");
                    }
                  }}
                />
              </label>
              {tagsNaLateral.length === 0 ? (
                <p className="bloco__vazio lateral__vazio">Nenhuma tag com “{filtroTags.trim()}”</p>
              ) : (
                <div className="lateral__lista">
                  {tagsNaLateral.map((t) => (
                    <button
                      key={t.nome}
                      className={`linha${tagAtual === t.nome ? " linha--ativa" : ""}`}
                      aria-pressed={tagAtual === t.nome}
                      onClick={() => mudar({ tag: tagAtual === t.nome ? null : t.nome })}
                    >
                      <span className="linha__icone">
                        <span className="ponto" style={{ background: fundoDaTag(t.nome) }} />
                      </span>
                      <span className="linha__texto">{t.nome}</span>
                      <span className="linha__extra">{t.arquivos}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="lateral__rodape lateral__rodape--contagem">
          {plural(arquivos.length, "arquivo")} · {plural(totalGrifos, "grifo")}
        </div>
      </nav>

      {/* Centro e painel num cartão só, ao lado do cartão da lateral. */}
      <div className="cartao">
        {!pronto ? (
          <main className="centro">
            <p className="bloco__vazio biblioteca__carregando" role="status">
              Abrindo a biblioteca…
              {lendo.some((l) => l.arquivos > 0) && ` ${plural(lendo.reduce((s, l) => s + l.arquivos, 0), "arquivo")} lidos`}
            </p>
          </main>
        ) : pastas.length === 0 && lendo.length === 0 ? (
          <main className="centro">
            {pronto.soLeitura && <AvisoSoLeitura />}
            <SemPastas
              soLeitura={pronto.soLeitura}
              progressoDoGuia={progressoDoGuia(leitura)}
              aoAdicionarPasta={() => void adicionar()}
              aoAbrirArquivo={aoAbrirArquivo}
              aoAbrirGuia={aoAbrirGuia}
            />
          </main>
        ) : (
          <>
            <main className="centro biblioteca" ref={centro}>
              {lugar !== null && (
                <nav className="trilha" aria-label="Trilha">
                  {passos.map((p, i) => {
                    const ultimo = i === passos.length - 1;
                    return (
                      <span key={p.caminho ?? ""} className="trilha__passo">
                        {i > 0 && <ChevronRight className="trilha__divisor" size={14} strokeWidth={1.5} aria-hidden />}
                        {ultimo ? (
                          <span className="trilha__atual" aria-current="location" title={p.caminho ?? undefined}>
                            {p.nome}
                          </span>
                        ) : (
                          <button className="trilha__link" onClick={() => ir(p.caminho)} title={p.caminho ?? "Biblioteca"}>
                            {p.nome}
                          </button>
                        )}
                      </span>
                    );
                  })}
                </nav>
              )}
              <header className="biblioteca__cabecalho">
                <div className="biblioteca__titulos">
                  <h1 title={lugar ?? undefined}>{lugar ? no!.nome : "Biblioteca"}</h1>
                  <div className="biblioteca__sub">
                    {lugar
                      ? `${plural(resumo.totalArquivos, "arquivo")}${subpastas.length ? ` · ${plural(subpastas.length, "subpasta")}` : ""}`
                      : `${plural(arquivos.length, "arquivo")} em ${plural(pastas.length, "pasta")}`}
                  </div>
                </div>
                <div className="biblioteca__acoes">
                  <label className="campo-busca">
                    <Search size={16} strokeWidth={1.5} aria-hidden />
                    <input
                      ref={campoBusca}
                      type="search"
                      value={consulta}
                      placeholder="Buscar"
                      aria-label="Buscar na biblioteca"
                      title="Nome do arquivo, títulos, tags e notas, na biblioteca toda · /"
                      spellCheck={false}
                      autoComplete="off"
                      onChange={(e) => setConsulta(e.target.value)}
                      onFocus={() => setBuscaEmFoco(true)}
                      onBlur={() => setBuscaEmFoco(false)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          // Só limpa a busca; o filtro de tag fica.
                          e.stopPropagation();
                          setConsulta("");
                          e.currentTarget.blur();
                        } else if (e.key === "Enter" && resultados.length) {
                          aoAbrir(resultados[0].arquivo.caminho);
                        }
                      }}
                    />
                    {!consulta && !buscaEmFoco && (
                      <kbd className="tecla" aria-hidden>
                        /
                      </kbd>
                    )}
                  </label>
                  {lugar === null && (
                    <>
                      <button className="botao-secundario" onClick={aoAbrirArquivo} title="Abrir um arquivo de qualquer lugar · Ctrl+O">
                        <FileText size={16} strokeWidth={1.5} /> Abrir arquivo
                      </button>
                      <button className="botao-primario" onClick={() => void adicionar()} disabled={pronto.soLeitura}>
                        <Plus size={16} strokeWidth={1.5} /> Adicionar pasta
                      </button>
                    </>
                  )}
                </div>
              </header>

              {pronto.soLeitura && <AvisoSoLeitura />}

              {buscando ? (
                <section className="biblioteca__secao" aria-live="polite">
                  <h2 className="biblioteca__rotulo">
                    Resultados na biblioteca
                    <span className="biblioteca__contagem">{plural(resultados.length, "arquivo")}</span>
                    <FiltrosAtivos cor={corAtual} tag={tagAtual} mudar={mudar} />
                  </h2>
                  {resultados.length === 0 ? (
                    <p className="bloco__vazio resultados__vazio">Nada encontrado pra “{consulta.trim()}”</p>
                  ) : (
                    <div className="resultados">
                      {resultados.map((r) => (
                        <LinhaDeResultado
                          key={r.arquivo.caminho}
                          resultado={r}
                          consulta={consulta}
                          local={localDoArquivo(r.arquivo.caminho, pastas, apelidos)}
                          aoAbrir={() => aoAbrir(r.arquivo.caminho)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                <>
                  {lugar === null && (subpastas.length > 0 || lendo.length > 0) && (
                    <SecaoDePastas
                      pastas={subpastas}
                      importando={lendo.map((l) => (
                        <CartaoImportando key={l.pasta} lendo={l} nome={nomeDaRaiz(l.pasta, apelidos)} cor={cores[l.pasta] ?? null} />
                      ))}
                      cartao={(r) => (
                        <CartaoPasta
                          key={r.pasta}
                          resumo={r}
                          nome={nomeDaRaiz(r.pasta, apelidos)}
                          cor={cores[r.pasta] ?? null}
                          aoEntrar={() => ir(r.pasta)}
                          aoMenu={(x, y) => abrirMenu(r.pasta, x, y)}
                        />
                      )}
                    />
                  )}

                  {lugar !== null || filtrando ? (
                    <section ref={secaoDeArquivos} className="biblioteca__secao biblioteca__secao--arquivos">
                      <div className="biblioteca__rotulo-com-acao">
                        <h2 className="biblioteca__rotulo">
                          {lugar ? "Conteúdo" : tagAtual && corAtual ? "Arquivos com" : tagAtual ? "Arquivos com a tag" : "Arquivos com grifo"}
                          <span className="biblioteca__contagem">
                            {lugar && pastasNaTabela.length
                              ? `${plural(pastasNaTabela.length, "pasta")} · ${plural(linhas.length, "arquivo")}`
                              : linhas.length}
                          </span>
                          <FiltrosAtivos cor={corAtual} tag={tagAtual} mudar={mudar} />
                        </h2>
                        <SeletorDeOrdem ordem={vista.ordem} aoMudar={(ordem) => mudar({ ordem })} />
                      </div>
                      <BarraDeFiltros vista={vista} mudar={mudar} comSubpastas={lugar !== null} />
                      <TabelaDeArquivos
                        linhas={linhas}
                        leitura={leitura}
                        ordem={vista.ordem}
                        comOrigem={tagAtual !== null}
                        local={
                          lugar === null
                            ? {
                                rotulo: "Pasta",
                                de: (r) => localDoArquivo(r.arquivo.caminho, pastas, apelidos),
                              }
                            : vista.incluirSubpastas
                              ? {
                                  rotulo: "Subpasta",
                                  de: (r) => subpastaDoArquivo(r.arquivo, lugar),
                                }
                              : undefined
                        }
                        vazio={
                          comSubpastas > 0 ? (
                            <>
                              Nenhum arquivo direto nesta pasta com esses filtros.{" "}
                              <button className="botao-link" onClick={() => mudar({ incluirSubpastas: true })}>
                                Incluir subpastas ({comSubpastas})
                              </button>
                            </>
                          ) : (
                            "Nenhum arquivo com esses filtros"
                          )
                        }
                        aoAbrir={aoAbrir}
                        pastas={pastasNaTabela}
                        aoEntrar={ir}
                      />
                    </section>
                  ) : (
                    <section className="biblioteca__secao biblioteca__secao--arquivos">
                      <h2 className="biblioteca__rotulo">Continuar lendo</h2>
                      {recentes.length === 0 ? (
                        <p className="bloco__vazio resultados__vazio">Ainda não há leituras. Os arquivos que você abrir aparecem aqui.</p>
                      ) : (
                        <TabelaDeArquivos
                          linhas={recentes.map((arquivo) => ({
                            arquivo,
                            noDocumento: false,
                            emGrifos: 0,
                          }))}
                          leitura={leitura}
                          ordem="leitura"
                          comOrigem={false}
                          local={{
                            rotulo: "Pasta",
                            de: (r) => localDoArquivo(r.arquivo.caminho, pastas, apelidos),
                          }}
                          vazio={null}
                          aoAbrir={aoAbrir}
                        />
                      )}
                    </section>
                  )}

                  {lugar === null && !filtrando && avulsos.length > 0 && (
                    <section className="biblioteca__secao">
                      <h2 className="biblioteca__rotulo">
                        Arquivos avulsos
                        <span className="biblioteca__contagem">fora das pastas</span>
                      </h2>
                      <div className="resultados">
                        {avulsos.map((a) => (
                          <button key={a.caminho} className="resultado" onClick={() => aoAbrir(a.caminho)} title={a.caminho}>
                            <span className="resultado__topo">
                              <span className="resultado__icone">
                                <FileText size={16} strokeWidth={1.5} />
                              </span>
                              <span className="resultado__titulo">{nomeDe(a.caminho)}</span>
                              <span className="resultado__pasta">{pastaDe(a.caminho)}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </main>

            <PainelDoLugar
              titulo={lugar ? no!.nome : "Biblioteca"}
              resumo={resumo}
              tags={tags}
              caminho={lugar}
              totalPastas={pastas.length}
              comErro={lugar !== null && pronto.pastasComErro.includes(lugar)}
              aoRemover={ehPastaDaBiblioteca ? () => aoRemoverPasta(lugar) : null}
              cor={ehPastaDaBiblioteca ? (cores[lugar] ?? null) : undefined}
              aoMudarCor={ehPastaDaBiblioteca ? (cor) => aoMudarCorDaPasta(lugar, cor) : undefined}
              aoCopiarCaminho={() => copiarTexto(nativo(lugar ?? ""))}
              aoMostrarNoSistema={() => lugar && aoMostrarNoSistema(lugar)}
              soLeitura={pronto.soLeitura}
              corAtual={corAtual}
              aoEscolherCor={(cor) => escolherNoPainel({ cor })}
              tagAtual={tagAtual}
              aoEscolherTag={(tag) => escolherNoPainel({ tag })}
            />
          </>
        )}
      </div>

      {menu && pastas.includes(menu.pasta) && (
        <MenuDaPasta
          {...menu}
          nome={nomeDaRaiz(menu.pasta, apelidos)}
          apelido={apelidos[menu.pasta] ?? ""}
          cor={cores[menu.pasta] ?? null}
          soLeitura={pronto?.soLeitura ?? true}
          aoFechar={fecharMenu}
          aoAbrir={() => ir(menu.pasta)}
          aoMudarCor={(cor) => aoMudarCorDaPasta(menu.pasta, cor)}
          aoMudarApelido={(apelido) => aoMudarApelidoDaPasta(menu.pasta, apelido)}
          aoMostrarNoSistema={() => aoMostrarNoSistema(menu.pasta)}
          aoCopiarCaminho={() => void copiarTexto(nativo(menu.pasta))}
          aoRemover={() => aoRemoverPasta(menu.pasta)}
        />
      )}
    </div>
  );
}

/** Os filtros ligados no rótulo da lista: a cor do grifo primeiro, depois a tag, cada um com o seu ×. */
function FiltrosAtivos({ cor, tag, mudar }: { cor: Cor | null; tag: string | null; mudar: (m: Partial<VistaDaBiblioteca>) => void }) {
  return (
    <>
      {cor && (
        <Filtro marca={<Amostra cor={cor} largura={8} altura={12} />} nome={NOME_DA_COR[cor]} rotulo={`grifo ${NOME_DA_COR[cor].toLowerCase()}`} aoLimpar={() => mudar({ cor: null })} />
      )}
      {tag && <Filtro marca={<span className="ponto" style={{ background: fundoDaTag(tag) }} />} nome={tag} rotulo={`a tag ${tag}`} aoLimpar={() => mudar({ tag: null })} />}
    </>
  );
}

function Filtro({ marca, nome, rotulo, aoLimpar }: { marca: ReactNode; nome: string; rotulo: string; aoLimpar: () => void }) {
  return (
    <span className="filtro">
      {marca}
      {nome}
      <button className="filtro__limpar" onClick={aoLimpar} aria-label={`Tirar o filtro por ${rotulo}`} title="Tirar o filtro · Esc">
        <X size={12} strokeWidth={1.5} />
      </button>
    </span>
  );
}

/** O texto com o termo buscado destacado. */
function Realce({ texto, consulta }: { texto: string; consulta: string }) {
  return (
    <>
      {partesDestacadas(texto, consulta).map((p, i) =>
        p.destaque ? (
          <mark key={i} className="realce">
            {p.texto}
          </mark>
        ) : (
          p.texto
        ),
      )}
    </>
  );
}

/** Quantas linhas de motivo cabem embaixo do título antes do "e mais". */
const MOTIVOS_VISIVEIS = 3;

function LinhaDeResultado({
  resultado,
  consulta,
  local,
  aoAbrir,
}: {
  resultado: ResultadoDaBusca;
  consulta: string;
  local: string;
  aoAbrir: () => void;
}) {
  const { arquivo } = resultado;
  // O título já aparece destacado no topo; não vira linha de motivo.
  const motivos = resultado.motivos.filter((m) => m.tipo !== "titulo");
  const sobra = motivos.length - MOTIVOS_VISIVEIS;
  return (
    <button className="resultado" onClick={aoAbrir} title={arquivo.caminho}>
      <span className="resultado__topo">
        <span className="resultado__icone">
          <FileText size={16} strokeWidth={1.5} />
        </span>
        <span className="resultado__titulo">
          <Realce texto={arquivo.titulo} consulta={consulta} />
        </span>
        <span className="resultado__pasta">{local}</span>
      </span>
      {motivos.length > 0 && (
        <span className="resultado__motivos">
          {motivos.slice(0, MOTIVOS_VISIVEIS).map((m, i) => (
            <LinhaDeMotivo key={i} motivo={m} consulta={consulta} />
          ))}
          {sobra > 0 && <span className="motivo motivo--mais">e mais {sobra}</span>}
        </span>
      )}
    </button>
  );
}

function LinhaDeMotivo({ motivo, consulta }: { motivo: Motivo; consulta: string }) {
  const texto = motivo.tipo === "nota" ? recortarEmVolta(motivo.texto, consulta) : motivo.texto;
  return (
    <span className="motivo">
      <span className="motivo__tipo">{ROTULO_DO_MOTIVO[motivo.tipo]}</span>
      <span className="motivo__ponto" aria-hidden>
        ·
      </span>
      <span className="motivo__texto">
        <Realce texto={texto} consulta={consulta} />
        {motivo.trecho && <span className="motivo__trecho">“{recortarEmVolta(motivo.trecho, "", 0, 60)}”</span>}
      </span>
    </span>
  );
}

function AvisoSoLeitura() {
  return <div className="aviso">A configuração foi salva por uma versão mais nova do Mochi. Dá pra ver a biblioteca, mas não mudar as pastas.</div>;
}

/**
 * Contorno da frente de vidro da pasta, pro `clip-path`: a aba no canto superior esquerdo desce em S até o corpo.
 * `polygon()` não tem curva, então os cantos e a rampa viram pontos; as medidas em % acompanham a largura do cartão.
 * `recuo` encolhe o contorno pra dentro (o aro de brilho é o contorno menos ele mesmo recuado 1px).
 */
function contornoDaFrente(recuo: number): string[] {
  const ABA = 42; // % da largura
  const ALTURA_DA_ABA = 12;
  const RAMPA = 22;
  const RAIO = 14;
  const pontos: string[] = [];
  const medida = (pct: number, px: number) => {
    const n = Math.round(px * 10) / 10;
    return pct ? `calc(${pct}% ${n < 0 ? "-" : "+"} ${Math.abs(n)}px)` : `${n}px`;
  };
  const arco = (cxPct: number, cxPx: number, cyPct: number, cyPx: number, de: number, ate: number) => {
    for (let i = 0; i <= 4; i++) {
      const a = ((de + ((ate - de) * i) / 4) * Math.PI) / 180;
      pontos.push(`${medida(cxPct, cxPx + (RAIO - recuo) * Math.cos(a))} ${medida(cyPct, cyPx + (RAIO - recuo) * Math.sin(a))}`);
    }
  };
  arco(0, RAIO, 0, RAIO, 180, 270);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    pontos.push(`${medida(ABA, RAMPA * t)} ${medida(0, recuo + (ALTURA_DA_ABA * (1 - Math.cos(Math.PI * t))) / 2)}`);
  }
  arco(100, -RAIO, 0, ALTURA_DA_ABA + RAIO, 270, 360);
  arco(100, -RAIO, 100, -RAIO, 0, 90);
  arco(0, RAIO, 100, -RAIO, 90, 180);
  return pontos;
}
const FORMA_DA_FRENTE = `polygon(${contornoDaFrente(0).join(", ")})`;
const FORMA_DO_ARO = (() => {
  const fora = contornoDaFrente(0);
  const dentro = contornoDaFrente(1);
  return `polygon(evenodd, ${[...fora, fora[0], ...dentro, dentro[0]].join(", ")})`;
})();

/** A pasta: fundo e aba na cor, duas folhas saindo (uma com grifo) e a frente de vidro fosco com os dados. Clicar entra nela. */
/** Largura mínima do cartão e espaço entre eles: os mesmos números do `.pastas` no CSS. */
const CARTAO_MINIMO = 200;
const ESPACO_ENTRE_CARTOES = 16;
const LINHAS_DE_PASTAS = 2;

/**
 * Pastas da biblioteca. Mostra só as duas primeiras linhas da grade, pra muitas pastas não
 * empurrarem o "Continuar lendo" pra fora da tela; "Ver todas" abre o resto.
 */
function SecaoDePastas({
  pastas,
  cartao,
  importando,
}: {
  pastas: ResumoPasta[];
  cartao: (r: ResumoPasta) => ReactNode;
  /** Cartões das pastas ainda sendo importadas: vêm primeiro, pra aparecerem mesmo com a grade recolhida. */
  importando: ReactNode[];
}) {
  const grade = useRef<HTMLDivElement>(null);
  const [colunas, setColunas] = useState(0);
  const [todas, setTodas] = useState(false);

  // Conta as colunas como o `repeat(auto-fill, minmax(200px, 1fr))` conta.
  useEffect(() => {
    const el = grade.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const medir = () =>
      setColunas(Math.max(1, Math.floor((el.clientWidth + ESPACO_ENTRE_CARTOES) / (CARTAO_MINIMO + ESPACO_ENTRE_CARTOES))));
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const cartoes = [...importando, ...pastas.map(cartao)];
  const limite = colunas * LINHAS_DE_PASTAS;
  const cabeTudo = colunas === 0 || cartoes.length <= limite;
  const visiveis = todas || cabeTudo ? cartoes : cartoes.slice(0, limite);

  return (
    <section className="biblioteca__secao">
      <div className="biblioteca__rotulo-com-acao biblioteca__rotulo-com-acao--pastas">
        <h2 className="biblioteca__rotulo">
          Pastas
          {!cabeTudo && <span className="biblioteca__contagem">{cartoes.length}</span>}
        </h2>
        {!cabeTudo && (
          <button className="botao-texto" aria-expanded={todas} onClick={() => setTodas((t) => !t)}>
            {todas ? "Mostrar menos" : "Ver todas"}
          </button>
        )}
      </div>
      <div className="pastas" ref={grade}>
        {visiveis}
      </div>
    </section>
  );
}

function CartaoPasta({
  resumo,
  nome,
  cor: corDaPasta,
  aoEntrar,
  aoMenu,
}: {
  resumo: ResumoPasta;
  nome: string;
  cor: Cor | null;
  aoEntrar: () => void;
  aoMenu: (x: number, y: number) => void;
}) {
  const cor = corPredominante(resumo.grifosPorCor);
  return (
    <button
      className={`pasta${corDaPasta ? " pasta--colorida" : ""}`}
      style={corDaPasta ? ({ "--cor-pasta": `var(--tag-${corDaPasta})` } as CSSProperties) : undefined}
      onClick={aoEntrar}
      onContextMenu={(e) => {
        e.preventDefault();
        aoMenu(e.clientX, e.clientY);
      }}
      title={resumo.pasta}
    >
      <span className="pasta__aba" />
      <span className="pasta__fundo" />
      <span className="pasta__folha pasta__folha--tras">
        <span className="pasta__risco" style={{ width: "64%" }} />
        <span className="pasta__risco" style={{ width: "78%" }} />
      </span>
      <span className="pasta__folha">
        <span className="pasta__risco" style={{ width: "58%" }} />
        <span className={`pasta__grifo amostra amostra--${cor}`} />
        <span className="pasta__risco" style={{ width: "72%" }} />
        <span className="pasta__risco" style={{ width: "44%" }} />
      </span>
      <span className="pasta__frente" style={{ clipPath: FORMA_DA_FRENTE }}>
        <span className="pasta__nome">{nome}</span>
        <span className="pasta__meta">
          {plural(resumo.totalArquivos, "arquivo")} · {plural(resumo.totalGrifos, "grifo")}
        </span>
      </span>
      <span className="pasta__aro" style={{ clipPath: FORMA_DO_ARO }} />
    </button>
  );
}

/** Pasta que acabou de entrar e ainda está sendo lida: o mesmo cartão, com as folhas entrando e a contagem subindo. */
function CartaoImportando({ lendo, nome, cor }: { lendo: PastaLendo; nome: string; cor: Cor | null }) {
  return (
    <div
      className={`pasta pasta--importando${cor ? " pasta--colorida" : ""}`}
      style={cor ? ({ "--cor-pasta": `var(--tag-${cor})` } as CSSProperties) : undefined}
      role="status"
      aria-busy
      title={`Importando ${lendo.pasta}`}
    >
      <span className="pasta__aba" />
      <span className="pasta__fundo" />
      <span className="pasta__folha pasta__folha--tras">
        <span className="pasta__risco" style={{ width: "64%" }} />
        <span className="pasta__risco" style={{ width: "78%" }} />
      </span>
      <span className="pasta__folha">
        <span className="pasta__risco" style={{ width: "58%" }} />
        <span className="pasta__risco" style={{ width: "72%" }} />
        <span className="pasta__risco" style={{ width: "44%" }} />
      </span>
      <span className="pasta__frente" style={{ clipPath: FORMA_DA_FRENTE }}>
        <span className="pasta__nome">{nome}</span>
        <span className="pasta__meta pasta__meta--importando">
          <LoaderCircle className="girando" size={13} strokeWidth={1.75} aria-hidden />
          Importando… {lendo.arquivos > 0 && plural(lendo.arquivos, "arquivo")}
        </span>
      </span>
      <span className="pasta__aro" style={{ clipPath: FORMA_DO_ARO }} />
    </div>
  );
}
