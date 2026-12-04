import type { Plataforma } from "../plataforma";
import { registrar } from "../plataforma/registro";
import { caminhoDaConfig, ConfigMaisNova, configPadrao, lerConfig, serializarConfig, type Config } from "../nucleo/config";

export type EstadoConfig =
  | { tipo: "carregando" }
  | {
      tipo: "pronto";
      config: Config;
      /** Config de uma versão mais nova: o app usa o padrão e nunca grava por cima. */
      soLeitura: boolean;
    };

type Disco = Pick<Plataforma, "pastaDeConfig" | "existe" | "lerTexto" | "escreverTexto">;

/** Quanto esperar depois da última mudança antes de gravar. A rolagem muda a config o tempo todo. */
export const ESPERA_PARA_GRAVAR = 500;

/**
 * A config em memória, a mesma pro app inteiro. Carrega uma vez; cada mudança vale na hora
 * pra quem estiver ouvindo e vai pro disco depois de `espera` ms sem mudanças, uma gravação
 * por vez e sempre com a versão mais recente. Biblioteca e leitura mudam pedaços diferentes
 * da mesma config, então nenhuma apaga o que a outra gravou.
 */
export function criarLojaDeConfig(disco: () => Promise<Disco>, espera = ESPERA_PARA_GRAVAR) {
  let estado: EstadoConfig = { tipo: "carregando" };
  let carregamento: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pendente = false;
  let fila: Promise<void> = Promise.resolve();
  const ouvintes = new Set<() => void>();

  function definir(novo: EstadoConfig) {
    estado = novo;
    for (const f of ouvintes) f();
  }

  function carregar(): Promise<void> {
    carregamento ??= (async () => {
      const d = await disco();
      const caminho = caminhoDaConfig(await d.pastaDeConfig());
      try {
        if (!(await d.existe(caminho))) {
          registrar(`config: ${caminho} não existe, começando do padrão`);
          return definir({ tipo: "pronto", config: configPadrao(), soLeitura: false });
        }
        const config = lerConfig(await d.lerTexto(caminho));
        registrar(`config: ${caminho} lida, pastas ${JSON.stringify(config.pastas)}, ${Object.keys(config.leitura).length} leituras`);
        definir({ tipo: "pronto", config, soLeitura: false });
      } catch (e) {
        if (e instanceof ConfigMaisNova) {
          registrar(`config: versão ${e.versao} mais nova que este Mochi, abrindo só leitura`);
          return definir({ tipo: "pronto", config: configPadrao(), soLeitura: true });
        }
        // Config ilegível: começa do padrão. A próxima mudança regrava o arquivo.
        console.error("Configuração ilegível, usando o padrão", e);
        definir({ tipo: "pronto", config: configPadrao(), soLeitura: false });
      }
    })();
    return carregamento;
  }

  /** Aplica `mudar` na config atual. Devolve false quando não deu (carregando, só leitura) ou nada mudou. */
  function alterar(mudar: (c: Config) => Config): boolean {
    if (estado.tipo !== "pronto" || estado.soLeitura) return false;
    const nova = mudar(estado.config);
    if (nova === estado.config) return false;
    definir({ ...estado, config: nova });
    pendente = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void gravarJa(), espera);
    return true;
  }

  /** Grava agora o que estiver pendente, sem esperar o debounce. Resolve quando a gravação terminar. */
  function gravarJa(): Promise<void> {
    if (timer) clearTimeout(timer);
    timer = null;
    if (!pendente) return fila;
    pendente = false;
    fila = fila.then(gravarAgora);
    return fila;
  }

  async function gravarAgora() {
    if (estado.tipo !== "pronto" || estado.soLeitura) return;
    try {
      const d = await disco();
      // Lê o estado aqui, na vez desta gravação: uma gravação na fila nunca leva uma config velha.
      await d.escreverTexto(caminhoDaConfig(await d.pastaDeConfig()), serializarConfig(estado.config));
    } catch (e) {
      console.error("Não consegui gravar a configuração", e);
    }
  }

  return {
    obter: () => estado,
    ouvir(f: () => void) {
      ouvintes.add(f);
      return () => void ouvintes.delete(f);
    },
    carregar,
    alterar,
    gravarJa,
  };
}

export type LojaDeConfig = ReturnType<typeof criarLojaDeConfig>;
