import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, Copy, Folder, PanelRight, Search } from "lucide-react";
import { criarAncora } from "../nucleo/ancora";
import { adicionarGrifo, adicionarTag, atualizarGrifo, removerGrifo, removerTag, type Grifo } from "../nucleo/anotacoes";
import { nomeDe, pastaDe } from "../nucleo/caminhos";
import { alterarPreferencias, registrarLeitura } from "../nucleo/config";
import { CORES, type Cor } from "../nucleo/cores";
import { aumentarTamanho, diminuirTamanho, preferenciasPadrao, tamanhoPadrao, variaveisDeLeitura } from "../nucleo/preferencias";
import { juntarTags } from "../nucleo/tags";
import type { Plataforma } from "../plataforma";
import { BarraGrifo } from "./BarraGrifo";
import { BuscaNoDocumento } from "./BuscaNoDocumento";
import { copiarTexto } from "./copiar";
import { Conteudo, type PosicaoDoGrifo, type Selecao } from "./Conteudo";
import { PainelDocumento, type FocoDoEditor } from "./PainelDocumento";
import { Amostra } from "./pecas";
import { alterarConfig, gravarConfigJa, loja, useConfig } from "./useConfig";
import { useDocumento } from "./useDocumento";

interface Props {
  caminho: string;
  plataforma: Plataforma;
  aoAbrir: (caminho: string) => void;
  aoVoltar: () => void;
  /** Nome do lugar pra onde "voltar" leva (a pasta de onde se veio, ou "Biblioteca"). */
  rotuloVoltar?: string;
  /** Abre a biblioteca na pasta do arquivo; sem a função, a pasta do cabeçalho é só texto. */
  aoIrParaPasta?: (pasta: string) => void;
}

const PALAVRAS_POR_MINUTO = 200;
/** A rolagem vai pra config no máximo uma vez a cada tanto; o disco tem o próprio debounce. */
const ESPERA_PARA_REGISTRAR = 300;

export function Leitura({ caminho, plataforma, aoAbrir, aoVoltar, rotuloVoltar = "Biblioteca", aoIrParaPasta }: Props) {
  const { estado, alterarAnotacoes } = useDocumento(caminho);
  const [selecao, setSelecao] = useState<Selecao | null>(null);
  const [ativo, setAtivo] = useState<{ id: string; retangulo: DOMRect | null } | null>(null);
  const [foco, setFoco] = useState<FocoDoEditor>(null);
  const [posicoes, setPosicoes] = useState<Map<string, PosicaoDoGrifo>>(new Map());
  const [painelAberto, setPainelAberto] = useState(true);
  const [rolagem, setRolagem] = useState({ progresso: 0, secao: null as string | null });
  const papel = useRef<HTMLDivElement>(null);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const campoBusca = useRef<HTMLInputElement>(null);
  // A última consulta volta quando a busca reabre, como no navegador.
  const consultaBusca = useRef("");
  const [copiado, setCopiado] = useState(false);
  // Copia o Markdown como está no disco agora, com frontmatter e tudo.
  const copiar = useCallback(async () => {
    try {
      if (await copiarTexto(await plataforma.lerTexto(caminho))) setCopiado(true);
    } catch (e) {
      console.error("Não consegui copiar o arquivo", e);
    }
  }, [plataforma, caminho]);
  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 1600);
    return () => clearTimeout(t);
  }, [copiado]);
  const estadoConfig = useConfig();
  const configCarregada = estadoConfig.tipo === "pronto";
  const preferencias = configCarregada ? estadoConfig.config.preferencias : preferenciasPadrao();

  const pronto = estado.tipo === "pronto" ? estado : null;
  const grifos = pronto?.anotacoes.grifos ?? [];
  // Logo depois de trocar de arquivo, `pronto` ainda é o documento anterior.
  const docDoCaminho = pronto?.caminho === caminho ? pronto.doc : null;

  // Onde a leitura parou. Só conta depois que a rolagem salva foi restaurada: antes disso o
  // papel está no topo e registraria a posição errada.
  const caminhoAtual = useRef(caminho);
  caminhoAtual.current = caminho;
  const restauradoPara = useRef<string | null>(null);
  const leituraAtual = useRef<{ caminho: string; posicao: number; progresso: number } | null>(null);
  const timerRegistro = useRef<ReturnType<typeof setTimeout> | null>(null);

  const registrar = useCallback(() => {
    if (timerRegistro.current) clearTimeout(timerRegistro.current);
    timerRegistro.current = null;
    const l = leituraAtual.current;
    if (l) alterarConfig((c) => registrarLeitura(c, l.caminho, l, new Date()));
  }, []);

  const anotarLeitura = useCallback(
    (posicao: number) => {
      const anterior = leituraAtual.current;
      const progresso = anterior?.caminho === caminhoAtual.current ? Math.max(anterior.progresso, posicao) : posicao;
      leituraAtual.current = { caminho: caminhoAtual.current, posicao, progresso };
      timerRegistro.current ??= setTimeout(registrar, ESPERA_PARA_REGISTRAR);
    },
    [registrar],
  );

  // Trocar de arquivo limpa a seleção e o grifo ativo e volta pro topo até a posição salva
  // ser restaurada. Sair do arquivo (outro arquivo ou a biblioteca) grava onde ele parou.
  useEffect(() => {
    setSelecao(null);
    setAtivo(null);
    setBuscaAberta(false);
    restauradoPara.current = null;
    papel.current?.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      if (leituraAtual.current?.caminho === caminho) registrar();
      leituraAtual.current = null;
      void gravarConfigJa();
    };
  }, [caminho, registrar]);

  // Fechar a janela no meio da leitura também grava.
  useEffect(() => {
    const aoSair = () => {
      registrar();
      void gravarConfigJa();
    };
    window.addEventListener("pagehide", aoSair);
    return () => window.removeEventListener("pagehide", aoSair);
  }, [registrar]);

  const grifar = useCallback(
    (cor: Cor, depois?: FocoDoEditor) => {
      if (!selecao) return;
      const grifo: Grifo = {
        id: crypto.randomUUID(),
        cor,
        ancora: criarAncora(selecao.texto, selecao.intervalo.inicio, selecao.intervalo.fim),
        tags: [],
        nota: "",
        criadoEm: new Date().toISOString(),
      };
      alterarAnotacoes((a) => adicionarGrifo(a, grifo));
      document.getSelection()?.removeAllRanges();
      setSelecao(null);
      if (depois) {
        setPainelAberto(true);
        setAtivo({ id: grifo.id, retangulo: null });
        setFoco(depois);
      }
    },
    [selecao, alterarAnotacoes],
  );

  const mudarGrifo = useCallback(
    (id: string, mudanca: Partial<Pick<Grifo, "cor" | "nota" | "tags">>) => alterarAnotacoes((a) => atualizarGrifo(a, id, mudanca)),
    [alterarAnotacoes],
  );

  const apagarGrifo = useCallback(
    (id: string) => {
      alterarAnotacoes((a) => removerGrifo(a, id));
      setAtivo(null);
    },
    [alterarAnotacoes],
  );

  const ativarGrifo = useCallback((id: string | null, retangulo: DOMRect | null = null) => {
    setFoco(null);
    setAtivo(id ? { id, retangulo } : null);
    if (id && !retangulo) {
      document.querySelector(`mark[data-grifo="${id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, []);

  // Atalhos: 1 a 5 grifam a seleção ou trocam a cor do grifo ativo; Delete apaga; Esc solta.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      const indice = Number(e.key) - 1;
      if (indice >= 0 && indice < CORES.length) {
        if (selecao) grifar(CORES[indice]);
        else if (ativo) mudarGrifo(ativo.id, { cor: CORES[indice] });
        else return;
        e.preventDefault();
      } else if ((e.key === "Delete" || e.key === "Backspace") && ativo && !selecao) {
        apagarGrifo(ativo.id);
        e.preventDefault();
      } else if (e.key === "Escape") {
        setAtivo(null);
        document.getSelection()?.removeAllRanges();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [selecao, ativo, grifar, mudarGrifo, apagarGrifo]);

  // Ctrl+F abre a busca, com o texto selecionado se for curto. Já aberta, só volta o foco pro campo.
  const abrirBusca = useCallback(() => {
    const selecionado = document.getSelection()?.toString().trim() ?? "";
    if (!buscaAberta && selecionado && selecionado.length <= 80 && !/\n/.test(selecionado)) consultaBusca.current = selecionado;
    setBuscaAberta(true);
    campoBusca.current?.focus();
    campoBusca.current?.select();
  }, [buscaAberta]);

  const fecharBusca = useCallback(() => {
    setBuscaAberta(false);
    papel.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!buscaAberta) return;
    campoBusca.current?.focus();
    campoBusca.current?.select();
  }, [buscaAberta]);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "f") return;
      e.preventDefault();
      abrirBusca();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [abrirBusca]);

  // Tamanho do texto: Ctrl+= ou Ctrl++ aumenta, Ctrl+- diminui, Ctrl+0 volta ao padrão.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const mudar =
        e.key === "=" || e.key === "+" ? aumentarTamanho : e.key === "-" ? diminuirTamanho : e.key === "0" ? tamanhoPadrao : null;
      if (!mudar) return;
      e.preventDefault();
      alterarConfig((c) => alterarPreferencias(c, mudar));
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  // Progresso e seção atual, a partir da rolagem do papel.
  const aoRolar = useCallback(() => {
    const el = papel.current;
    if (!el) return;
    const maximo = el.scrollHeight - el.clientHeight;
    const progresso = maximo > 0 ? el.scrollTop / maximo : 1;
    // Seção atual: o último título que já passou do topo do papel. No fim do texto, o último
    // título visível (a última seção pode ser curta demais pra chegar ao topo).
    const topo = el.getBoundingClientRect().top;
    const limite = progresso > 0.99 ? el.clientHeight : 96;
    let secao: string | null = null;
    for (const h of el.querySelectorAll<HTMLElement>(".leitura h2[id], .leitura h3[id], .leitura h4[id]")) {
      if (h.getBoundingClientRect().top - topo <= limite) secao = h.id;
      else break;
    }
    setRolagem({ progresso, secao });
    setAtivo((a) => (a?.retangulo ? { ...a, retangulo: null } : a));
    if (restauradoPara.current === caminhoAtual.current) anotarLeitura(progresso);
  }, [anotarLeitura]);
  useEffect(aoRolar, [aoRolar, pronto?.doc]);

  // Volta pra onde a leitura parou, uma vez por abertura, quando o texto já está no papel e
  // as fontes carregaram (a Literata muda a altura do texto). Sem registro, fica no topo.
  useEffect(() => {
    if (!docDoCaminho || !configCarregada) return;
    let cancelado = false;
    // Medir força o layout, que é quando o navegador pede as fontes do texto novo; só então
    // `fonts.ready` espera por elas.
    void papel.current?.scrollHeight;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      const el = papel.current;
      const estadoConfig = loja.obter();
      if (cancelado || !el || estadoConfig.tipo !== "pronto" || restauradoPara.current === caminho) return;
      restauradoPara.current = caminho;
      const posicao = estadoConfig.config.leitura[caminho]?.posicao ?? 0;
      el.scrollTo({ top: posicao * (el.scrollHeight - el.clientHeight), behavior: "instant" });
      aoRolar();
    });
    return () => {
      cancelado = true;
    };
  }, [caminho, docDoCaminho, configCarregada, aoRolar]);

  const tags = useMemo(() => (pronto ? juntarTags(pronto.doc.tagsDoFrontmatter, pronto.anotacoes.tags) : []), [pronto]);
  const palavras = useMemo(() => pronto?.doc.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length ?? 0, [pronto]);
  const minutosRestantes = Math.max(1, Math.ceil(((1 - rolagem.progresso) * palavras) / PALAVRAS_POR_MINUTO));
  const grifoAtivo = grifos.find((g) => g.id === ativo?.id);
  const titulo = pronto?.doc.titulo ?? nomeDe(caminho);
  const titulosSumario = pronto?.doc.titulos.filter((t) => t.nivel >= 2 && t.nivel <= 4) ?? [];

  return (
    <div className="app">
      <nav className="lateral" aria-label="Navegação">
        <button className="linha" onClick={aoVoltar}>
          <span className="linha__icone"><ChevronLeft size={16} strokeWidth={1.5} /></span>
          <span className="linha__texto">{rotuloVoltar}</span>
        </button>

        {titulosSumario.length > 0 && (
          <div className="lateral__secao">
            <div className="lateral__rotulo">Sumário</div>
            <div className="lateral__lista">
              {titulosSumario.map((t) => {
                const atual = rolagem.secao === t.id;
                return (
                  <div key={t.id} className={`sumario__item sumario__item--n${t.nivel + 0}`}>
                    {atual && (
                      <span className="sumario__marca">
                        <Amostra cor="rosa" />
                      </span>
                    )}
                    <button
                      className={`linha${atual ? " linha--ativa" : ""}`}
                      onClick={() => document.getElementById(t.id)?.scrollIntoView()}
                    >
                      <span className="linha__texto">{t.texto}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="lateral__rodape">
          <div className="progresso">
            <span>{Math.round(rolagem.progresso * 100)}% lido</span>
            <span>{rolagem.progresso >= 0.99 ? "fim" : `faltam ${minutosRestantes} min`}</span>
          </div>
          <div className="barra">
            <span style={{ width: `${rolagem.progresso * 100}%` }} />
          </div>
        </div>
      </nav>

      {/* Texto e painel do documento num cartão só. */}
      <div className="cartao">
        <main className="centro">
          <header className="cabecalho">
            <span className="cabecalho__caminho">
              {aoIrParaPasta ? (
                <button className="cabecalho__pasta" onClick={() => aoIrParaPasta(pastaDe(caminho))} title={`Abrir ${pastaDe(caminho)} na biblioteca`}>
                  <Folder size={16} strokeWidth={1.5} />
                  {nomeDe(pastaDe(caminho))}
                </button>
              ) : (
                <>
                  <Folder size={16} strokeWidth={1.5} />
                  {nomeDe(pastaDe(caminho))}
                </>
              )}
              <span>/</span>
            </span>
            <span className="cabecalho__titulo">{titulo}</span>
            <div className="cabecalho__acoes">
              {buscaAberta ? (
                <BuscaNoDocumento
                  papel={papel}
                  campo={campoBusca}
                  consultaInicial={consultaBusca.current}
                  aoMudarConsulta={(c) => (consultaBusca.current = c)}
                  aoFechar={fecharBusca}
                />
              ) : (
                <button className="botao-icone" onClick={abrirBusca} aria-label="Buscar no texto" title="Buscar no texto · Ctrl+F">
                  <Search size={16} strokeWidth={1.5} />
                </button>
              )}
              <button
                className={`botao-icone${copiado ? " botao-icone--copiado" : ""}`}
                onClick={() => void copiar()}
                aria-label="Copiar o Markdown"
                title="Copiar o Markdown do arquivo todo"
              >
                {copiado ? (
                  <>
                    <Check size={16} strokeWidth={1.5} /> <span role="status">Copiado</span>
                  </>
                ) : (
                  <Copy size={16} strokeWidth={1.5} />
                )}
              </button>
              {!painelAberto && (
                <button className="botao-icone" onClick={() => setPainelAberto(true)} aria-label="Mostrar painel" title="Mostrar painel">
                  <PanelRight size={16} strokeWidth={1.5} />
                </button>
              )}
            </div>
          </header>

          {pronto?.soLeitura && (
            <div className="aviso">As anotações deste arquivo foram salvas por uma versão mais nova do Mochi. Dá pra ler, mas não editar.</div>
          )}

          <div className="papel" ref={papel} onScroll={aoRolar} tabIndex={-1}>
            <div className="papel__miolo">
              {estado.tipo === "carregando" && <p className="bloco__vazio">Abrindo…</p>}
              {estado.tipo === "erro" && <p className="bloco__vazio">Não consegui abrir este arquivo: {estado.mensagem}</p>}
              {pronto && (
                <Conteudo
                  html={pronto.doc.html}
                  estilo={variaveisDeLeitura(preferencias)}
                  caminho={caminho}
                  grifos={grifos}
                  grifoAtivo={ativo?.id ?? null}
                  plataforma={plataforma}
                  aoSelecionar={(s) => {
                    setSelecao(s);
                    if (s) setAtivo(null);
                  }}
                  aoClicarGrifo={(id, retangulo) => ativarGrifo(id, retangulo)}
                  aoPosicionar={setPosicoes}
                  aoAbrirMarkdown={aoAbrir}
                />
              )}
            </div>
          </div>
        </main>

        {painelAberto && pronto && (
          <PainelDocumento
            tags={tags}
            grifos={grifos}
            posicoes={posicoes}
            grifoAtivo={ativo?.id ?? null}
            foco={foco}
            soLeitura={pronto.soLeitura}
            aoAdicionarTag={(t) => alterarAnotacoes((a) => adicionarTag(a, t))}
            aoRemoverTag={(t) => alterarAnotacoes((a) => removerTag(a, t))}
            aoAtivarGrifo={(id) => ativarGrifo(id)}
            aoMudarGrifo={mudarGrifo}
            aoApagarGrifo={apagarGrifo}
            aoFechar={() => setPainelAberto(false)}
          />
        )}
      </div>

      {!pronto?.soLeitura && selecao && (
        <BarraGrifo
          retangulo={selecao.retangulo}
          aoEscolherCor={(cor) => grifar(cor)}
          aoTag={() => grifar("amarelo", "tag")}
          aoNota={() => grifar("amarelo", "nota")}
        />
      )}
      {!pronto?.soLeitura && !selecao && grifoAtivo && ativo?.retangulo && (
        <BarraGrifo
          retangulo={ativo.retangulo}
          corAtual={grifoAtivo.cor}
          aoEscolherCor={(cor) => mudarGrifo(grifoAtivo.id, { cor })}
          aoTag={() => {
            setPainelAberto(true);
            setAtivo({ id: grifoAtivo.id, retangulo: null });
            setFoco("tag");
          }}
          aoNota={() => {
            setPainelAberto(true);
            setAtivo({ id: grifoAtivo.id, retangulo: null });
            setFoco("nota");
          }}
          aoApagar={() => apagarGrifo(grifoAtivo.id)}
        />
      )}
    </div>
  );
}
