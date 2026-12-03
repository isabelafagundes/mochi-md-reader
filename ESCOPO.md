# Mochi

Leitor de Markdown para desktop, só leitura, com grifos, tags e um visual de papelaria. Primeiro para uso pessoal.

## Plataforma e stack

- App desktop com Tauri 2, React, TypeScript e Vite.
- Markdown renderizado com unified (remark e rehype).
- Pacote `.deb` para Linux, com entrada no menu e registro em "Abrir com..." para `text/markdown`. O Mochi não vira o app padrão sozinho.
- Interface em português, com os textos num arquivo só para traduzir depois.

## Abrir arquivos

- Dá para abrir um `.md` avulso (duplo clique ou "Abrir com...").
- A biblioteca é a tela inicial. Você adiciona pastas e o Mochi lista os `.md` delas.
- Arquivo aberto fora da biblioteca funciona normal, só não aparece nos filtros.
- O app observa o arquivo aberto. Se ele mudar no disco, o Mochi recarrega, mantém a posição de leitura e reancora os grifos.

## Markdown suportado no MVP

Entra: GFM (tabelas, listas de tarefa, tachado, autolink), destaque de sintaxe em código, imagens com caminho relativo e remotas, frontmatter YAML (escondido; as `tags:` dele viram tags do documento) e links entre `.md` que abrem dentro do app.

HTML embutido é renderizado depois de sanitizado, sem `<script>`, eventos `on*` ou iframes. Link para site abre no navegador. Link para outro tipo de arquivo abre no app padrão do sistema.

Fica para depois: KaTeX, Mermaid, wikilinks `[[assim]]` e callouts do Obsidian.

## Grifos

- Cada grifo tem uma cor entre 5 marca-textos (amarelo, rosa, verde, azul, lilás), tags opcionais e uma nota curta opcional. A cor não tem significado fixo.
- Selecionar texto abre uma barrinha flutuante com as 5 canetas, tag e nota. Teclas `1` a `5` grifam a seleção direto.
- Clicar num grifo abre a mesma barrinha para trocar a cor, editar ou apagar. A barrinha também tem "Citar", que copia o trecho como citação em Markdown com o arquivo de fonte (`Ctrl+Shift+C`).
- Ferramentas no cabeçalho do documento. Cada uma fica ligada até voltar para Seleção com `Esc`, e o cursor mostra qual está ativa:
  - **Seleção** (padrão): selecionar e escolher na barrinha.
  - **Caneta** (`C`): o que você arrasta vira grifo na hora, na cor ativa (`1` a `5`). Um clique sem arrastar grifa a frase; num grifo, troca a cor dele.
  - **Borracha** (`B`): clicar num grifo, ou arrastar por cima de vários, apaga.
  - **Tag** (`T`): você escolhe uma tag uma vez e cada trecho marcado vira grifo com ela. Clicar num grifo acrescenta a tag.
  - **Nota** (`N`): o trecho vira grifo e a nota abre ali mesmo, junto do texto.
  - Com uma ferramenta ligada, `Alt` + arrastar seleciona do jeito comum.
- Desfazer e refazer as anotações do documento aberto: `Ctrl+Z` e `Ctrl+Shift+Z` (ou `Ctrl+Y`).
- Dois modos de ver: **só os grifos** (`G`) recolhe o texto aos trechos grifados e aos títulos das seções deles, com um "⋯" onde houve corte; a **régua** (`R`) esmaece tudo menos o bloco sob o mouse.
- O grifo é um fundo pastel chapado com cantos levemente arredondados e continua legível no tema escuro. A barrinha de grifo é uma pílula escura.
- Um painel lateral lista os grifos do documento. Clicar num deles leva até o trecho.
- A âncora guarda o texto visível grifado, uns 30 caracteres antes e depois e uma posição aproximada (modelo W3C Web Annotation). Funciona igual para PDF, EPUB, HTML e `.txt` no futuro.
- Grifo que não acha mais o texto vira órfão. Ele continua no painel com o trecho original e um aviso, e você decide se apaga.

## Tags

- Tag de documento e tag de trecho usam o mesmo vocabulário. O campo sugere as tags que você já usou.
- Filtrar a biblioteca por uma tag mostra os arquivos com ela no documento ou em algum grifo, indicando de onde veio.
- O painel da direita também filtra a biblioteca pela cor do grifo, sozinha ou junto com uma tag. Esc solta os dois filtros.
- Tags do frontmatter aparecem só para leitura, com visual um pouco diferente e sem botão de remover.
- Cada tag vira um chip com uma bolinha colorida. A cor vem do nome, numa de três tintas próprias (ferrugem, petróleo e ardósia) que não se confundem com os cinco marca-textos, e dá para trocar. Tags do frontmatter usam borda tracejada.

## Onde os dados ficam

- Grifos, notas e tags do documento: `.mochi/<arquivo>.md.json`, na mesma pasta do `.md`. O arquivo tem um campo `version`.
- Posição de leitura, pastas da biblioteca, preferências e cores das tags: `~/.config/mochi/`.
- Abrir e rolar um arquivo nunca cria nem altera nada na pasta dele.

## Leitura e personalização

- Sumário dos títulos na lateral, busca no documento (`Ctrl+F`), barrinha de progresso e posição de leitura lembrada por arquivo.
- Ajustes globais: tamanho da fonte, largura da coluna, espaçamento entre linhas, tema (claro, sépia, escuro) e fonte.
- Fontes de leitura embutidas: Literata (padrão), Nunito, Atkinson Hyperlegible e JetBrains Mono. A interface usa Instrument Sans, e contagens e caminhos usam JetBrains Mono.
- Busca na biblioteca por nome de arquivo, títulos, tags e texto das notas. Busca no texto completo fica para depois.

## Identidade

A direção escolhida é a variante B do esboço (`esboco/v2-b.jsx`): pastas e papel, calma e organizada, sem mascote e sem cara infantil.

- **Estrutura.** Três colunas. À esquerda fica a navegação (Biblioteca, Pastas e Tags), que na leitura vira o sumário. No meio fica o conteúdo. À direita, um painel com os dados do que está selecionado: a pasta na biblioteca e o documento na leitura.
- **Biblioteca.** As pastas viram cartões em forma de pasta, com uma folha grifada aparecendo dentro. Embaixo fica a tabela "Continuar lendo", com pasta, grifos, última leitura e progresso.
- **Cor.** Neutros levemente quentes (papel `#F8F7F4`, superfície `#FFFEFC`, tinta `#1F1B16`). O azul claro só marca seleção, a tinta escura marca progresso e os cinco pastéis ficam só nos grifos.
- **Assinatura.** O traço de marca-texto aparece na marca, no item ativo do sumário, na lista de grifos e na barra de grifos por cor.
- **Medidas.** Grade de 4px. Linhas de navegação com 32px de altura e 2px entre elas. Raio de 8px em controles e 16px em cartões e no papel do texto. Pesos de 400 a 500.
- **Marca.** Um "m" minúsculo em serifa, num quadrado escuro, sobre um traço de marca-texto rosa.
- **Pendências.** A barra de grifo não pode cobrir a linha de cima. Hover e foco ainda precisam ser desenhados.
- Na primeira abertura, o Mochi mostra um `.md` de boas-vindas com grifos de exemplo e os atalhos, e convida a adicionar a primeira pasta.

## Testes

Vitest para ancorar, reancorar depois de mudanças, detectar órfãos, ler e escrever o `.mochi/` e juntar tags do frontmatter com as do app. A interface é testada à mão.

## Fora do MVP

Edição do texto, ajustes por documento, busca no texto completo, exportar anotações, outros formatos, AppImage e outras distros, auto-update.
