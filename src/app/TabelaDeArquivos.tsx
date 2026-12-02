import type { ReactNode } from "react";
import { Check, FileText, Folder, FolderTree, Highlighter } from "lucide-react";
import { descreverOrigem, formatarData, plural, type Leituras, type ResultadoDoFiltro, type ResumoPasta } from "../nucleo/biblioteca";
import { nomeDe } from "../nucleo/caminhos";
import { estaLido, type EntradaLeitura } from "../nucleo/config";
import type { FiltroDeLeitura, Ordem, VistaDaBiblioteca } from "../nucleo/navegacao";
import { Seletor } from "./Seletor";

interface Props {
  linhas: ResultadoDoFiltro[];
  leitura: Leituras;
  /** Texto da coluna de lugar de cada arquivo; sem a função, a coluna não aparece. */
  local?: { rotulo: string; de: (r: ResultadoDoFiltro) => string };
  /** Mostra de onde veio a tag (documento ou grifos) ao lado do título. */
  comOrigem: boolean;
  /** Na ordem por modificação, a coluna de data mostra a modificação em vez da última leitura. */
  ordem: Ordem;
  vazio: ReactNode;
  aoAbrir: (caminho: string) => void;
  /** Subpastas do nível, listadas antes dos arquivos como num gerenciador de arquivos. */
  pastas?: ResumoPasta[];
  aoEntrar?: (pasta: string) => void;
}

/** Tabela de arquivos: cada linha é um botão que abre o arquivo. */
export function TabelaDeArquivos({ linhas, leitura, local, comOrigem, ordem, vazio, aoAbrir, pastas = [], aoEntrar }: Props) {
  const porModificacao = ordem === "modificacao";
  const subpastas = [...pastas].sort((a, b) => nomeDe(a.pasta).localeCompare(nomeDe(b.pasta), "pt-BR", { numeric: true }));
  return (
    <div className={`tabela${local ? "" : " tabela--sem-local"}`}>
      <div className="tabela__cabecalho">
        <span>{subpastas.length ? "Nome" : "Arquivo"}</span>
        {local && <span className="tabela__col-local">{local.rotulo}</span>}
        <span className="tabela__numero">Grifos</span>
        <span className="tabela__col-data">{porModificacao ? "Modificado" : "Última leitura"}</span>
        <span>Progresso</span>
      </div>
      {subpastas.map((p) => (
        <button key={p.pasta} className="tabela__linha tabela__linha--pasta" onClick={() => aoEntrar?.(p.pasta)} title={p.pasta}>
          <span className="tabela__arquivo">
            <Folder size={16} strokeWidth={1.5} className="tabela__icone" aria-hidden />
            <span className="tabela__titulo">{nomeDe(p.pasta)}</span>
            <span className="tabela__origem">{plural(p.totalArquivos, "arquivo")}</span>
          </span>
          {local && <span className="tabela__col-local" />}
          <span className="tabela__fraco tabela__numero">{p.totalGrifos}</span>
          <span className="tabela__fraco tabela__col-data">—</span>
          <span />
        </button>
      ))}
      {linhas.length === 0 && subpastas.length === 0 && <div className="bloco__vazio tabela__vazio">{vazio}</div>}
      {linhas.map((r) => {
        const lida = leitura[r.arquivo.caminho];
        const ondeEsta = local?.de(r) ?? "";
        const data = porModificacao ? formatarData(r.arquivo.modificadoEm) : lida ? formatarData(Date.parse(lida.ultimaLeitura)) : "";
        return (
          <button key={r.arquivo.caminho} className="tabela__linha" onClick={() => aoAbrir(r.arquivo.caminho)} title={r.arquivo.caminho}>
            <span className="tabela__arquivo">
              <FileText size={16} strokeWidth={1.5} className="tabela__icone" aria-hidden />
              <span className="tabela__titulo">{r.arquivo.titulo}</span>
              {comOrigem && <span className="tabela__origem">{descreverOrigem(r)}</span>}
            </span>
            {local && <span className="tabela__fraco tabela__col-local" title={ondeEsta || undefined}>{ondeEsta || "—"}</span>}
            <span className="tabela__fraco tabela__numero">{r.arquivo.totalGrifos}</span>
            <span className="tabela__fraco tabela__col-data">{data || "—"}</span>
            <Progresso entrada={lida} />
          </button>
        );
      })}
    </div>
  );
}

/** Barra fina com a porcentagem; a partir de 95%, "lido". */
function Progresso({ entrada }: { entrada: EntradaLeitura | undefined }) {
  if (estaLido(entrada)) {
    return (
      <span className="tabela__progresso tabela__lido">
        <Check size={14} strokeWidth={1.5} /> lido
      </span>
    );
  }
  const pct = Math.round((entrada?.progresso ?? 0) * 100);
  return (
    <span className="tabela__progresso">
      <span className="barra" aria-hidden>
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="tabela__pct">{pct}%</span>
    </span>
  );
}

const ESTADOS: [FiltroDeLeitura, string][] = [
  ["todos", "Todos"],
  ["nao-lido", "Não lidos"],
  ["em-andamento", "Em andamento"],
  ["lido", "Lidos"],
];

const ORDENS: [Ordem, string][] = [
  ["nome", "Nome"],
  ["modificacao", "Modificação"],
  ["leitura", "Última leitura"],
];

interface PropsFiltros {
  vista: VistaDaBiblioteca;
  mudar: (m: Partial<VistaDaBiblioteca>) => void;
  /** Na raiz a tabela já olha a biblioteca toda, então não tem "Incluir subpastas". */
  comSubpastas: boolean;
}

export function BarraDeFiltros({ vista, mudar, comSubpastas }: PropsFiltros) {
  return (
    <div className="filtros" role="toolbar" aria-label="Filtros dos arquivos">
      {comSubpastas && (
        <button className="alternar" aria-pressed={vista.incluirSubpastas} onClick={() => mudar({ incluirSubpastas: !vista.incluirSubpastas })}>
          <FolderTree size={16} strokeWidth={1.5} /> Incluir subpastas
        </button>
      )}
      <button className="alternar" aria-pressed={vista.comGrifos} onClick={() => mudar({ comGrifos: !vista.comGrifos })}>
        <Highlighter size={16} strokeWidth={1.5} /> Com grifos
      </button>
      <div className="segmentos filtros__estado" role="group" aria-label="Estado de leitura">
        {ESTADOS.map(([valor, rotulo]) => (
          <button key={valor} className="segmentos__opcao" aria-pressed={vista.leitura === valor} onClick={() => mudar({ leitura: valor })}>
            {rotulo}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SeletorDeOrdem({ ordem, aoMudar }: { ordem: Ordem; aoMudar: (o: Ordem) => void }) {
  return (
    <div className="ordem">
      <span aria-hidden>Ordenar por</span>
      <Seletor valor={ordem} opcoes={ORDENS} aoMudar={aoMudar} rotulo="Ordenar por" />
    </div>
  );
}
