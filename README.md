# Mochi

Leitor de Markdown para desktop. Ele não edita o texto. Serve para ler, grifar e organizar com tags, e por enquanto roda só no Linux.

## O que ele faz

- **Biblioteca.** Você adiciona pastas e o Mochi lista os `.md` de cada uma, com a tabela "Continuar lendo" e filtros por tag e por cor de grifo. Também abre um `.md` avulso, por duplo clique ou "Abrir com...".
- **Grifos.** Cinco cores de marca-texto, cada grifo com tags e uma nota curta, se você quiser. Dá para grifar pela barrinha que aparece ao selecionar texto ou com as ferramentas do cabeçalho: caneta (`C`), borracha (`B`), tag (`T`) e nota (`N`).
- **Leitura.** Sumário, busca no documento (`Ctrl+F`), progresso e posição lembrada por arquivo. O modo "só grifos" (`G`) mostra só os trechos grifados, e a régua (`R`) esmaece tudo menos o bloco sob o mouse.
- **Markdown.** GFM, destaque de sintaxe, imagens locais e remotas, frontmatter YAML e links entre arquivos `.md`, que abrem no próprio app. As `tags:` do frontmatter viram tags do documento.
- **Arquivo vigiado.** Se o arquivo mudar no disco, o Mochi recarrega, mantém onde você estava e reposiciona os grifos. Grifo que perdeu o trecho continua no painel com um aviso.
- **Ajustes.** Temas claro, sépia e escuro, quatro fontes de leitura, tamanho da letra, largura da coluna e espaçamento.

## Onde os dados ficam

- Grifos, notas e tags de um documento ficam em `.mochi/<arquivo>.md.json`, na pasta do próprio `.md`. O arquivo só aparece quando você anota alguma coisa. Abrir e ler não cria nada.
- Pastas da biblioteca, posição de leitura e preferências ficam em `~/.config/mochi/`.

## Rodar do código

Precisa do Node 20.19 ou de um mais novo, do Rust e das dependências do Tauri 2 para Linux, listadas em [Prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
npm install
```

```bash
npm run tauri dev
```

Para mexer só na interface, `npm run dev` abre o app no navegador em `http://localhost:1420`, com arquivos de exemplo em memória no lugar do disco.

### Testes

```bash
npm test
```

### Gerar o executável

```bash
npm run tauri build
```

O pacote `.deb` sai em `src-tauri/target/release/bundle/deb/`. Instalado, ele cria a entrada no menu e aparece em "Abrir com..." para arquivos Markdown, sem virar o app padrão.

## Stack

Tauri 2, React 19, TypeScript e Vite. O Mochi converte o Markdown com unified, remark e rehype, e sanitiza o HTML embutido antes de mostrar. Cada grifo guarda o trecho, um pouco do texto antes e depois e uma posição aproximada, no modelo de âncora do W3C Web Annotation.

O escopo completo, com o que ficou para depois, está em [ESCOPO.md](ESCOPO.md).
