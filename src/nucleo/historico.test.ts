import { describe, expect, it } from "vitest";
import { desfazer, historicoVazio, LIMITE_DO_HISTORICO, refazer, registrarMudanca } from "./historico";

describe("histórico", () => {
  it("desfaz e refaz na ordem", () => {
    let h = historicoVazio<number>();
    h = registrarMudanca(h, 0); // 0 → 1
    h = registrarMudanca(h, 1); // 1 → 2
    const d1 = desfazer(h, 2)!;
    expect(d1.estado).toBe(1);
    const d2 = desfazer(d1.historico, 1)!;
    expect(d2.estado).toBe(0);
    expect(desfazer(d2.historico, 0)).toBeNull();
    const r1 = refazer(d2.historico, 0)!;
    expect(r1.estado).toBe(1);
    const r2 = refazer(r1.historico, 1)!;
    expect(r2.estado).toBe(2);
    expect(refazer(r2.historico, 2)).toBeNull();
  });

  it("uma mudança nova apaga o que dava pra refazer", () => {
    let h = registrarMudanca(historicoVazio<string>(), "a");
    h = desfazer(h, "b")!.historico;
    expect(h.futuro).toEqual(["b"]);
    h = registrarMudanca(h, "a");
    expect(h.futuro).toEqual([]);
    expect(refazer(h, "c")).toBeNull();
  });

  it("guarda no máximo o limite de passos", () => {
    let h = historicoVazio<number>();
    for (let i = 0; i < LIMITE_DO_HISTORICO + 5; i++) h = registrarMudanca(h, i);
    expect(h.passado.length).toBe(LIMITE_DO_HISTORICO);
    expect(h.passado[0]).toBe(5);
  });
});
