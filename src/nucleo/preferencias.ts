/**
 * Ajustes de leitura: tamanho, largura da coluna, entrelinhas, fonte e tema. Valem pra todos
 * os arquivos e ficam na config pessoal, em `preferencias`.
 */
export const ENTRELINHAS = ["justa", "media", "arejada"] as const;
export const FONTES = ["literata", "nunito", "atkinson", "mono"] as const;
export const TEMAS = ["claro", "sepia", "escuro"] as const;

export type Entrelinhas = (typeof ENTRELINHAS)[number];
export type Fonte = (typeof FONTES)[number];
export type Tema = (typeof TEMAS)[number];

export interface Preferencias {
  /** Tamanho do corpo do texto em px. */
  tamanho: number;
  /** Largura máxima da coluna de texto em px. */
  largura: number;
  entrelinhas: Entrelinhas;
  fonte: Fonte;
  tema: Tema;
}

export const TAMANHO = { minimo: 14, maximo: 24, passo: 0.5 } as const;
export const LARGURA = { minimo: 480, maximo: 1200, passo: 20 } as const;
/** Quanto o tamanho muda a cada Ctrl+= ou Ctrl+-. */
export const PASSO_DO_ATALHO = 1;

/** Altura da linha de cada opção, em múltiplos do tamanho da fonte. */
export const ALTURA_DA_LINHA: Record<Entrelinhas, number> = { justa: 1.5, media: 1.72, arejada: 1.95 };

/** A JetBrains Mono parece bem maior que as outras no mesmo tamanho, então encolhe um pouco. */
export const ESCALA_DA_FONTE: Record<Fonte, number> = { literata: 1, nunito: 1, atkinson: 1, mono: 0.9 };

export function preferenciasPadrao(): Preferencias {
  return { tamanho: 17.5, largura: 600, entrelinhas: "media", fonte: "literata", tema: "claro" };
}

/** Lê as preferências do disco. Cada campo inválido cai no padrão; números saem dos limites e do passo. */
export function lerPreferencias(bruto: unknown): Preferencias {
  const padrao = preferenciasPadrao();
  if (typeof bruto !== "object" || bruto === null || Array.isArray(bruto)) return padrao;
  const v = bruto as Record<string, unknown>;
  return {
    tamanho: ehNumero(v.tamanho) ? limitarTamanho(v.tamanho) : padrao.tamanho,
    largura: ehNumero(v.largura) ? limitarLargura(v.largura) : padrao.largura,
    entrelinhas: umDe(ENTRELINHAS, v.entrelinhas) ?? padrao.entrelinhas,
    fonte: umDe(FONTES, v.fonte) ?? padrao.fonte,
    tema: umDe(TEMAS, v.tema) ?? padrao.tema,
  };
}

/**
 * Aplica uma mudança respeitando os limites. Devolve o mesmo objeto quando nada muda, pra
 * quem grava saber que não precisa.
 */
export function mudarPreferencias(p: Preferencias, mudanca: Partial<Preferencias>): Preferencias {
  const nova = lerPreferencias({ ...p, ...mudanca });
  const igual = (Object.keys(nova) as (keyof Preferencias)[]).every((k) => nova[k] === p[k]);
  return igual ? p : nova;
}

export const mudarTamanho = (p: Preferencias, tamanho: number) => mudarPreferencias(p, { tamanho });
export const mudarLargura = (p: Preferencias, largura: number) => mudarPreferencias(p, { largura });
export const mudarEntrelinhas = (p: Preferencias, entrelinhas: Entrelinhas) => mudarPreferencias(p, { entrelinhas });
export const mudarFonte = (p: Preferencias, fonte: Fonte) => mudarPreferencias(p, { fonte });
export const mudarTema = (p: Preferencias, tema: Tema) => mudarPreferencias(p, { tema });

export const aumentarTamanho = (p: Preferencias) => mudarTamanho(p, p.tamanho + PASSO_DO_ATALHO);
export const diminuirTamanho = (p: Preferencias) => mudarTamanho(p, p.tamanho - PASSO_DO_ATALHO);
export const tamanhoPadrao = (p: Preferencias) => mudarTamanho(p, preferenciasPadrao().tamanho);

/** Variáveis CSS que o `.leitura` usa. A fonte em si vem do CSS, pelo nome. */
export function variaveisDeLeitura(p: Preferencias): Record<string, string> {
  const tamanho = Math.round(p.tamanho * ESCALA_DA_FONTE[p.fonte] * 100) / 100;
  return {
    "--leitura-tamanho": `${tamanho}px`,
    "--leitura-largura": `${p.largura}px`,
    "--leitura-entrelinhas": String(ALTURA_DA_LINHA[p.entrelinhas]),
    "--leitura-fonte": `var(--fonte-${p.fonte})`,
  };
}

function limitarTamanho(x: number): number {
  return noPasso(x, TAMANHO);
}

function limitarLargura(x: number): number {
  return noPasso(x, LARGURA);
}

/** Arredonda pro passo mais próximo e põe dentro dos limites. */
function noPasso(x: number, { minimo, maximo, passo }: { minimo: number; maximo: number; passo: number }): number {
  const arredondado = Math.round(x / passo) * passo;
  return Math.min(maximo, Math.max(minimo, arredondado));
}

function umDe<T extends string>(opcoes: readonly T[], v: unknown): T | undefined {
  return opcoes.find((o) => o === v);
}

function ehNumero(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}
