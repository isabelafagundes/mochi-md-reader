import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

/**
 * O que os menus de clique direito têm em comum: abrem onde o clique caiu sem sair da janela,
 * fecham com clique fora, ao redimensionar ou ao perder o foco, e andam pelos itens com as setas.
 * `conteudo` muda quando o menu troca de tamanho (outro modo), pra reposicionar.
 */
export function useMenuFlutuante(x: number, y: number, aoFechar: () => void, conteudo?: unknown) {
  const caixa = useRef<HTMLDivElement>(null);
  const [posicao, setPosicao] = useState({ left: x, top: y });

  // Perto da borda, o menu abre pro outro lado do cursor.
  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const margem = 8;
    setPosicao({
      left: x + width + margem > innerWidth ? Math.max(margem, x - width) : x,
      top: y + height + margem > innerHeight ? Math.max(margem, innerHeight - height - margem) : y,
    });
  }, [x, y, conteudo]);

  useEffect(() => {
    const fechar = (e: Event) => {
      if (!caixa.current?.contains(e.target as Node)) aoFechar();
    };
    document.addEventListener("pointerdown", fechar);
    window.addEventListener("resize", aoFechar);
    window.addEventListener("blur", aoFechar);
    return () => {
      document.removeEventListener("pointerdown", fechar);
      window.removeEventListener("resize", aoFechar);
      window.removeEventListener("blur", aoFechar);
    };
  }, [aoFechar]);

  /** Setas, Home e End andam pelos itens habilitados. Devolve se a tecla foi usada. */
  const navegar = (e: KeyboardEvent): boolean => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return false;
    e.preventDefault();
    const itens = [...(caixa.current?.querySelectorAll<HTMLElement>("[role^=menuitem]:not(:disabled)") ?? [])];
    const i = itens.indexOf(document.activeElement as HTMLElement);
    const proximo =
      e.key === "Home" ? 0 : e.key === "End" ? itens.length - 1 : e.key === "ArrowDown" ? (i + 1) % itens.length : (i - 1 + itens.length) % itens.length;
    itens[proximo]?.focus();
    return true;
  };

  /** Põe o foco no primeiro item habilitado, pra dar pra usar só com o teclado. */
  const focarPrimeiro = () => caixa.current?.querySelector<HTMLElement>("[role^=menuitem]:not(:disabled)")?.focus();

  return { caixa, posicao, navegar, focarPrimeiro };
}
