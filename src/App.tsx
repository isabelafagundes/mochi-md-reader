import { useCallback, useEffect, useMemo, useState } from "react";
import { plataforma, type Plataforma } from "./plataforma";
import { Biblioteca } from "./app/Biblioteca";
import { Leitura } from "./app/Leitura";
import { useBiblioteca } from "./app/useBiblioteca";
import { alterarConfig, gravarConfigJa, loja } from "./app/useConfig";
import { prepararGuia } from "./boas-vindas/guia";
import { deveMostrarBoasVindas } from "./nucleo/boasVindas";
import { marcarBoasVindasVista } from "./nucleo/config";
import {
  continuarLendo,
  nomeDaRaiz,
  vistaInicial,
  type VistaDaBiblioteca,
} from "./nucleo/navegacao";
import { pastaDaBiblioteca } from "./nucleo/biblioteca";
import { ehMarkdown, nomeDe } from "./nucleo/caminhos";
import { abaVizinha, abrirAba, ativarAba, fecharAba, semAbas, type Abas } from "./nucleo/abas";
import { BarraSuperior, type ParaContinuar } from "./app/BarraSuperior";

type Tela = "biblioteca" | "leitura";

export default function App() {
  const [p, setP] = useState<Plataforma | null>(null);
  const [tela, setTela] = useState<Tela | null>(null);
  // Os arquivos abertos. Continuam abertos quando se volta pra biblioteca.
  const [abas, setAbas] = useState<Abas>(semAbas);
  // Pasta e filtros da biblioteca: ficam aqui pra voltar da leitura pro mesmo lugar.
  const [vista, setVista] = useState<VistaDaBiblioteca>(vistaInicial);
  const biblioteca = useBiblioteca();
  const { recarregar } = biblioteca;

  useEffect(() => {
    void plataforma().then(async (pl) => {
      setP(pl);
      const inicial = await pl.arquivoInicial();
      const guia = await abrirBoasVindas(pl, inicial !== null);
      const primeiro = inicial ?? guia;
      if (primeiro) setAbas(abrirAba(semAbas, primeiro));
      setTela(primeiro ? "leitura" : "biblioteca");
    });
  }, []);

  const abrir = useCallback((caminho: string) => {
    setAbas((a) => abrirAba(a, caminho));
    setTela("leitura");
  }, []);

  const escolher = useCallback(async () => {
    if (!p) return;
    const escolhido = await p.escolherArquivo();
    if (escolhido) abrir(escolhido);
  }, [p, abrir]);

  const abrirGuia = useCallback(async () => {
    if (!p) return;
    try {
      abrir(await prepararGuia(p));
    } catch (e) {
      console.error("Não consegui abrir o guia", e);
    }
  }, [p, abrir]);

  const voltar = useCallback(() => {
    setTela("biblioteca");
    // Os grifos podem ter mudado durante a leitura.
    void recarregar();
  }, [recarregar]);

  // A pasta do arquivo, se ela estiver na biblioteca: a lateral e o cabeçalho da leitura levam até ela.
  const pastas =
    biblioteca.estado.tipo === "pronto" ? biblioteca.estado.config.pastas : [];
  const apelidos =
    biblioteca.estado.tipo === "pronto"
      ? biblioteca.estado.config.apelidosDasPastas
      : {};
  // Sem abas abertas, a barra de cima oferece o último arquivo lido da biblioteca.
  const continuar = useMemo<ParaContinuar | null>(() => {
    if (biblioteca.estado.tipo !== "pronto") return null;
    const leitura = biblioteca.estado.config.leitura;
    // O mais recente que ainda não terminou; se tudo já foi lido, o mais recente mesmo.
    const recentes = continuarLendo(biblioteca.estado.arquivos, leitura);
    const ultimo = recentes.find((a) => (leitura[a.caminho]?.progresso ?? 0) < 0.99) ?? recentes[0];
    return ultimo ? { caminho: ultimo.caminho, titulo: ultimo.titulo, progresso: leitura[ultimo.caminho]?.progresso ?? 0 } : null;
  }, [biblioteca.estado]);

  const irParaPasta = useCallback(
    (pasta: string) => {
      setVista((v) => ({ ...v, lugar: pasta, incluirSubpastas: false }));
      voltar();
    },
    [voltar],
  );

  const ativar = useCallback(
    (caminho: string) => setAbas((a) => ativarAba(a, caminho)),
    [],
  );
  const fechar = useCallback(
    (caminho: string) => setAbas((a) => fecharAba(a, caminho)),
    [],
  );

  // Fechou a última aba: volta pra biblioteca.
  useEffect(() => {
    if (tela === "leitura" && abas.ativa === null) voltar();
  }, [tela, abas.ativa, voltar]);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const tecla = e.key.toLowerCase();
      if (tecla === "o") {
        e.preventDefault();
        void escolher();
        return;
      }
      if (tela !== "leitura" || !abas.ativa) return;
      // Ctrl+W fecha a aba e Ctrl+Shift+W, todas. Ctrl+Tab e Ctrl+PageDown vão pra da direita,
      // com Shift ou PageUp pra da esquerda.
      if (tecla === "w") {
        e.preventDefault();
        if (e.shiftKey) setAbas(semAbas);
        else fechar(abas.ativa);
      } else if (e.key === "Tab" || e.key === "PageDown" || e.key === "PageUp") {
        e.preventDefault();
        const passo = e.key === "PageUp" || (e.key === "Tab" && e.shiftKey) ? -1 : 1;
        const vizinha = abaVizinha(abas, passo);
        if (vizinha) ativar(vizinha);
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [escolher, tela, abas, fechar, ativar]);

  // Arrastar um .md do gerenciador de arquivos pra janela abre o arquivo.
  const [arrastando, setArrastando] = useState(false);
  useEffect(() => {
    if (!p) return;
    let parar: (() => void) | undefined;
    let cancelado = false;
    void p
      .aoArrastar((e) => {
        if (e.tipo === "saiu") return setArrastando(false);
        const markdown = e.caminhos.find(ehMarkdown);
        if (e.tipo === "entrou") return setArrastando(markdown !== undefined);
        setArrastando(false);
        if (markdown) abrir(markdown);
      })
      .then((f) => (cancelado ? f() : (parar = f)));
    return () => {
      cancelado = true;
      parar?.();
    };
  }, [p, abrir]);

  if (!p || !tela) return null;

  const aviso = arrastando && (
    <div className="soltar" aria-hidden>
      <div className="soltar__caixa">Solte para abrir</div>
    </div>
  );

  const lendo = tela === "leitura" && abas.ativa !== null;

  // A janela é uma moldura: em cima a barra (marca, abas, tema e ajustes); embaixo a tela,
  // com a lateral e o conteúdo em cartões.
  return (
    <div className="janela">
      {aviso}
      <BarraSuperior
        abas={abas}
        aoAlterarAbas={setAbas}
        aoEscolherAba={abrir}
        mostrarAtiva={lendo}
        continuar={continuar}
        carregando={biblioteca.estado.tipo !== "pronto"}
        aoAbrir={abrir}
        aoAbrirGuia={() => void abrirGuia()}
      />
      {lendo && abas.ativa ? (
        <Leitura
          caminho={abas.ativa}
          plataforma={p}
          aoAbrir={abrir}
          aoVoltar={voltar}
          rotuloVoltar={
            vista.lugar
              ? pastas.includes(vista.lugar)
                ? nomeDaRaiz(vista.lugar, apelidos)
                : nomeDe(vista.lugar)
              : "Biblioteca"
          }
          aoIrParaPasta={pastaDaBiblioteca(abas.ativa, pastas) !== null ? irParaPasta : undefined}
        />
      ) : (
        <Biblioteca
          estado={biblioteca.estado}
          vista={vista}
          aoMudarVista={setVista}
          aoAbrir={abrir}
          aoAbrirGuia={() => void abrirGuia()}
          aoAbrirArquivo={() => void escolher()}
          aoAdicionarPasta={biblioteca.adicionarPasta}
          aoRemoverPasta={(pasta) => void biblioteca.removerPasta(pasta)}
          aoMudarCorDaPasta={(pasta, cor) =>
            void biblioteca.mudarCorDaPasta(pasta, cor)
          }
          aoMudarApelidoDaPasta={(pasta, apelido) =>
            void biblioteca.mudarApelidoDaPasta(pasta, apelido)
          }
          aoMostrarNoSistema={(pasta) => void p.abrirCaminho(pasta)}
        />
      )}
    </div>
  );
}

/**
 * Na primeira abertura (sem pastas e sem ter visto o guia), copia o guia pra pasta de config,
 * marca como visto e devolve o caminho dele. Fora disso, ou se não der pra escrever,
 * devolve null e o app abre na biblioteca.
 */
async function abrirBoasVindas(
  p: Plataforma,
  temArquivoInicial: boolean,
): Promise<string | null> {
  await loja.carregar();
  const estado = loja.obter();
  if (
    estado.tipo !== "pronto" ||
    estado.soLeitura ||
    !deveMostrarBoasVindas(estado.config, temArquivoInicial)
  )
    return null;
  try {
    const caminho = await prepararGuia(p);
    if (alterarConfig(marcarBoasVindasVista)) await gravarConfigJa();
    return caminho;
  } catch (e) {
    console.error("Não consegui preparar o guia de boas-vindas", e);
    return null;
  }
}
