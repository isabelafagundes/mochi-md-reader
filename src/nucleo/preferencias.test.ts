import { describe, expect, it } from "vitest";
import {
  aumentarTamanho,
  diminuirTamanho,
  lerPreferencias,
  mudarEntrelinhas,
  mudarFonte,
  mudarLargura,
  mudarPreferencias,
  mudarTamanho,
  mudarTema,
  preferenciasPadrao,
  tamanhoPadrao,
  variaveisDeLeitura,
} from "./preferencias";

describe("lerPreferencias", () => {
  it("sem nada, ou com algo que não é objeto, volta o padrão", () => {
    expect(lerPreferencias(undefined)).toEqual(preferenciasPadrao());
    expect(lerPreferencias([1, 2])).toEqual(preferenciasPadrao());
    expect(lerPreferencias("escuro")).toEqual(preferenciasPadrao());
  });

  it("guarda os valores válidos", () => {
    const p = { tamanho: 20, largura: 700, entrelinhas: "arejada", fonte: "mono", tema: "escuro" };
    expect(lerPreferencias(p)).toEqual(p);
  });

  it("cada campo inválido cai no padrão sem derrubar os outros", () => {
    const p = lerPreferencias({ tamanho: "grande", largura: 640, entrelinhas: "dupla", fonte: "comic", tema: "sepia" });
    expect(p).toEqual({ ...preferenciasPadrao(), largura: 640, tema: "sepia" });
  });

  it("põe os números dentro dos limites e no passo", () => {
    expect(lerPreferencias({ tamanho: 9, largura: 2000 })).toMatchObject({ tamanho: 14, largura: 1200 });
    expect(lerPreferencias({ tamanho: 99, largura: 100 })).toMatchObject({ tamanho: 24, largura: 480 });
    expect(lerPreferencias({ tamanho: 17.3, largura: 611 })).toMatchObject({ tamanho: 17.5, largura: 620 });
    expect(lerPreferencias({ tamanho: Number.NaN })).toMatchObject({ tamanho: 17.5 });
  });
});

describe("mudar preferências", () => {
  const padrao = preferenciasPadrao();

  it("muda cada ajuste", () => {
    expect(mudarTamanho(padrao, 19).tamanho).toBe(19);
    expect(mudarLargura(padrao, 720).largura).toBe(720);
    expect(mudarEntrelinhas(padrao, "justa").entrelinhas).toBe("justa");
    expect(mudarFonte(padrao, "atkinson").fonte).toBe("atkinson");
    expect(mudarTema(padrao, "escuro").tema).toBe("escuro");
  });

  it("respeita os limites", () => {
    expect(mudarTamanho(padrao, 30).tamanho).toBe(24);
    expect(mudarTamanho(padrao, 18.2).tamanho).toBe(18);
    expect(mudarLargura(padrao, 300).largura).toBe(480);
    expect(mudarLargura(padrao, 609).largura).toBe(600);
  });

  it("devolve o mesmo objeto quando nada muda e não mexe no original", () => {
    expect(mudarTema(padrao, "claro")).toBe(padrao);
    expect(mudarLargura(padrao, 605)).toBe(padrao);
    expect(mudarPreferencias(padrao, {})).toBe(padrao);
    const escuro = mudarTema(padrao, "escuro");
    expect(padrao.tema).toBe("claro");
    expect(escuro).not.toBe(padrao);
  });

  it("atalhos aumentam, diminuem e voltam ao padrão, parando nos limites", () => {
    expect(aumentarTamanho(padrao).tamanho).toBe(18.5);
    expect(diminuirTamanho(padrao).tamanho).toBe(16.5);
    expect(tamanhoPadrao(mudarTamanho(padrao, 22)).tamanho).toBe(17.5);
    const maximo = mudarTamanho(padrao, 24);
    expect(aumentarTamanho(maximo)).toBe(maximo);
    const minimo = mudarTamanho(padrao, 14);
    expect(diminuirTamanho(minimo)).toBe(minimo);
  });
});

describe("variaveisDeLeitura", () => {
  it("traduz as preferências pras variáveis do CSS", () => {
    expect(variaveisDeLeitura(preferenciasPadrao())).toEqual({
      "--leitura-tamanho": "17.5px",
      "--leitura-largura": "600px",
      "--leitura-entrelinhas": "1.72",
      "--leitura-fonte": "var(--fonte-literata)",
    });
  });

  it("encolhe a JetBrains Mono pra não ficar enorme", () => {
    const v = variaveisDeLeitura({ ...preferenciasPadrao(), tamanho: 20, fonte: "mono", entrelinhas: "justa" });
    expect(v["--leitura-tamanho"]).toBe("18px");
    expect(v["--leitura-entrelinhas"]).toBe("1.5");
  });
});
