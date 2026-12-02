import { useEffect, useSyncExternalStore } from "react";
import { plataforma } from "../plataforma";
import { criarLojaDeConfig } from "./lojaDeConfig";
import { aplicarTema } from "./tema";

/** A única config em memória do app. Quem muda a config passa por aqui. */
export const loja = criarLojaDeConfig(plataforma);

// Fechar ou recarregar a janela não espera o debounce.
if (typeof window !== "undefined") window.addEventListener("pagehide", () => void loja.gravarJa());

// O tema vale pro app inteiro: segue a config assim que ela carrega e a cada mudança.
if (typeof document !== "undefined") {
  loja.ouvir(() => {
    const estado = loja.obter();
    if (estado.tipo === "pronto") aplicarTema(estado.config.preferencias.tema);
  });
}

export const alterarConfig = loja.alterar;
export const gravarConfigJa = loja.gravarJa;

/** Estado atual da config. O primeiro componente que usar dispara a leitura do disco. */
export function useConfig() {
  const estado = useSyncExternalStore(loja.ouvir, loja.obter);
  useEffect(() => {
    void loja.carregar();
  }, []);
  return estado;
}
