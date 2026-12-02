import { useState } from "react";
import { BookOpen, FileText, Plus } from "lucide-react";
import { DesenhoDaPasta } from "./DesenhoDaPasta";
import { Marca } from "./pecas";

interface Props {
  /** Config de uma versão mais nova: dá pra ler, não dá pra mudar as pastas. */
  soLeitura: boolean;
  /** De 0 a 1, ou null se o guia nunca foi aberto. */
  progressoDoGuia: number | null;
  aoAdicionarPasta: () => void;
  aoAbrirArquivo: () => void;
  aoAbrirGuia: () => void;
}

/**
 * A biblioteca sem nenhuma pasta: o texto e as ações à esquerda e, à direita, o desenho da pasta,
 * que também adiciona a pasta (só pelo mouse; no teclado o botão já faz isso). Passar o mouse no
 * desenho ou no botão abre a pasta do desenho. O guia vem depois, separado, como algo já começado.
 */
export function SemPastas({ soLeitura, progressoDoGuia, aoAdicionarPasta, aoAbrirArquivo, aoAbrirGuia }: Props) {
  const [aberta, setAberta] = useState(false);
  const abrir = () => !soLeitura && setAberta(true);
  const fechar = () => setAberta(false);
  const comecado = progressoDoGuia !== null && progressoDoGuia > 0;
  const pct = Math.round((progressoDoGuia ?? 0) * 100);

  return (
    <div className="sem-pastas">
      <div className="sem-pastas__texto">
        <div className="sem-pastas__marca">
          <Marca tamanho={20} /> Mochi, leitor de Markdown
        </div>
        <h1 className="sem-pastas__titulo">Uma pasta basta.</h1>
        <p className="sem-pastas__descricao">
          Escolha a pasta dos seus arquivos <code className="extensao">.md</code>. O Mochi lista ela e as subpastas, e guarda grifos e notas
          numa pasta <code className="extensao">.mochi</code> ao lado. Os arquivos não mudam.
        </p>

        <div className="sem-pastas__acoes">
          <button
            className={`botao-primario sem-pastas__adicionar${aberta ? " sem-pastas__adicionar--ativo" : ""}`}
            onClick={aoAdicionarPasta}
            disabled={soLeitura}
            onMouseEnter={abrir}
            onMouseLeave={fechar}
            onFocus={abrir}
            onBlur={fechar}
          >
            <Plus size={16} strokeWidth={1.5} /> {aberta ? "Escolher a pasta…" : "Adicionar pasta"}
          </button>
          <button className="botao-secundario" onClick={aoAbrirArquivo} title="Abrir um arquivo de qualquer lugar · Ctrl+O">
            <FileText size={16} strokeWidth={1.5} /> Abrir arquivo <kbd className="tecla">Ctrl+O</kbd>
          </button>
        </div>

        <div className="sem-pastas__guia">
          <button className="cartao-guia" onClick={aoAbrirGuia}>
            <span className="cartao-guia__icone">
              <BookOpen size={16} strokeWidth={1.5} />
            </span>
            <span className="cartao-guia__textos">
              <span className="cartao-guia__titulo">{comecado ? "Continuar o guia" : "Abrir o guia"}</span>
              <span className="cartao-guia__sub">Como grifar, as tags e os atalhos</span>
            </span>
            {comecado && (
              <>
                <span className="barra cartao-guia__barra" aria-hidden>
                  <span style={{ width: `${pct}%` }} />
                </span>
                <span className="cartao-guia__pct">{pct}%</span>
              </>
            )}
          </button>
        </div>
      </div>

      <button
        className="sem-pastas__desenho"
        onClick={aoAdicionarPasta}
        disabled={soLeitura}
        tabIndex={-1}
        aria-hidden
        onMouseEnter={abrir}
        onMouseLeave={fechar}
      >
        <DesenhoDaPasta aberta={aberta} />
      </button>
    </div>
  );
}
