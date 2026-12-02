import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { plataforma } from "../plataforma";
import { renderizarMarkdown, type DocumentoRenderizado } from "../nucleo/markdown";
import {
  anotacoesVazias,
  caminhoDasAnotacoes,
  estaVazia,
  lerAnotacoes,
  serializarAnotacoes,
  VersaoMaisNova,
  type Anotacoes,
} from "../nucleo/anotacoes";

export type EstadoDocumento =
  | { tipo: "carregando" }
  | { tipo: "erro"; mensagem: string }
  | {
      tipo: "pronto";
      /** De que arquivo é este documento. Logo depois de trocar de arquivo, ainda é o anterior. */
      caminho: string;
      doc: DocumentoRenderizado;
      anotacoes: Anotacoes;
      /** Quando o `.mochi` é de uma versão mais nova, o app mostra os grifos mas não grava nada. */
      soLeitura: boolean;
      /** Muda a cada recarga vinda do disco, pra tela saber que o texto mudou por fora. */
      versao: number;
    };

/**
 * Carrega o `.md` e o `.mochi` dele, recarrega quando o arquivo muda no disco e grava as
 * anotações a cada mudança. Abrir um arquivo nunca cria a pasta `.mochi`: ela só aparece
 * quando existe alguma anotação pra guardar.
 */
export function useDocumento(caminho: string) {
  const [estado, setEstado] = useState<EstadoDocumento>({ tipo: "carregando" });
  const versao = useRef(0);

  const carregar = useCallback(
    async (inicial: boolean) => {
      const p = await plataforma();
      try {
        const fonte = await p.lerTexto(caminho);
        const doc = renderizarMarkdown(fonte);
        let anotacoes = anotacoesVazias();
        let soLeitura = false;
        const caminhoNotas = caminhoDasAnotacoes(caminho);
        if (await p.existe(caminhoNotas)) {
          try {
            anotacoes = lerAnotacoes(await p.lerTexto(caminhoNotas));
          } catch (e) {
            soLeitura = true;
            if (!(e instanceof VersaoMaisNova)) console.error("Anotações ilegíveis, abrindo só pra leitura", e);
          }
        }
        versao.current += 1;
        setEstado({ tipo: "pronto", caminho, doc, anotacoes, soLeitura, versao: versao.current });
      } catch (e) {
        if (inicial) setEstado({ tipo: "erro", mensagem: e instanceof Error ? e.message : String(e) });
      }
    },
    [caminho],
  );

  useEffect(() => {
    setEstado({ tipo: "carregando" });
    void carregar(true);
    let parar: (() => void) | undefined;
    let cancelado = false;
    void plataforma()
      .then((p) => p.observar(caminho, () => void carregar(false)))
      .then((f) => (cancelado ? f() : (parar = f)));
    return () => {
      cancelado = true;
      parar?.();
    };
  }, [caminho, carregar]);

  const estadoAtual = useRef(estado);
  estadoAtual.current = estado;

  const alterarAnotacoes = useCallback(
    (mudar: (a: Anotacoes) => Anotacoes) => {
      const atual = estadoAtual.current;
      if (atual.tipo !== "pronto" || atual.soLeitura) return;
      const novas = mudar(atual.anotacoes);
      if (novas === atual.anotacoes) return;
      const proximo = { ...atual, anotacoes: novas };
      estadoAtual.current = proximo;
      setEstado(proximo);
      void gravar(caminho, novas);
    },
    [caminho],
  );

  return useMemo(() => ({ estado, alterarAnotacoes }), [estado, alterarAnotacoes]);
}

// Gravações em fila: duas mudanças rápidas nunca escrevem o mesmo temporário ao mesmo tempo.
let fila: Promise<void> = Promise.resolve();

function gravar(caminhoMd: string, anotacoes: Anotacoes) {
  fila = fila.then(() => gravarAgora(caminhoMd, anotacoes));
  return fila;
}

async function gravarAgora(caminhoMd: string, anotacoes: Anotacoes) {
  const p = await plataforma();
  const destino = caminhoDasAnotacoes(caminhoMd);
  if (estaVazia(anotacoes) && !(await p.existe(destino))) return;
  try {
    await p.escreverTexto(destino, serializarAnotacoes(anotacoes));
  } catch (e) {
    console.error("Não consegui gravar as anotações", e);
  }
}
