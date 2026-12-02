import { useEffect, useId, useRef, useState } from "react";
import { Settings } from "lucide-react";
import { alterarPreferencias } from "../nucleo/config";
import {
  LARGURA,
  mudarEntrelinhas,
  mudarFonte,
  mudarLargura,
  mudarTamanho,
  TAMANHO,
  type Entrelinhas,
  type Fonte,
  type Preferencias,
} from "../nucleo/preferencias";
import { alterarConfig } from "./useConfig";

const NOMES_ENTRELINHAS: [Entrelinhas, string][] = [
  ["justa", "justa"],
  ["media", "média"],
  ["arejada", "arejada"],
];
const NOMES_FONTES: [Fonte, string][] = [
  ["literata", "Literata"],
  ["nunito", "Nunito"],
  ["atkinson", "Atkinson"],
  ["mono", "Mono"],
];

interface Props {
  preferencias: Preferencias;
  /** Config carregando ou de uma versão mais nova: mostra os ajustes, mas não deixa mudar. */
  desabilitado: boolean;
  soLeitura: boolean;
}

function mudar(f: (p: Preferencias) => Preferencias) {
  alterarConfig((c) => alterarPreferencias(c, f));
}

/** A engrenagem da barra de cima e o painel de ajustes de leitura que ela abre. O tema fica fora, na própria barra. */
export function Ajustes({ preferencias: p, desabilitado, soLeitura }: Props) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const id = useId();

  // Fecha com Esc e com clique fora.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      botao.current?.focus();
    };
    const aoApertar = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoApertar);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoApertar);
    };
  }, [aberto]);

  const pctTamanho = ((p.tamanho - TAMANHO.minimo) / (TAMANHO.maximo - TAMANHO.minimo)) * 100;
  const pctLargura = ((p.largura - LARGURA.minimo) / (LARGURA.maximo - LARGURA.minimo)) * 100;

  return (
    <div className="ajustes" ref={raiz}>
      <button
        ref={botao}
        className="botao-icone"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls={id}
        aria-label="Ajustes de leitura"
        title="Ajustes de leitura"
      >
        <Settings size={16} strokeWidth={1.5} />
      </button>

      {aberto && (
        <div className="ajustes__painel" id={id} role="dialog" aria-label="Ajustes de leitura">
          <div className="ajustes__topo">
            <strong>Leitura</strong>
            <span>vale pra todos os arquivos</span>
          </div>
          {soLeitura && <p className="ajustes__aviso">A config é de uma versão mais nova do Mochi. Aqui só dá pra ver</p>}

          <fieldset className="ajustes__campos" disabled={desabilitado}>
            <label className="ajustes__linha">
              <span className="ajustes__rotulo">Tamanho</span>
              <span className="ajustes__a ajustes__a--pequeno" aria-hidden>A</span>
              <input
                type="range"
                className="deslizante"
                min={TAMANHO.minimo}
                max={TAMANHO.maximo}
                step={TAMANHO.passo}
                value={p.tamanho}
                style={{ "--pct": `${pctTamanho}%` } as React.CSSProperties}
                aria-valuetext={`${p.tamanho} px`}
                onChange={(e) => mudar((x) => mudarTamanho(x, Number(e.target.value)))}
              />
              <span className="ajustes__a ajustes__a--grande" aria-hidden>A</span>
            </label>

            <label className="ajustes__linha">
              <span className="ajustes__rotulo">Largura</span>
              <input
                type="range"
                className="deslizante"
                min={LARGURA.minimo}
                max={LARGURA.maximo}
                step={LARGURA.passo}
                value={p.largura}
                style={{ "--pct": `${pctLargura}%` } as React.CSSProperties}
                aria-valuetext={`${p.largura} px`}
                onChange={(e) => mudar((x) => mudarLargura(x, Number(e.target.value)))}
              />
              <span className="ajustes__valor">{p.largura} px</span>
            </label>

            <div className="ajustes__linha">
              <span className="ajustes__rotulo" id={`${id}-entrelinhas`}>Entrelinhas</span>
              <div className="segmentos" role="group" aria-labelledby={`${id}-entrelinhas`}>
                {NOMES_ENTRELINHAS.map(([valor, nome]) => (
                  <button
                    key={valor}
                    className="segmentos__opcao"
                    aria-pressed={p.entrelinhas === valor}
                    onClick={() => mudar((x) => mudarEntrelinhas(x, valor))}
                  >
                    {nome}
                  </button>
                ))}
              </div>
            </div>

            <div className="ajustes__grupo">
              <span className="ajustes__rotulo" id={`${id}-fonte`}>Fonte</span>
              <div className="ajustes__fontes" role="group" aria-labelledby={`${id}-fonte`}>
                {NOMES_FONTES.map(([valor, nome]) => (
                  <button
                    key={valor}
                    className="opcao-cartao"
                    aria-pressed={p.fonte === valor}
                    onClick={() => mudar((x) => mudarFonte(x, valor))}
                  >
                    <span className="opcao-cartao__aa" style={{ fontFamily: `var(--fonte-${valor})` }} aria-hidden>
                      Aa
                    </span>
                    {nome}
                  </button>
                ))}
              </div>
            </div>

          </fieldset>
        </div>
      )}
    </div>
  );
}
