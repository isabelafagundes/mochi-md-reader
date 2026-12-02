// Biblioteca (tela inicial) e primeira abertura.

const docsBib = [
  { nome: 'daifuku-de-morango.md', titulo: 'Daifuku de morango', pasta: 'receitas', tags: ['cozinha', 'doce'], grifos: 4, lido: 0.38, quando: 'hoje' },
  { nome: 'pao-de-fermentacao.md', titulo: 'Pão de fermentação natural', pasta: 'receitas', tags: ['cozinha'], grifos: 9, lido: 1, quando: 'ontem' },
  { nome: 'tauri-anotacoes.md', titulo: 'Anotações sobre Tauri 2', pasta: 'estudos', tags: ['estudo', 'rust'], grifos: 12, lido: 0.7, quando: 'há 3 dias' },
  { nome: 'clube-do-livro-nov.md', titulo: 'Clube do livro: novembro', pasta: 'pessoal', tags: ['livros'], grifos: 2, lido: 0.15, quando: '17 nov', viaGrifo: true },
  { nome: 'plano-de-viagem.md', titulo: 'Plano de viagem pra Kyoto', pasta: 'pessoal', tags: ['viagem', 'doce'], grifos: 6, lido: 0.5, quando: '2 out' },
  { nome: 'readme-projeto.md', titulo: 'README do orquestrador', pasta: 'estudos', tags: [], grifos: 0, lido: 0, quando: '12 set' },
];

function Rotulo({ t, children }) {
  return <div style={{ fontSize: 11.5, fontWeight: 600, color: t.tinta3, margin: '0 8px 6px' }}>{children}</div>;
}

function Lateral({ t, tagAtiva }) {
  const pastas = [['receitas', 14], ['estudos', 31], ['pessoal', 8]];
  const tags = ['cozinha', 'doce', 'estudo', 'rust', 'livros', 'viagem'];
  return (
    <aside style={{
      width: 228, flexShrink: 0, background: t.papel2, borderRight: `1px solid ${t.linha}`,
      padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 22,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, background: t.cartao, border: `1px solid ${t.linha}`,
        borderRadius: 8, padding: '7px 10px', color: t.tinta3, fontSize: 13,
      }}>
        <Ico n="busca" s={15} /> Buscar
        <div style={{ flex: 1 }} /><Tecla t={t}>/</Tecla>
      </div>

      <div>
        <Rotulo t={t}>Pastas</Rotulo>
        {pastas.map(([p, n]) => (
          <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '6px 8px', borderRadius: 6, fontSize: 13.5, color: t.tinta }}>
            <Ico n="pasta" s={16} c={t.tinta3} /> {p}
            <div style={{ flex: 1 }} /><span style={{ color: t.tinta3, fontSize: 12 }}>{n}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '6px 8px', fontSize: 13, color: t.tinta2 }}>
          <Ico n="mais" s={16} /> Adicionar pasta
        </div>
      </div>

      <div>
        <Rotulo t={t}>Tags</Rotulo>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '2px 6px' }}>
          {tags.map((tg) => (
            <span key={tg} style={{ opacity: tagAtiva && tagAtiva !== tg ? 0.45 : 1 }}>
              <Washi nome={tg} tam="p" />
            </span>
          ))}
        </div>
      </div>

      <div style={{ flex: 1 }} />
      <div style={{ color: t.tinta3, fontSize: 12, padding: '0 8px' }}>53 arquivos · 140 grifos</div>
    </aside>
  );
}

function LinhaDoc({ d, t }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 220px 110px 90px', alignItems: 'center', gap: 16,
      padding: '14px 4px', borderBottom: `1px solid ${t.linha}`,
    }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: "'Literata', serif", fontSize: 16.5, fontWeight: 500 }}>{d.titulo}</span>
          {d.viaGrifo && <span style={{ fontSize: 11.5, color: t.tinta3, display: 'flex', alignItems: 'center', gap: 3 }}><Ico n="tag" s={12} /> em 1 grifo</span>}
        </div>
        <div style={{ fontSize: 12, color: t.tinta3, marginTop: 3, fontFamily: "'JetBrains Mono', monospace" }}>{d.pasta}/{d.nome}</div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {d.tags.map((tg) => <Washi key={tg} nome={tg} tam="p" />)}
      </div>
      <div style={{ fontSize: 12.5, color: t.tinta2, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <span style={{ display: 'flex', gap: 2 }}>
          {canetas.slice(0, Math.min(3, d.grifos)).map((c) => (
            <span key={c} style={{ width: 7, height: 12, borderRadius: 2, background: t.hl[c] }} />
          ))}
        </span>
        {d.grifos ? `${d.grifos} grifos` : 'sem grifos'}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end' }}>
        <span style={{ fontSize: 12, color: t.tinta3, whiteSpace: 'nowrap' }}>{d.lido === 1 ? 'lido' : d.quando}</span>
        <div style={{ width: 70, height: 3, borderRadius: 99, background: t.linha, overflow: 'hidden' }}>
          <div style={{ width: `${d.lido * 100}%`, height: '100%', background: t.acento }} />
        </div>
      </div>
    </div>
  );
}

function Biblioteca({ tema = 'claro', tagAtiva }) {
  const t = temas[tema];
  const docs = tagAtiva ? docsBib.filter((d) => d.tags.includes(tagAtiva) || d.viaGrifo) : docsBib;
  return (
    <Janela t={t}>
      <Lateral t={t} tagAtiva={tagAtiva} />
      <main style={{ flex: 1, padding: '36px 48px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h1 style={{ margin: 0, fontFamily: "'Literata', serif", fontSize: 28, fontWeight: 500 }}>
            {tagAtiva ? 'Marcados com' : 'Recentes'}
          </h1>
          {tagAtiva && <Washi nome={tagAtiva} />}
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 12.5, color: t.tinta2 }}>Ordenar por <b style={{ fontWeight: 600 }}>última leitura</b></span>
        </div>
        <p style={{ margin: '6px 0 22px', color: t.tinta2, fontSize: 13.5 }}>
          {tagAtiva ? `${docs.length} arquivos com #${tagAtiva} no documento ou em algum grifo.` : '53 arquivos em 3 pastas.'}
        </p>
        <div style={{ borderTop: `1px solid ${t.linha}` }}>
          {docs.map((d) => <LinhaDoc key={d.nome} d={d} t={t} />)}
        </div>
      </main>
    </Janela>
  );
}

function BoasVindas() {
  const t = temas.claro;
  return (
    <Janela t={t}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', padding: '0 96px', gap: 72 }}>
        <div>
          <Marca s={44} t={t} />
          <h1 style={{ fontFamily: "'Literata', serif", fontSize: 38, fontWeight: 500, margin: '22px 0 12px', lineHeight: 1.2 }}>
            Um lugar calmo pra ler{' '}
            <span style={{ background: `linear-gradient(transparent 58%, ${t.hl.rosa} 58%, ${t.hl.rosa} 92%, transparent 92%)`, padding: '0 2px' }}>Markdown</span>.
          </h1>
          <p style={{ fontSize: 15.5, color: t.tinta2, lineHeight: 1.6, margin: 0, maxWidth: 420 }}>
            Grife trechos, deixe notas e organize os arquivos com tags. O Mochi guarda tudo isso à parte
            e nunca altera seus arquivos.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
            <button style={{
              background: t.tinta, color: t.papel, border: 'none', borderRadius: 8, padding: '10px 16px',
              fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8,
            }}><Ico n="pasta" s={16} /> Adicionar uma pasta</button>
            <button style={{
              background: 'transparent', color: t.tinta, border: `1px solid ${t.linha}`, borderRadius: 8, padding: '10px 16px',
              fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8,
            }}><Ico n="livro" s={16} /> Abrir o guia</button>
          </div>
          <div style={{ marginTop: 32, display: 'flex', gap: 18, fontSize: 12.5, color: t.tinta2, alignItems: 'center' }}>
            <span><Tecla t={t}>1</Tecla>…<Tecla t={t}>5</Tecla> grifar</span>
            <span><Tecla t={t}>Ctrl</Tecla> <Tecla t={t}>F</Tecla> buscar</span>
            <span><Tecla t={t}>/</Tecla> biblioteca</span>
          </div>
        </div>

        <div style={{
          background: t.cartao, border: `1px solid ${t.linha}`, borderRadius: 10, padding: '28px 30px',
          boxShadow: '0 1px 2px rgba(46,42,39,0.04), 0 12px 32px rgba(46,42,39,0.06)', position: 'relative',
        }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
            <Washi nome="guia" tam="p" /><Washi nome="leitura" tam="p" />
          </div>
          <div style={{ fontFamily: "'Literata', serif", fontSize: 15.5, lineHeight: 1.75, color: t.tinta }}>
            <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 10 }}>Como grifar</div>
            Selecione um trecho e <Hl t={t} cor="amarelo">aperte um número de 1 a 5</Hl> pra escolher a caneta.
            Cada grifo pode ganhar <Hl t={t} cor="verde" nota>uma nota curta</Hl> e tags, e todos aparecem no painel
            ao lado do texto.
          </div>
          <div style={{
            marginTop: 18, fontSize: 12.5, color: t.tinta2, background: t.papel2, borderRadius: 6, padding: '8px 11px',
            borderLeft: `3px solid ${t.hl.verde}`,
          }}>
            Nota: as cores não têm significado fixo. Use do jeito que fizer sentido pra você.
          </div>
        </div>
      </div>
    </Janela>
  );
}

Object.assign(window, { Biblioteca, BoasVindas });
