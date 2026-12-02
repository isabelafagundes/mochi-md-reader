import { BookOpen } from "lucide-react";
import type { Abas } from "../nucleo/abas";
import { alterarPreferencias } from "../nucleo/config";
import { mudarTema, preferenciasPadrao, type Tema } from "../nucleo/preferencias";
import { Ajustes } from "./Ajustes";
import { BarraDeAbas } from "./BarraDeAbas";
import { Marca } from "./pecas";
import { alterarConfig, useConfig } from "./useConfig";

/** O último arquivo lido, oferecido na barra quando não há abas abertas. */
export interface ParaContinuar {
  caminho: string;
  titulo: string;
  /** De 0 a 1. */
  progresso: number;
}

interface Props {
  abas: Abas;
  aoAlterarAbas: (mudar: (abas: Abas) => Abas) => void;
  /** Clique no nome de uma aba: abre o arquivo na leitura. */
  aoEscolherAba: (caminho: string) => void;
  /** Na biblioteca nenhuma aba aparece como ativa: o que está na tela é a biblioteca. */
  mostrarAtiva: boolean;
  continuar: ParaContinuar | null;
  /** A biblioteca ainda carregando: sem abas, a barra espera em vez de mostrar as boas-vindas. */
  carregando: boolean;
  aoAbrir: (caminho: string) => void;
  aoAbrirGuia: () => void;
}

const TEMAS: [Tema, string][] = [
  ["claro", "Claro"],
  ["sepia", "Sépia"],
  ["escuro", "Escuro"],
];

/**
 * A linha de cima da janela: a marca, as abas dos arquivos abertos e, na ponta, o tema e os
 * ajustes de leitura. Sem abas, o espaço oferece o último arquivo lido; sem nada lido ainda,
 * as boas-vindas com o guia.
 */
export function BarraSuperior({ abas, aoAlterarAbas, aoEscolherAba, mostrarAtiva, continuar, carregando, aoAbrir, aoAbrirGuia }: Props) {
  const estadoConfig = useConfig();
  const carregada = estadoConfig.tipo === "pronto";
  const soLeitura = carregada && estadoConfig.soLeitura;
  const preferencias = carregada ? estadoConfig.config.preferencias : preferenciasPadrao();

  return (
    <header className="barra-superior">
      <span className="barra-superior__marca" title="Mochi">
        <Marca tamanho={26} />
      </span>

      {abas.caminhos.length > 0 ? (
        <BarraDeAbas abas={abas} aoAlterar={aoAlterarAbas} aoEscolher={aoEscolherAba} mostrarAtiva={mostrarAtiva} />
      ) : continuar ? (
        <button className="aba barra-superior__chip" onClick={() => aoAbrir(continuar.caminho)} title={`Continuar lendo ${continuar.titulo}`}>
          <BookOpen className="barra-superior__fraco" size={14} strokeWidth={1.5} aria-hidden />
          <span className="barra-superior__fraco">Continuar lendo</span>
          <span className="barra-superior__titulo">{continuar.titulo}</span>
          <span className="barra barra-superior__progresso" aria-hidden>
            <span style={{ width: `${Math.round(continuar.progresso * 100)}%` }} />
          </span>
          <span className="tabela__pct">{Math.round(continuar.progresso * 100)}%</span>
        </button>
      ) : carregando ? null : (
        <button className="aba barra-superior__chip" onClick={aoAbrirGuia} title="Abrir o guia de boas-vindas">
          <span className="barra-superior__titulo">Boas-vindas ao Mochi</span>
          <span className="barra-superior__fraco" aria-hidden>
            ·
          </span>
          <span className="barra-superior__fraco">Abrir o guia</span>
        </button>
      )}

      {/* Tema e ajustes ficam parados na ponta; as abas rolam antes deles. */}
      <div className="barra-superior__fim">
        {/* Cada tema é uma folhinha pintada com as próprias cores (o data-tema no botão troca os
            tokens só ali dentro): papel, duas linhas de texto e um risco de marca-texto. */}
        <div className="folhas-de-tema" role="group" aria-label="Tema">
          {TEMAS.map(([valor, nome]) => (
            <button
              key={valor}
              className="folha-de-tema"
              data-tema={valor}
              aria-pressed={preferencias.tema === valor}
              aria-label={nome}
              title={nome}
              disabled={!carregada || soLeitura}
              onClick={() => alterarConfig((c) => alterarPreferencias(c, (p) => mudarTema(p, valor)))}
            >
              <span className="folha-de-tema__linha" />
              <span className="folha-de-tema__linha folha-de-tema__linha--grifo" />
              <span className="folha-de-tema__linha folha-de-tema__linha--curta" />
            </button>
          ))}
        </div>
        <Ajustes preferencias={preferencias} desabilitado={!carregada || soLeitura} soLeitura={soLeitura} />
      </div>
    </header>
  );
}
