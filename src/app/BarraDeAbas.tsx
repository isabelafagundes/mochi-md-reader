import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { ativarAba, fecharAba, fecharADireita, fecharAEsquerda, fecharOutras, rotulosDasAbas, semAbas, type Abas } from "../nucleo/abas";
import { nativo } from "../nucleo/caminhos";
import { copiarTexto } from "./copiar";
import { MenuDaAba, type MenuDaAbaAberto } from "./MenuDaAba";

interface Props {
  abas: Abas;
  aoAlterar: (mudar: (abas: Abas) => Abas) => void;
  /** Clique no nome da aba. Sem isto, o clique só ativa a aba. */
  aoEscolher?: (caminho: string) => void;
  /** Falso na biblioteca: nenhuma aba aparece como a da tela. */
  mostrarAtiva?: boolean;
}

/**
 * Os arquivos abertos, um por aba. Clique do meio fecha, como no navegador e no IntelliJ; o
 * clique direito abre o menu de fechar várias. Com muitas abas a barra rola de lado, também
 * com a roda do mouse, e a ponta cortada some num degradê.
 */
export function BarraDeAbas({ abas, aoAlterar, aoEscolher, mostrarAtiva = true }: Props) {
  const rotulos = useMemo(() => rotulosDasAbas(abas.caminhos), [abas.caminhos]);
  const barra = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<MenuDaAbaAberto | null>(null);
  const fecharMenu = useCallback(() => setMenu(null), []);
  const [cortada, setCortada] = useState({ esquerda: false, direita: false });

  const medir = useCallback(() => {
    const el = barra.current;
    if (!el) return;
    const esquerda = el.scrollLeft > 1;
    const direita = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setCortada((c) => (c.esquerda === esquerda && c.direita === direita ? c : { esquerda, direita }));
  }, []);

  useLayoutEffect(() => {
    const el = barra.current;
    if (!el) return;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [medir]);

  // A ativa sempre fica à vista.
  useEffect(() => {
    barra.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    medir();
  }, [abas.ativa, abas.caminhos, medir]);

  // A roda do mouse rola a barra de lado. O ouvinte é nativo pra poder impedir a rolagem da página.
  useEffect(() => {
    const el = barra.current;
    if (!el) return;
    const aoRodar = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", aoRodar, { passive: false });
    return () => el.removeEventListener("wheel", aoRodar);
  }, []);

  const classe = `abas${cortada.esquerda ? " abas--cortada-esquerda" : ""}${cortada.direita ? " abas--cortada-direita" : ""}`;
  const indiceDoMenu = menu ? abas.caminhos.indexOf(menu.caminho) : -1;

  return (
    <>
      <div className={classe} role="tablist" aria-label="Arquivos abertos" ref={barra} onScroll={medir}>
        {abas.caminhos.map((caminho) => {
          const ativa = mostrarAtiva && caminho === abas.ativa;
          const rotulo = rotulos.get(caminho) ?? caminho;
          return (
            <div
              key={caminho}
              className={`aba${ativa ? " aba--ativa" : ""}${menu?.caminho === caminho ? " aba--com-menu" : ""}`}
              onMouseDown={(e) => {
                // Sem isto o clique do meio liga a rolagem automática do Linux.
                if (e.button === 1) e.preventDefault();
              }}
              onAuxClick={(e) => {
                if (e.button === 1) aoAlterar((a) => fecharAba(a, caminho));
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setMenu({ caminho, x: e.clientX, y: e.clientY });
              }}
            >
              <button
                role="tab"
                aria-selected={ativa}
                className="aba__nome"
                title={caminho}
                onClick={() => (aoEscolher ? aoEscolher(caminho) : aoAlterar((a) => ativarAba(a, caminho)))}
              >
                {rotulo}
              </button>
              <button
                className="aba__fechar"
                aria-label={`Fechar ${rotulo}`}
                title="Fechar · Ctrl+W"
                onClick={() => aoAlterar((a) => fecharAba(a, caminho))}
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </div>

      {menu && indiceDoMenu >= 0 && (
        <MenuDaAba
          {...menu}
          rotulo={rotulos.get(menu.caminho) ?? menu.caminho}
          temOutras={abas.caminhos.length > 1}
          temAEsquerda={indiceDoMenu > 0}
          temADireita={indiceDoMenu < abas.caminhos.length - 1}
          aoFechar={fecharMenu}
          aoFecharAba={() => aoAlterar((a) => fecharAba(a, menu.caminho))}
          aoFecharOutras={() => aoAlterar((a) => fecharOutras(a, menu.caminho))}
          aoFecharAEsquerda={() => aoAlterar((a) => fecharAEsquerda(a, menu.caminho))}
          aoFecharADireita={() => aoAlterar((a) => fecharADireita(a, menu.caminho))}
          aoFecharTodas={() => aoAlterar(() => semAbas)}
          aoCopiarCaminho={() => void copiarTexto(nativo(menu.caminho))}
        />
      )}
    </>
  );
}
