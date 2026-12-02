import { describe, expect, it } from "vitest";
import { renderizarMarkdown } from "./markdown";

const fonte = `---
title: Daifuku de morango
tags: [receita, Doce]
---

# Daifuku

Lave os morangos.

## Recheio

| Item | Qtd |
| ---- | --- |
| anko | 200 g |

- [x] massa translúcida

<script>alert(1)</script>
<p onclick="alert(2)">texto</p>
<iframe src="https://exemplo.com"></iframe>

\`\`\`js
const a = 1;
\`\`\`
`;

describe("renderizarMarkdown", () => {
  const doc = renderizarMarkdown(fonte);

  it("esconde o frontmatter e lê title e tags dele", () => {
    expect(doc.html).not.toContain("title:");
    expect(doc.titulo).toBe("Daifuku de morango");
    expect(doc.tagsDoFrontmatter).toEqual(["receita", "Doce"]);
  });

  it("lista os títulos com ids pro sumário", () => {
    expect(doc.titulos).toEqual([
      { nivel: 1, texto: "Daifuku", id: "daifuku" },
      { nivel: 2, texto: "Recheio", id: "recheio" },
    ]);
    expect(doc.html).toContain('<h2 id="recheio">');
  });

  it("entende GFM (tabela e lista de tarefas)", () => {
    expect(doc.html).toContain("<table>");
    expect(doc.html).toMatch(/<input[^>]*type="checkbox"/);
  });

  it("remove script, eventos on* e iframe", () => {
    expect(doc.html).not.toContain("<script");
    expect(doc.html).not.toContain("onclick");
    expect(doc.html).not.toContain("<iframe");
    expect(doc.html).toContain("<p>texto</p>");
  });

  it("destaca a sintaxe dos blocos de código", () => {
    expect(doc.html).toContain("hljs");
  });

  it("aceita tags como texto separado por vírgula e sobrevive a frontmatter quebrado", () => {
    expect(renderizarMarkdown("---\ntags: a, b\n---\n\noi").tagsDoFrontmatter).toEqual(["a", "b"]);
    expect(renderizarMarkdown("---\ntags: [a\n---\n\noi").html).toContain("<p>oi</p>");
  });

  it("marca parágrafo que é só negrito como rótulo de seção, mas não negrito no meio do texto nem em lista", () => {
    const { html } = renderizarMarkdown("**Melhorias**\n* item com **negrito**\n\nTexto com **negrito** no meio.\n\n> **citação**");
    expect(html).toContain('<p class="rotulo-de-secao"><strong>Melhorias</strong></p>');
    expect(html.match(/rotulo-de-secao/g)).toHaveLength(1);
  });

  it("usa o primeiro h1 como título quando não há frontmatter", () => {
    expect(renderizarMarkdown("# Pão\n\ntexto").titulo).toBe("Pão");
  });
});
