import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, Copy, Folder, PanelRight, Search } from "lucide-react";
import { criarAncora } from "../nucleo/ancora";
import { adicionarGrifo, adicionarTag, atualizarGrifo, removerGrifo, removerTag, type Grifo } from "../nucleo/anotacoes";
import { nomeDe, pastaDe } from "../nucleo/caminhos";
import { alterarPreferencias, registrarLeitura } from "../nucleo/config";
import { CORES, type Cor } from "../nucleo/cores";
import { citacao } from "../nucleo/ferramentas";
import { aumentarTamanho, diminuirTamanho, preferenciasPadrao, tamanhoPadrao, variaveisDeLeitura } from "../nucleo/preferencias";
import { juntarTags } from "../nucleo/tags";
import type { Plataforma } from "../plataforma";
import { BarraGrifo } from "./BarraGrifo";
import { BuscaNoDocumento } from "./BuscaNoDocumento";
import { copiarTexto } from "./copiar";
import { Conteudo, type PosicaoDoGrifo, type Selecao, type Soltura } from "./Conteudo";
import { corDoTema, cursorDaFerramenta } from "./cursores";
import { CORES_INICIAIS, Ferramentas, pinta, type Ferramenta, type FerramentaQuePinta } from "./Ferramentas";
import { NovaNota, PainelDocumento, type FocoDoEditor } from "./PainelDocumento";
import { Regua } from "./Regua";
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
  const { estado, alterarAnotacoes, desfazer, refazer, podeDesfazer, podeRefazer } = useDocumento(caminho);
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

  // Ferramentas (ver Ferramentas.tsx). Caneta, Tag e Nota têm cada uma a sua cor.
  const [ferramenta, setFerramenta] = useState<Ferramenta>("selecao");
  const [coresDasFerramentas, setCoresDasFerramentas] = useState<Record<FerramentaQuePinta, Cor>>(CORES_INICIAIS);
  const [carimbo, setCarimbo] = useState<string | null>(null);
  const [escolhendoCarimbo, setEscolhendoCarimbo] = useState(false);
  const [soGrifos, setSoGrifos] = useState(false);
  const [regua, setRegua] = useState(false);
  // Nota aberta junto do trecho (ferramenta Nota), presa ao papel pra rolar com o texto.
  const [notaSolta, setNotaSolta] = useState<{ id: string; topo: number; esquerda: number; acima: boolean } | null>(null);
  // Com uma ferramenta ligada, Alt+arrastar seleciona do jeito comum e a barrinha aparece.
  const [selecaoLivre, setSelecaoLivre] = useState(false);
  const [citado, setCitado] = useState(false);
  useEffect(() => {
    if (!citado) return;
    const t = setTimeout(() => setCitado(false), 1600);
    return () => clearTimeout(t);
  }, [citado]);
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
    setNotaSolta(null);
    setSoGrifos(false);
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

  const novoGrifo = useCallback(
    (trecho: Selecao, cor: Cor, tags: string[] = []) => {
      const grifo: Grifo = {
        id: crypto.randomUUID(),
        cor,
        ancora: criarAncora(trecho.texto, trecho.intervalo.inicio, trecho.intervalo.fim),
        tags,
        nota: "",
        criadoEm: new Date().toISOString(),
      };
      alterarAnotacoes((a) => adicionarGrifo(a, grifo));
      document.getSelection()?.removeAllRanges();
      setSelecao(null);
      return grifo;
    },
    [alterarAnotacoes],
  );

  const grifar = useCallback(
    (cor: Cor, depois?: FocoDoEditor) => {
      if (!selecao) return;
      const grifo = novoGrifo(selecao, cor);
      if (depois) {
        setPainelAberto(true);
        setAtivo({ id: grifo.id, retangulo: null });
        setFoco(depois);
      }
    },
    [selecao, novoGrifo],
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

  /* ---------- Ferramentas ---------- */

  const soGrifosAgora = useRef(soGrifos);
  soGrifosAgora.current = soGrifos;
  // Entrar em "só os grifos" lembra onde o texto estava; sair volta pra lá, ou pro grifo
  // escolhido enquanto o filtro estava ligado.
  // A posição é lida no clique, antes do filtro encolher o texto (e o navegador cortar a rolagem).
  const rolagemAntesDoFiltro = useRef<{ caminho: string; topo: number } | null>(null);
  const alternarSoGrifos = useCallback(() => {
    if (!soGrifosAgora.current) rolagemAntesDoFiltro.current = { caminho: caminhoAtual.current, topo: papel.current?.scrollTop ?? 0 };
    setSoGrifos(!soGrifosAgora.current);
  }, []);

  const soLeituraDoc = pronto?.soLeitura ?? false;
  const ferramentaAtiva: Ferramenta = soLeituraDoc ? "selecao" : ferramenta;
  // A cor com que a ferramenta ligada pinta (fora das que pintam, a da Caneta, pra seleção e cursor).
  const corDaFerramenta = pinta(ferramentaAtiva) ? coresDasFerramentas[ferramentaAtiva] : coresDasFerramentas.caneta;
  const mudarCorDaFerramenta = useCallback(
    (cor: Cor) => {
      if (pinta(ferramentaAtiva)) setCoresDasFerramentas((c) => ({ ...c, [ferramentaAtiva]: cor }));
    },
    [ferramentaAtiva],
  );

  const escolherFerramenta = useCallback((f: Ferramenta) => {
    setFerramenta(f);
    setAtivo(null);
    if (f !== "tag") setEscolhendoCarimbo(false);
  }, []);

  /** Abre a nota do grifo junto do trecho, dentro do papel (rola com o texto). */
  const abrirNotaSolta = useCallback((id: string, retangulo: DOMRect) => {
    const el = papel.current;
    if (!el) return;
    const p = el.getBoundingClientRect();
    // Perto do pé da janela o cartão abre pra cima do trecho.
    const acima = retangulo.bottom + 240 > window.innerHeight;
    const topo = (acima ? retangulo.top : retangulo.bottom) - p.top + el.scrollTop;
    const esquerda = Math.max(16, Math.min(retangulo.left - p.left, p.width - 296));
    setNotaSolta({ id, topo, esquerda, acima });
  }, []);

  const limparSelecao = useCallback(() => {
    document.getSelection()?.removeAllRanges();
    setSelecao(null);
  }, []);

  /** O que a ferramenta ligada faz com um trecho (arrastado ou a frase de um clique). */
  const agirNoTrecho = useCallback(
    (trecho: Selecao) => {
      if (ferramentaAtiva === "caneta") novoGrifo(trecho, corDaFerramenta);
      else if (ferramentaAtiva === "tag") {
        if (!carimbo) {
          setEscolhendoCarimbo(true);
          return;
        }
        novoGrifo(trecho, corDaFerramenta, [carimbo]);
      } else if (ferramentaAtiva === "nota") {
        const grifo = novoGrifo(trecho, corDaFerramenta);
        abrirNotaSolta(grifo.id, trecho.retangulo);
      }
    },
    [ferramentaAtiva, corDaFerramenta, carimbo, novoGrifo, abrirNotaSolta],
  );

  // Clique sem arrastar vira a frase sob o cursor, mas só depois de um instante: se for o
  // começo de um duplo clique (que seleciona uma palavra), quem age é a palavra.
  const frasePendente = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aoSoltar = useCallback(
    (s: Soltura) => {
      if (frasePendente.current) clearTimeout(frasePendente.current);
      frasePendente.current = null;
      if (ferramentaAtiva === "selecao") return;
      if (s.alt) {
        setSelecaoLivre(true);
        return;
      }
      if (ferramentaAtiva === "borracha") {
        if (s.selecao) {
          const tocados = new Set(s.grifosTocados);
          if (tocados.size) alterarAnotacoes((a) => ({ ...a, grifos: a.grifos.filter((g) => !tocados.has(g.id)) }));
          limparSelecao();
        }
        return;
      }
      if (s.selecao) agirNoTrecho(s.selecao);
      else if (s.frase && s.cliques === 1) {
        const frase = s.frase;
        frasePendente.current = setTimeout(() => {
          frasePendente.current = null;
          agirNoTrecho(frase);
        }, 260);
      }
    },
    [ferramentaAtiva, agirNoTrecho, alterarAnotacoes, limparSelecao],
  );
  useEffect(
    () => () => {
      if (frasePendente.current) clearTimeout(frasePendente.current);
    },
    [],
  );

  /** Clique num grifo que já existe: cada ferramenta faz o seu. */
  const aoClicarGrifo = useCallback(
    (id: string, retangulo: DOMRect) => {
      if (ferramentaAtiva === "caneta") mudarGrifo(id, { cor: corDaFerramenta });
      else if (ferramentaAtiva === "borracha") apagarGrifo(id);
      else if (ferramentaAtiva === "nota") abrirNotaSolta(id, retangulo);
      else if (ferramentaAtiva === "tag") {
        if (!carimbo) return setEscolhendoCarimbo(true);
        const g = grifos.find((x) => x.id === id);
        if (g && !g.tags.includes(carimbo)) mudarGrifo(id, { tags: [...g.tags, carimbo] });
      } else ativarGrifo(id, retangulo);
    },
    [ferramentaAtiva, corDaFerramenta, carimbo, grifos, mudarGrifo, apagarGrifo, abrirNotaSolta, ativarGrifo],
  );

  const titulo = pronto?.doc.titulo ?? nomeDe(caminho);
  /** Copia a seleção (ou o grifo ativo) como citação em Markdown, com o arquivo de fonte. */
  const citar = useCallback(async () => {
    const doGrifo = grifos.find((g) => g.id === ativo?.id)?.ancora.exato;
    const trecho = selecao ? (document.getSelection()?.toString() ?? "") : (doGrifo ?? "");
    if (!trecho.trim()) return;
    if (await copiarTexto(citacao(trecho, titulo, nomeDe(caminho)))) setCitado(true);
  }, [grifos, ativo, selecao, titulo, caminho]);

  // Atalhos: 1 a 5 grifam a seleção, trocam a cor do grifo ativo ou a da caneta; Delete apaga;
  // letras ligam as ferramentas; Esc solta o que estiver ativo e, se não houver nada, volta
  // pra Seleção. Ctrl+Z desfaz, Ctrl+Shift+Z ou Ctrl+Y refaz, Ctrl+Shift+C cita.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      const tecla = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (e.altKey) return;
        if (tecla === "z" && !e.shiftKey) {
          if (desfazer()) setAtivo(null);
        } else if ((tecla === "z" && e.shiftKey) || tecla === "y") refazer();
        else if (tecla === "c" && e.shiftKey) void citar();
        else return;
        e.preventDefault();
        return;
      }
      if (e.altKey || e.repeat) return;
      const indice = Number(e.key) - 1;
      if (indice >= 0 && indice < CORES.length) {
        if (selecao) grifar(CORES[indice]);
        else if (ativo) mudarGrifo(ativo.id, { cor: CORES[indice] });
        else if (pinta(ferramentaAtiva)) mudarCorDaFerramenta(CORES[indice]);
        else return;
        e.preventDefault();
      } else if ((e.key === "Delete" || e.key === "Backspace") && ativo && !selecao) {
        apagarGrifo(ativo.id);
        e.preventDefault();
      } else if (e.key === "Escape") {
        if (ativo || selecao) {
          setAtivo(null);
          document.getSelection()?.removeAllRanges();
        } else if (escolhendoCarimbo) setEscolhendoCarimbo(false);
        else escolherFerramenta("selecao");
      } else if (!e.shiftKey && (tecla === "g" || tecla === "r")) {
        if (tecla === "g") alternarSoGrifos();
        else setRegua((v) => !v);
        e.preventDefault();
      } else if (!e.shiftKey && !soLeituraDoc) {
        const porTecla: Record<string, Ferramenta> = { c: "caneta", b: "borracha", t: "tag", n: "nota" };
        const f = porTecla[tecla];
        if (!f) return;
        escolherFerramenta(f);
        if (f === "tag" && !carimbo) setEscolhendoCarimbo(true);
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [selecao, ativo, grifar, mudarGrifo, apagarGrifo, desfazer, refazer, citar, ferramentaAtiva, escolherFerramenta, escolhendoCarimbo, carimbo, soLeituraDoc, alternarSoGrifos]);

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

  // Progresso e seção atual, a partir da rolagem do papel. Em "só os grifos" o texto está
  // encolhido: a rolagem não diz nada sobre a leitura e não é registrada.
  const aoRolar = useCallback(() => {
    const el = papel.current;
    if (!el || soGrifosAgora.current) return;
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

  const primeiraVez = useRef(true);
  useLayoutEffect(() => {
    const el = papel.current;
    if (primeiraVez.current || !el) {
      primeiraVez.current = false;
      return;
    }
    if (soGrifos) {
      el.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    // Trocar de arquivo também desliga o filtro; aí quem posiciona é a restauração normal.
    const antes = rolagemAntesDoFiltro.current;
    rolagemAntesDoFiltro.current = null;
    if (antes?.caminho !== caminho) return;
    const marca = ativo && el.querySelector(`mark[data-grifo="${ativo.id}"]`);
    if (marca) {
      marca.scrollIntoView({ block: "center", behavior: "instant" });
      setAtivo((a) => (a ? { ...a, retangulo: null } : a));
    } else el.scrollTo({ top: antes.topo, behavior: "instant" });
    // Só reage à troca do filtro; o grifo ativo e o caminho são lidos na hora.
  }, [soGrifos]);

  const tags = useMemo(() => (pronto ? juntarTags(pronto.doc.tagsDoFrontmatter, pronto.anotacoes.tags) : []), [pronto]);
  const palavras = useMemo(() => pronto?.doc.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length ?? 0, [pronto]);
  const minutosRestantes = Math.max(1, Math.ceil(((1 - rolagem.progresso) * palavras) / PALAVRAS_POR_MINUTO));
  const grifoAtivo = grifos.find((g) => g.id === ativo?.id);
  // Tags que a ferramenta Tag sugere: as do documento e as dos grifos.
  const sugestoesDeTag = useMemo(() => [...new Set([...tags.map((t) => t.nome), ...grifos.flatMap((g) => g.tags)])], [tags, grifos]);
  const tema = preferencias.tema;
  const cursor = useMemo(
    () => cursorDaFerramenta(ferramentaAtiva, corDoTema(corDaFerramenta)),
    // O tema muda a cor da ponta da caneta.
    [ferramentaAtiva, corDaFerramenta, tema],
  );
  const grifoDaNota = notaSolta && grifos.find((g) => g.id === notaSolta.id);
  const mostrarBarra = ferramentaAtiva === "selecao" || selecaoLivre;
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
              <Ferramentas
                ferramenta={ferramentaAtiva}
                aoEscolher={escolherFerramenta}
                cores={coresDasFerramentas}
                aoMudarCor={mudarCorDaFerramenta}
                carimbo={carimbo}
                escolhendoCarimbo={escolhendoCarimbo}
                aoEscolherCarimbo={setEscolhendoCarimbo}
                aoMudarCarimbo={setCarimbo}
                sugestoesDeTag={sugestoesDeTag}
                soGrifos={soGrifos}
                aoAlternarSoGrifos={alternarSoGrifos}
                regua={regua}
                aoAlternarRegua={() => setRegua((v) => !v)}
                podeDesfazer={podeDesfazer}
                podeRefazer={podeRefazer}
                aoDesfazer={() => desfazer() && setAtivo(null)}
                aoRefazer={refazer}
                soLeitura={soLeituraDoc}
              />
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

          <div
            className={`papel papel--${ferramentaAtiva}`}
            ref={papel}
            onScroll={aoRolar}
            tabIndex={-1}
            style={cursor ? ({ "--cursor-ferramenta": cursor, "--hl-caneta": `var(--hl-${corDaFerramenta})` } as React.CSSProperties) : undefined}
          >
            {regua && <Regua papel={papel} />}
            {grifoDaNota && notaSolta && (
              <div className={`nota-solta${notaSolta.acima ? " nota-solta--acima" : ""}`} style={{ top: notaSolta.topo, left: notaSolta.esquerda }}>
                <NovaNota
                  inicial={grifoDaNota.nota}
                  aoSalvar={(nota) => {
                    if (nota !== grifoDaNota.nota) mudarGrifo(grifoDaNota.id, { nota });
                    setNotaSolta(null);
                  }}
                  aoFechar={() => setNotaSolta(null)}
                />
              </div>
            )}
            <div className="papel__miolo">
              {soGrifos && pronto && grifos.length === 0 && (
                <p className="bloco__vazio resumo-vazio">Nenhum grifo neste arquivo ainda. Aperte G pra voltar ao texto inteiro.</p>
              )}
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
                    else setSelecaoLivre(false);
                  }}
                  aoClicarGrifo={aoClicarGrifo}
                  aoSoltar={aoSoltar}
                  soGrifos={soGrifos}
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

      {!pronto?.soLeitura && selecao && mostrarBarra && (
        <BarraGrifo
          retangulo={selecao.retangulo}
          aoEscolherCor={(cor) => grifar(cor)}
          aoTag={() => grifar("amarelo", "tag")}
          aoNota={() => grifar("amarelo", "nota")}
          aoCitar={() => void citar()}
          citado={citado}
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
          aoCitar={() => void citar()}
          citado={citado}
          aoApagar={() => apagarGrifo(grifoAtivo.id)}
        />
      )}
    </div>
  );
}
