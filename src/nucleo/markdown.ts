import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import { lerFrontmatter, tagsDe } from "./frontmatter";
import type { Root as MdRoot } from "mdast";
import type { Element, Root as HastRoot, RootContent } from "hast";

export interface Titulo {
  nivel: number;
  texto: string;
  id: string;
}

export interface DocumentoRenderizado {
  html: string;
  titulos: Titulo[];
  tagsDoFrontmatter: string[];
  /** Primeiro título de nível 1, ou o `title:` do frontmatter. */
  titulo: string | null;
}

interface Coleta {
  frontmatter: Record<string, unknown>;
  titulos: Titulo[];
}

// O sanitize padrão prefixa ids com `user-content-`. Aqui os ids viram âncoras do sumário,
// então o prefixo some; o resto do esquema (sem script, sem on*, sem iframe) continua valendo.
const esquema = { ...defaultSchema, clobberPrefix: "" };

export function renderizarMarkdown(fonte: string): DocumentoRenderizado {
  const coleta: Coleta = { frontmatter: {}, titulos: [] };

  const arquivo = unified()
    .use(remarkParse)
    .use(remarkFrontmatter, ["yaml"])
    .use(() => (arvore: MdRoot) => {
      const yaml = arvore.children.find((n) => n.type === "yaml");
      if (yaml && "value" in yaml) coleta.frontmatter = lerFrontmatter(yaml.value);
    })
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, esquema)
    .use(rehypeSlug)
    .use(() => (arvore: HastRoot) => {
      marcarRotulosDeSecao(arvore.children);
      percorrer(arvore.children, (el) => {
        const nivel = /^h([1-6])$/.exec(el.tagName);
        if (nivel && typeof el.properties.id === "string") {
          coleta.titulos.push({ nivel: Number(nivel[1]), texto: textoDe(el), id: el.properties.id });
        }
      });
    })
    .use(rehypeHighlight, { detect: false })
    .use(rehypeStringify)
    .processSync(fonte);

  const tituloFm = typeof coleta.frontmatter.title === "string" ? coleta.frontmatter.title : null;
  return {
    html: String(arquivo),
    titulos: coleta.titulos,
    tagsDoFrontmatter: tagsDe(coleta.frontmatter.tags),
    titulo: tituloFm ?? coleta.titulos.find((t) => t.nivel === 1)?.texto ?? null,
  };
}

/**
 * Parágrafo que é só um negrito ("**Melhorias**" antes de uma lista) funciona como um título
 * pequeno: ganha a classe `rotulo-de-secao` pra ficar mais forte e colado no que vem depois.
 * Só no primeiro nível, pra não pegar item de lista ou citação.
 */
function marcarRotulosDeSecao(nos: RootContent[]) {
  for (const no of nos) {
    if (no.type !== "element" || no.tagName !== "p") continue;
    const filhos = no.children.filter((f) => !(f.type === "text" && !f.value.trim()));
    if (filhos.length === 1 && filhos[0].type === "element" && (filhos[0].tagName === "strong" || filhos[0].tagName === "b")) {
      no.properties.className = ["rotulo-de-secao"];
    }
  }
}

function percorrer(nos: RootContent[], visitar: (el: Element) => void) {
  for (const no of nos) {
    if (no.type === "element") {
      visitar(no);
      percorrer(no.children, visitar);
    }
  }
}

function textoDe(no: RootContent): string {
  if (no.type === "text") return no.value;
  if (no.type === "element") return no.children.map(textoDe).join("");
  return "";
}
