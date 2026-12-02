---
title: Boas-vindas ao Mochi
tags: [mochi]
---

# Boas-vindas ao Mochi

O Mochi é um leitor de Markdown. Ele abre seus arquivos para leitura, guarda grifos, notas e tags à parte e lembra onde você parou em cada um.

Este guia é um arquivo como os outros. Pode grifar, anotar e apagar o que quiser aqui.

## Grifar

Selecione um trecho e aperte uma tecla de 1 a 5 para escolher a cor do marca-texto. A barrinha que aparece sobre a seleção tem as mesmas cinco canetas, se preferir o mouse.

Clique num grifo para abrir a barrinha de novo. Nela você troca a cor, apaga o grifo, escreve uma nota curta ou põe uma tag. A cor não tem significado fixo, e cada pessoa acaba criando o seu.

O painel da direita lista os grifos do documento. Clicar num deles leva até o trecho.

## Tags

Tags organizam a biblioteca. O documento inteiro pode ter tags, que você adiciona no painel da direita, e cada grifo pode ter as suas. As duas usam o mesmo vocabulário, e o filtro da biblioteca encontra as duas.

Se o arquivo começa com um bloco de frontmatter com `tags:`, essas tags também aparecem. Elas são do arquivo, então o Mochi só mostra, com borda tracejada, e não deixa remover.

## Ajustes de leitura

O botão **Aa**, no alto da leitura, muda o tamanho da letra, a largura da coluna, o espaço entre as linhas, a fonte e o tema: claro, sépia ou escuro. Os ajustes valem para todos os arquivos.

## Busca

Na leitura, `Ctrl+F` procura no texto do documento. Na biblioteca, `/` leva ao campo de busca, que olha o nome do arquivo, os títulos, as tags e as notas.

## Atalhos

| Tecla | O que faz |
| --- | --- |
| `1` a `5` | Grifa a seleção ou troca a cor do grifo aberto |
| `Delete` | Apaga o grifo aberto |
| `Esc` | Fecha a barrinha e desfaz a seleção |
| `Ctrl+F` | Busca no texto |
| `/` | Busca na biblioteca |
| `Ctrl+O` | Abre um arquivo |
| `Ctrl+=` e `Ctrl+-` | Aumenta e diminui a letra |
| `Ctrl+0` | Volta a letra ao tamanho padrão |

## Onde ficam os dados

Grifos, notas e tags de um arquivo ficam numa pasta `.mochi` ao lado dele, em `.mochi/nome-do-arquivo.md.json`. Se você mover a pasta inteira, as anotações vão junto.

As pastas da biblioteca, a posição de leitura e os ajustes ficam em `~/.config/mochi`. Este guia também mora lá.

Os arquivos Markdown nunca são alterados. Abrir e rolar um arquivo não cria nada na pasta dele, e a pasta `.mochi` só aparece quando você grifa ou põe uma tag.

## Comece por uma pasta

Volte para a biblioteca e adicione a pasta onde estão seus arquivos Markdown. O Mochi lista tudo o que houver nela, subpastas incluídas.
