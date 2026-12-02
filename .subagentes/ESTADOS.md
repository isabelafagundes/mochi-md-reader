# 🧭 Mochi — MVP restante

**Progresso** ▓▓▓▓▓▓▓▓▓▓ 6/6 · **Tempo** ~66m · **Tokens** 683k saída · 2.06M entrada
**Agora** ✅ Tudo concluído · .deb gerado
**Atualizado** 2026-11-24 12:04:05

| # | Etapa | Estado | Tent. | Duração | Saída | Nota |
|---|-------|--------|-------|---------|-------|------|
| 1 | Biblioteca | ✅ concluída | 1 | 9m 40s | 103k | — |
| 2 | Estado pessoal (~/.config/mochi) | ✅ concluída | 1 | 9m 18s | 117k | — |
| 3 | Ajustes de leitura e temas | ✅ concluída | 1 | ~11m | 106k | --tinta-3 ajustado pra AA na validação |
| 4 | Busca no documento e na biblioteca | ✅ concluída | 1 | ~11m | 114k | — |
| 5 | Boas-vindas e pacote .deb | ✅ concluída | 1 | ~17m | 93k | — |
| 6 | Navegação por diretório e filtros | ✅ concluída | 1 | 9m 48s | 150k | pedido após teste com workspace real (205 .md) |

⏳ pendente · 🔄 em execução · 🔍 validando · 🔧 corrigindo · ✅ concluída · ⛔ bloqueada

## Resumos de integração

### Base (antes da etapa 1)
- Tauri 2 + React 19 + TS + Vite. Núcleo puro em `src/nucleo/` (ancora, anotacoes, tags, cores, markdown, dom, caminhos), testes Vitest ao lado.
- `src/plataforma/` abstrai o sistema (interface `Plataforma`): `tauri.ts` (plugins fs/dialog/opener) e `navegador.ts` (disco falso + localStorage, pra `npm run dev`).
- Leitura no layout B: `src/app/Leitura.tsx`, `Conteudo.tsx`, `PainelDocumento.tsx`, `BarraGrifo.tsx`, `useDocumento.ts`, `pecas.tsx`. Estilos e tokens em `src/estilo/global.css`.

### ✅ Etapa 1 — Biblioteca
- `Plataforma` ganhou `escolherPasta`, `listarMarkdown(pasta)` (recursivo, pula ocultas/node_modules) e `pastaDeConfig()` (`~/.config/mochi`).
- `src/nucleo/config.ts`: `Config { version: 1; pastas }`, `lerConfig` tolerante (`ConfigMaisNova`), `caminhoDaConfig`. Comentário no topo indica onde estender.
- `src/nucleo/biblioteca.ts`: `lerCabecalho`, `resumirArquivo`, `resumirPasta`, `filtrarPorTag`, `formatarData`, `plural`; `src/nucleo/frontmatter.ts` compartilhado com markdown.ts.
- `src/app/useBiblioteca.ts` (carrega config + resumos; adicionar/remover pasta, recarregar) e `src/app/Biblioteca.tsx` (lateral, cartões-pasta, tabela "Arquivos" por modificação, painel da pasta).
- `App.tsx` alterna telas biblioteca/leitura; Leitura recebe `aoVoltar`. No navegador o app abre na biblioteca com 6 exemplos em 3 pastas.

### ✅ Etapa 2 — Estado pessoal
- `Config.leitura: Record<caminho, { posicao, progresso, ultimaLeitura }>`; `registrarLeitura` (guarda o maior progresso, máx. 500), `estaLido` (≥ 0,95).
- Fonte única da config: `src/app/lojaDeConfig.ts` (store sem React, debounce 500 ms, gravação em fila, só leitura se versão mais nova) + `src/app/useConfig.ts` (`useConfig()`, `alterarConfig`, `gravarConfigJa`). Toda escrita de config passa por aí.
- Leitura restaura a rolagem depois de `document.fonts.ready`; grava ao trocar de arquivo, voltar e fechar.
- Biblioteca: tabela "Continuar lendo" (Última leitura, Progresso) e bloco "Leitura" no painel; `ordenarParaContinuar`, `contarLidos` em biblioteca.ts.

### ✅ Etapa 3 — Ajustes de leitura e temas
- `src/nucleo/preferencias.ts`: tipo, padrão (17.5 / 600 / media / literata / claro), limites, `mudar*`, `variaveisDeLeitura`. `Config.preferencias` + `alterarPreferencias`.
- Tema por `data-tema` no `<html>` (`src/app/tema.ts`, script inline no index.html evita piscar). `global.css` tem `:root, [data-tema="claro"]`, `[data-tema="sepia"]`, `[data-tema="escuro"]`; cores todas em tokens (inclui `--amostra-*` pros traços fora do texto).
- `src/app/Ajustes.tsx`: botão "Aa" + popover; `.leitura` recebe `--leitura-*` via prop `estilo` do Conteudo. Atalhos Ctrl+= / Ctrl+- / Ctrl+0 na leitura.

### ✅ Etapa 4 — Busca
- `src/nucleo/busca.ts`: `normalizarParaBusca` (1 caractere por 1), `buscarNoTexto`, `buscarNaBiblioteca` (motivos com peso). `ResumoArquivo` ganhou `secoes` e `notas`.
- `src/nucleo/dom.ts`: `rangeDoIntervalo`, `rangesDosIntervalos`.
- `src/app/BuscaNoDocumento.tsx`: Ctrl+F na leitura, CSS Custom Highlight API (`::highlight(busca)`), fallback por seleção.
- Biblioteca: campo "Buscar" (atalho "/", Ctrl+F também), área "Resultados" com motivos; combina com filtro de tag.

### ✅ Etapa 5 — Boas-vindas e pacote .deb
- Guia em `src/boas-vindas/` (`boas-vindas.md`, `guia.ts` com `GRIFOS_DO_GUIA` e `prepararGuia`). Na primeira abertura é copiado pra `~/.config/mochi/boas-vindas/` com o `.mochi`, nunca sobrescrevendo. `Config.boasVindasVista`; decisão em `src/nucleo/boasVindas.ts`.
- Biblioteca vazia: "Comece por uma pasta", "Adicionar pasta" e "Abrir o guia". Navegador: `?primeira-vez` simula a primeira abertura.
- Ícone `src-tauri/app-icon.svg` → `src-tauri/icons/*`. Template `src-tauri/mochi.desktop` (`Exec=mochi %f`, `MimeType=text/markdown;`).
- Pacote: `src-tauri/target/release/bundle/deb/Mochi_0.1.0_amd64.deb` (4,4 MiB).

### ✅ Etapa 6 — Navegação por diretório e filtros
- Lógica pura em `src/nucleo/navegacao.ts` (árvore com contagem recursiva, trilha, filtros, ordenação, `continuarLendo`, `tagsVisiveis`, `VistaDaBiblioteca`).
- UI: `ArvoreDePastas.tsx`, `TabelaDeArquivos.tsx`, `PainelDoLugar.tsx`; `Biblioteca.tsx` navega por nível. A `vista` (lugar + filtros + tag) mora no `App.tsx` e sobrevive à leitura.
- Raiz: cartões de pasta + "Continuar lendo"; com tag ativa vira "Arquivos com a tag". Backspace e Alt+← sobem um nível.
- `navegador.ts` tem a pasta de exemplo `mercurio-megabrain-…` com 20 .md em até 4 níveis.
