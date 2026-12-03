import { useEffect, useState, type RefObject } from "react";
import { BLOCOS_DE_TEXTO } from "../nucleo/ferramentas";

/**
 * Régua de leitura: um véu na cor do papel por cima de tudo, menos do bloco (parágrafo, item,
 * título) sob o mouse. Segue o mouse e a rolagem; com o mouse fora do texto, fica onde estava.
 */
export function Regua({ papel }: { papel: RefObject<HTMLDivElement | null> }) {
  const [faixa, setFaixa] = useState<{ topo: number; base: number; total: number } | null>(null);

  useEffect(() => {
    const el = papel.current;
    if (!el) return;
    const caixa = el.getBoundingClientRect();
    // Começa no primeiro bloco perto do topo da tela.
    let ponto = { x: caixa.left + caixa.width / 2, y: caixa.top + 96 };
    let quadro = 0;

    const medir = () => {
      quadro = 0;
      const bloco = document.elementFromPoint(ponto.x, ponto.y)?.closest(BLOCOS_DE_TEXTO);
      if (!bloco || !el.contains(bloco) || !bloco.closest(".leitura")) return;
      const r = bloco.getBoundingClientRect();
      const p = el.getBoundingClientRect();
      const topo = r.top - p.top + el.scrollTop - 8;
      setFaixa({ topo, base: topo + r.height + 16, total: el.scrollHeight });
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    const aoMover = (e: MouseEvent) => {
      ponto = { x: e.clientX, y: e.clientY };
      agendar();
    };

    el.addEventListener("mousemove", aoMover);
    el.addEventListener("scroll", agendar, { passive: true });
    agendar();
    return () => {
      el.removeEventListener("mousemove", aoMover);
      el.removeEventListener("scroll", agendar);
      cancelAnimationFrame(quadro);
    };
  }, [papel]);

  if (!faixa) return null;
  return (
    <>
      <div className="regua" style={{ top: 0, height: Math.max(0, faixa.topo) }} aria-hidden />
      <div className="regua" style={{ top: faixa.base, height: Math.max(0, faixa.total - faixa.base) }} aria-hidden />
    </>
  );
}
