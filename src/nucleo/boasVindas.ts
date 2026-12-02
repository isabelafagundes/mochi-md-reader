/**
 * Guia de boas-vindas: decide quando ele abre sozinho e monta as anotações de exemplo.
 * O guia é copiado pra `~/.config/mochi/boas-vindas/`, fora de qualquer pasta da biblioteca.
 */
import { VERSAO, type Anotacoes } from "./anotacoes";
import type { Config, EntradaLeitura } from "./config";
import type { Cor } from "./cores";
import { normalizarTag } from "./tags";

export interface GrifoDeExemplo {
  cor: Cor;
  /** Trecho do texto visível, como aparece na tela (sem a marcação do Markdown). */
  exato: string;
  nota?: string;
  tags?: string[];
}

/** `/home/i/.config/mochi` → `/home/i/.config/mochi/boas-vindas/boas-vindas.md` */
export function caminhoDoGuia(pastaDeConfig: string): string {
  return `${pastaDeConfig.replace(/\/+$/, "")}/boas-vindas/boas-vindas.md`;
}

/**
 * Quanto do guia já foi lido (0 a 1), pela config de leitura; null se ele nunca foi aberto.
 * A biblioteca não sabe a pasta de config, então reconhece o guia pelo fim do caminho
 * (`…/mochi/boas-vindas/boas-vindas.md`), que é onde `caminhoDoGuia` sempre o põe.
 */
export function progressoDoGuia(leitura: Record<string, EntradaLeitura>): number | null {
  const caminho = Object.keys(leitura).find((c) => c.endsWith("/mochi/boas-vindas/boas-vindas.md"));
  return caminho ? leitura[caminho].progresso : null;
}

/**
 * O guia abre sozinho só na primeira abertura de verdade: sem arquivo pedido na linha de
 * comando, sem pastas na biblioteca e sem ter sido mostrado antes.
 */
export function deveMostrarBoasVindas(config: Config, temArquivoInicial: boolean): boolean {
  return !temArquivoInicial && config.pastas.length === 0 && !config.boasVindasVista;
}

/**
 * Anotações de exemplo pro guia. A âncora só guarda o trecho: sem contexto, ela resolve pela
 * primeira ocorrência perto de `inicio`, que aqui é a posição aproximada no Markdown.
 */
export function anotacoesDeExemplo(texto: string, tags: string[], grifos: GrifoDeExemplo[], agora: Date): Anotacoes {
  return {
    version: VERSAO,
    tags: tags.map(normalizarTag).filter(Boolean),
    grifos: grifos.map((g, i) => ({
      id: `boas-vindas-${i + 1}`,
      cor: g.cor,
      ancora: { exato: g.exato, prefixo: "", sufixo: "", inicio: Math.max(0, texto.indexOf(g.exato)) },
      tags: (g.tags ?? []).map(normalizarTag).filter(Boolean),
      nota: g.nota ?? "",
      criadoEm: agora.toISOString(),
    })),
  };
}
