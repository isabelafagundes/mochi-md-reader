---
title: Anotações sobre Tauri 2
tags: [estudo, tauri]
---

# Anotações sobre Tauri 2

O Tauri junta um WebView do sistema com um processo em Rust. O app fica bem menor que um Electron porque não carrega um navegador inteiro.

## Permissões

Cada janela recebe uma lista de permissões em `src-tauri/capabilities`. O que não estiver lá, o front não consegue chamar.

- `fs:allow-read-text-file` com um escopo de caminhos
- `dialog:default` para abrir arquivo e pasta
- `opener:default` para links

## Plugins

Os plugins oficiais cobrem arquivo, diálogo, opener e shell. Cada um tem um lado em Rust e um pacote npm.

```sh
npm run tauri add fs
```

## Dúvidas

Ainda preciso entender como o `watch` se comporta quando o editor salva trocando o arquivo inteiro.
