import { ehRaiz, nomeDe, pastaDe } from "./caminhos";

/**
 * Arquivos abertos em abas, como no IntelliJ. `caminhos` é a ordem na barra; `recentes` é a
 * ordem de uso (o mais recente primeiro), que decide qual aba fica ativa quando a atual fecha.
 */
export interface Abas {
  caminhos: string[];
  ativa: string | null;
  recentes: string[];
}

export const semAbas: Abas = { caminhos: [], ativa: null, recentes: [] };

/** Abre o arquivo numa aba nova, logo à direita da ativa. Se ele já estiver aberto, só ativa a aba. */
export function abrirAba(abas: Abas, caminho: string): Abas {
  if (abas.caminhos.includes(caminho)) return ativarAba(abas, caminho);
  const indiceAtiva = abas.ativa ? abas.caminhos.indexOf(abas.ativa) : -1;
  const caminhos = [...abas.caminhos];
  caminhos.splice(indiceAtiva + 1, 0, caminho);
  return { caminhos, ativa: caminho, recentes: [caminho, ...abas.recentes] };
}

export function ativarAba(abas: Abas, caminho: string): Abas {
  if (!abas.caminhos.includes(caminho) || abas.ativa === caminho) return abas;
  return { ...abas, ativa: caminho, recentes: [caminho, ...abas.recentes.filter((c) => c !== caminho)] };
}

/** Fecha a aba. Se era a ativa, ativa a usada antes dela. */
export function fecharAba(abas: Abas, caminho: string): Abas {
  if (!abas.caminhos.includes(caminho)) return abas;
  const recentes = abas.recentes.filter((c) => c !== caminho);
  return {
    caminhos: abas.caminhos.filter((c) => c !== caminho),
    ativa: abas.ativa === caminho ? (recentes[0] ?? null) : abas.ativa,
    recentes,
  };
}

/** Fecha todas menos `caminho`, que fica ativa. */
export function fecharOutras(abas: Abas, caminho: string): Abas {
  return manterSo(abas, (c) => c === caminho, caminho);
}

/** Fecha as abas à direita de `caminho`. Se a ativa estava entre elas, `caminho` fica ativa. */
export function fecharADireita(abas: Abas, caminho: string): Abas {
  const i = abas.caminhos.indexOf(caminho);
  return i < 0 ? abas : manterSo(abas, (c) => abas.caminhos.indexOf(c) <= i, caminho);
}

/** Fecha as abas à esquerda de `caminho`. Se a ativa estava entre elas, `caminho` fica ativa. */
export function fecharAEsquerda(abas: Abas, caminho: string): Abas {
  const i = abas.caminhos.indexOf(caminho);
  return i < 0 ? abas : manterSo(abas, (c) => abas.caminhos.indexOf(c) >= i, caminho);
}

function manterSo(abas: Abas, manter: (caminho: string) => boolean, foco: string): Abas {
  const caminhos = abas.caminhos.filter(manter);
  const ativa = abas.ativa && manter(abas.ativa) ? abas.ativa : caminhos.includes(foco) ? foco : null;
  const recentes = abas.recentes.filter(manter);
  return { caminhos, ativa, recentes: ativa ? [ativa, ...recentes.filter((c) => c !== ativa)] : recentes };
}

/** A aba `passo` posições à direita (negativo, à esquerda) da ativa, dando a volta nas pontas. */
export function abaVizinha(abas: Abas, passo: number): string | null {
  const n = abas.caminhos.length;
  if (n === 0 || !abas.ativa) return null;
  const i = abas.caminhos.indexOf(abas.ativa);
  return abas.caminhos[(((i + passo) % n) + n) % n];
}

/**
 * O nome de cada aba: o nome do arquivo sem `.md`. Quando dois arquivos têm o mesmo nome,
 * acrescenta as pastas de cima até eles ficarem diferentes (`leia-me · docs`).
 */
export function rotulosDasAbas(caminhos: string[]): Map<string, string> {
  const rotulos = new Map<string, string>();
  for (const caminho of caminhos) {
    const nome = nomeDe(caminho).replace(/\.(md|markdown)$/i, "");
    const mesmoNome = caminhos.filter((c) => c !== caminho && nomeDe(c) === nomeDe(caminho));
    if (mesmoNome.length === 0) {
      rotulos.set(caminho, nome);
      continue;
    }
    // Sobe uma pasta por vez até o caminho deste arquivo se diferenciar de todos os outros.
    let pastas: string[] = [];
    let pasta = pastaDe(caminho);
    while (!ehRaiz(pasta)) {
      pastas = [nomeDe(pasta), ...pastas];
      const sufixo = "/" + pastas.join("/") + "/" + nomeDe(caminho);
      if (mesmoNome.every((c) => !c.endsWith(sufixo))) break;
      pasta = pastaDe(pasta);
    }
    rotulos.set(caminho, pastas.length > 0 ? `${nome} · ${pastas.join("/")}` : nome);
  }
  return rotulos;
}
