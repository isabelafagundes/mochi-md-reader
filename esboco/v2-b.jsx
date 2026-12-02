// Variante B: pastas (ref 3), depois de arrange + polish + unslop-ui.
// Três colunas: navegação, conteúdo e painel de informações.
// Grade de 4px, uma fonte de interface (Instrument Sans) e Literata no texto e nos títulos de página.
// Cor: neutros levemente quentes; azul só pra seleção; pastéis só pra grifos.

const Bui = "'Instrument Sans', system-ui, sans-serif";
const Bc = {
  pagina: '#F8F7F4', superficie: '#FFFEFC', elevado: '#F1EFEA', linha: 'rgba(31,27,22,0.08)',
  tinta: '#1F1B16', tinta2: '#5E574E', tinta3: '#857D72',
  sel: '#CFE0FA', selFundo: '#A9C8F5', selTinta: '#1B3A66',
};
const Bmono = "'JetBrains Mono', monospace";

// Amostra de marca-texto: a assinatura do Mochi (mesmo traço da marca).
function B_Amostra({ cor, l = 10, a = 14 }) {
  return <span style={{ display: 'inline-block', width: l, height: a, flexShrink: 0, background: N.pastel[cor], borderRadius: '3px 5px 3px 4px / 4px 3px 5px 3px' }} />;
}

function B_Linha({ ico, children, ativo, extra, dot, mudo }) {
  return (
    <div style={{
      height: 32, display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px', borderRadius: 8, fontSize: 14,
      color: mudo ? Bc.tinta3 : Bc.tinta, fontWeight: ativo ? 500 : 400,
      background: ativo ? Bc.superficie : 'transparent', boxShadow: ativo ? `0 0 0 1px ${Bc.linha}, 0 1px 2px rgba(31,27,22,0.05)` : 'none',
    }}>
      <span style={{ width: 16, display: 'grid', placeItems: 'center', flexShrink: 0, color: Bc.tinta3 }}>
        {ico && <NIco n={ico} s={16} w={1.5} />}
        {dot && <span style={{ width: 6, height: 6, borderRadius: 99, background: dot }} />}
      </span>
      <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{children}</span>
      {extra != null && <span style={{ fontFamily: Bmono, fontSize: 12, color: Bc.tinta3, fontVariantNumeric: 'tabular-nums' }}>{extra}</span>}
    </div>
  );
}

function B_Secao({ titulo, children }) {
  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ fontSize: 12, color: Bc.tinta3, padding: '0 8px', marginBottom: 8 }}>{titulo}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{children}</div>
    </div>
  );
}

function B_Lateral({ children, rodape }) {
  return (
    <aside style={{ width: 248, flexShrink: 0, background: Bc.pagina, borderRight: `1px solid ${Bc.linha}`, padding: '12px 12px 16px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 32, display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px 0 6px', marginBottom: 16 }}>
        <NMarca s={24} />
        <span style={{ fontWeight: 600, fontSize: 16 }}>Mochi</span>
        <div style={{ flex: 1 }} />
        <span style={{ color: Bc.tinta3, display: 'grid', placeItems: 'center', width: 28, height: 28 }}><NIco n="painel" s={16} w={1.5} /></span>
      </div>
      {children}
      <div style={{ flex: 1 }} />
      {rodape}
    </aside>
  );
}

function B_Painel({ titulo, sub, children }) {
  return (
    <aside style={{ width: 288, flexShrink: 0, background: Bc.superficie, borderLeft: `1px solid ${Bc.linha}`, display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '0 20px', borderBottom: `1px solid ${Bc.linha}` }}>
        <span style={{ fontWeight: 500, fontSize: 15 }}>{titulo}</span>
        {sub && <span style={{ fontSize: 13, color: Bc.tinta3 }}>{sub}</span>}
        <div style={{ flex: 1 }} />
        <span style={{ color: Bc.tinta3 }}><NIco n="painelDir" s={16} w={1.5} /></span>
      </div>
      <div style={{ padding: '4px 20px 20px', overflow: 'hidden' }}>{children}</div>
    </aside>
  );
}

function B_Bloco({ titulo, children, primeiro }) {
  return (
    <div style={{ padding: '20px 0', borderTop: primeiro ? 'none' : `1px solid ${Bc.linha}` }}>
      <div style={{ fontSize: 12, color: Bc.tinta3, marginBottom: 12 }}>{titulo}</div>
      {children}
    </div>
  );
}

function B_Barra({ pct }) {
  return (
    <div style={{ height: 4, borderRadius: 99, background: Bc.elevado }}>
      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: Bc.tinta }} />
    </div>
  );
}

// Grifos por cor: uma barra empilhada, cada cor é uma caneta.
function B_GrifosPorCor({ contagem }) {
  return (
    <>
      <div style={{ display: 'flex', gap: 2, height: 8, marginBottom: 12 }}>
        {contagem.map(([c, n]) => <span key={c} style={{ flex: n, background: N.pastel[c], borderRadius: 2 }} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 6, columnGap: 16 }}>
        {contagem.map(([c, n]) => (
          <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: Bc.tinta2 }}>
            <B_Amostra cor={c} l={8} a={12} />
            <span style={{ flex: 1 }}>{{ amarelo: 'Amarelo', rosa: 'Rosa', verde: 'Verde', azul: 'Azul', lilas: 'Lilás' }[c]}</span>
            <span style={{ fontFamily: Bmono, fontSize: 12, color: Bc.tinta3 }}>{n}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function B_Prop({ k, v }) {
  return (
    <div style={{ height: 28, display: 'flex', alignItems: 'center', fontSize: 13 }}>
      <span style={{ color: Bc.tinta2 }}>{k}</span>
      <div style={{ flex: 1 }} />
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{v}</span>
    </div>
  );
}

// A pasta: parte de trás com aba, uma folha com um grifo aparecendo e a frente com os dados.
function B_Pasta({ nome, arquivos, grifos, ativo, cor = 'amarelo' }) {
  const tras = ativo ? Bc.selFundo : '#E3E0D9';
  const frente = ativo ? Bc.sel : '#EFEDE8';
  const tinta = ativo ? Bc.selTinta : Bc.tinta;
  const tinta2 = ativo ? 'rgba(27,58,102,0.7)' : Bc.tinta2;
  return (
    <div style={{ position: 'relative', height: 168 }}>
      {/* aba e fundo da pasta */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 96, height: 24, background: tras, borderRadius: '12px 12px 0 0' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 12, bottom: 0, background: tras, borderRadius: '0 16px 16px 16px' }} />
      {/* folhas */}
      <div style={{ position: 'absolute', left: 24, right: 20, top: 28, height: 72, background: '#FAF9F6', borderRadius: 6, transform: 'rotate(2deg)' }} />
      <div style={{ position: 'absolute', left: 16, right: 28, top: 24, height: 80, background: Bc.superficie, borderRadius: 6, transform: 'rotate(-1.5deg)', padding: '12px 12px', display: 'flex', flexDirection: 'column', gap: 6, boxShadow: '0 1px 2px rgba(31,27,22,0.06)' }}>
        <span style={{ height: 4, width: '70%', borderRadius: 2, background: '#E4E1DA' }} />
        <span style={{ height: 6, width: '88%', borderRadius: 2, background: N.pastel[cor] }} />
        <span style={{ height: 4, width: '60%', borderRadius: 2, background: '#E4E1DA' }} />
      </div>
      {/* frente */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, height: 88, boxSizing: 'border-box', background: frente, borderRadius: 16,
        boxShadow: ativo ? '0 8px 24px rgba(74,134,214,0.18)' : `inset 0 1px 0 rgba(255,255,255,0.6)`, padding: '16px 16px',
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', color: tinta,
      }}>
        <div style={{ fontSize: 15, fontWeight: 500 }}>{nome}</div>
        <div style={{ fontSize: 13, color: tinta2, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{arquivos} arquivos · {grifos} grifos</div>
      </div>
    </div>
  );
}

const Brecentes = [
  { t: 'Daifuku de morango', p: 'receitas', g: 4, q: 'hoje', l: 38 },
  { t: 'Anotações sobre Tauri 2', p: 'estudos', g: 12, q: 'há 3 dias', l: 70 },
  { t: 'Clube do livro: novembro', p: 'pessoal', g: 2, q: '17 nov', l: 15 },
  { t: 'Plano de viagem pra Kyoto', p: 'pessoal', g: 6, q: '2 out', l: 50 },
  { t: 'Pão de fermentação natural', p: 'receitas', g: 9, q: '28 set', l: 100 },
];

function B_Biblioteca() {
  const colunas = '1fr 88px 56px 104px 112px';
  return (
    <NJanela fundo={Bc.pagina}>
      <div style={{ flex: 1, display: 'flex', fontFamily: Bui, color: Bc.tinta, minWidth: 0 }}>
        <B_Lateral rodape={
          <div style={{ borderTop: `1px solid ${Bc.linha}`, paddingTop: 12 }}>
            <B_Linha ico="ajustes">Ajustes</B_Linha>
            <div style={{ fontSize: 12, color: Bc.tinta3, padding: '8px 8px 0', fontVariantNumeric: 'tabular-nums' }}>53 arquivos · 140 grifos</div>
          </div>
        }>
          <B_Linha ico="livro" ativo extra={<span style={{ border: `1px solid ${Bc.linha}`, borderRadius: 4, padding: '0 4px' }}>/</span>}>Biblioteca</B_Linha>
          <B_Secao titulo="Pastas">
            <B_Linha ico="pasta" extra="14">receitas</B_Linha>
            <B_Linha ico="pasta" extra="31">estudos</B_Linha>
            <B_Linha ico="pasta" extra="8">pessoal</B_Linha>
            <B_Linha ico="mais" mudo>Adicionar pasta</B_Linha>
          </B_Secao>
          <B_Secao titulo="Tags">
            {[['cozinha', 9], ['doce', 4], ['estudo', 22], ['livros', 6], ['viagem', 3]].map(([t, n]) => (
              <B_Linha key={t} dot={N.forte[Ncores[hashNome(t) % Ncores.length]]} extra={n}>{t}</B_Linha>
            ))}
          </B_Secao>
        </B_Lateral>

        <main style={{ flex: 1, minWidth: 0, padding: '24px 32px', overflow: 'hidden' }}>
          <header style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <h1 style={{ margin: 0, fontFamily: Nserif, fontSize: 28, fontWeight: 500, lineHeight: 1.15 }}>Biblioteca</h1>
              <div style={{ fontSize: 13, color: Bc.tinta2, marginTop: 4 }}>53 arquivos em 3 pastas</div>
            </div>
            <div style={{ width: 240, height: 36, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderRadius: 8, background: Bc.superficie, boxShadow: `0 0 0 1px ${Bc.linha}`, color: Bc.tinta3, fontSize: 14 }}>
              <NIco n="busca" s={16} w={1.5} /> Buscar
            </div>
            <button style={{ height: 36, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', borderRadius: 8, border: 'none', background: Bc.tinta, color: Bc.superficie, fontFamily: Bui, fontSize: 14, fontWeight: 500, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)' }}>
              <NIco n="mais" s={16} w={1.5} /> Adicionar pasta
            </button>
          </header>

          <section style={{ marginTop: 32 }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Pastas</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <B_Pasta nome="receitas" arquivos={14} grifos={38} ativo cor="rosa" />
              <B_Pasta nome="estudos" arquivos={31} grifos={87} cor="lilas" />
              <B_Pasta nome="pessoal" arquivos={8} grifos={15} cor="verde" />
            </div>
          </section>

          <section style={{ marginTop: 40 }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Continuar lendo</div>
            <div style={{ display: 'grid', gridTemplateColumns: colunas, gap: 16, height: 32, alignItems: 'center', fontSize: 12, color: Bc.tinta3, borderBottom: `1px solid ${Bc.linha}` }}>
              <span>Arquivo</span><span>Pasta</span><span style={{ textAlign: 'right' }}>Grifos</span><span>Última leitura</span><span>Progresso</span>
            </div>
            {Brecentes.map((d) => (
              <div key={d.t} style={{ display: 'grid', gridTemplateColumns: colunas, gap: 16, height: 44, alignItems: 'center', fontSize: 14, borderBottom: `1px solid ${Bc.linha}`, fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.t}</span>
                <span style={{ color: Bc.tinta2 }}>{d.p}</span>
                <span style={{ color: Bc.tinta2, textAlign: 'right' }}>{d.g}</span>
                <span style={{ color: Bc.tinta2 }}>{d.q}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {d.l === 100
                    ? <span style={{ fontSize: 13, color: Bc.tinta2, display: 'flex', alignItems: 'center', gap: 4 }}><NIco n="check" s={14} w={1.5} /> lido</span>
                    : <><span style={{ flex: 1 }}><B_Barra pct={d.l} /></span><span style={{ fontFamily: Bmono, fontSize: 12, color: Bc.tinta3, width: 32, textAlign: 'right' }}>{d.l}%</span></>}
                </span>
              </div>
            ))}
          </section>
        </main>

        <B_Painel titulo="receitas" sub="pasta">
          <B_Bloco titulo="Leitura" primeiro>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12, fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ fontSize: 28, fontWeight: 500, lineHeight: 1 }}>9</span>
              <span style={{ fontSize: 14, color: Bc.tinta2 }}>de 14 arquivos lidos</span>
            </div>
            <B_Barra pct={64} />
          </B_Bloco>
          <B_Bloco titulo="38 grifos">
            <B_GrifosPorCor contagem={[['amarelo', 14], ['rosa', 9], ['verde', 7], ['azul', 5], ['lilas', 3]]} />
          </B_Bloco>
          <B_Bloco titulo="Propriedades">
            <B_Prop k="Caminho" v="~/notas/receitas" />
            <B_Prop k="Adicionada em" v="12/03/2026" />
            <B_Prop k="Última leitura" v="hoje" />
          </B_Bloco>
          <B_Bloco titulo="Tags nesta pasta">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <NChip nome="cozinha" /><NChip nome="doce" /><NChip nome="receita" fm /><NChip nome="viagem" />
            </div>
          </B_Bloco>
        </B_Painel>
      </div>
    </NJanela>
  );
}

function B_Leitura() {
  const sum = [['Ingredientes', 1], ['Recheio', 1, true], ['Massa de mochi', 1], ['No micro-ondas', 2], ['Na panela', 2], ['Montagem', 1], ['Dicas', 1]];
  const botao = (conteudo, ativo) => (
    <span style={{ width: 32, height: 32, borderRadius: 8, display: 'grid', placeItems: 'center', color: ativo ? Bc.tinta : Bc.tinta2, background: ativo ? Bc.elevado : 'transparent' }}>{conteudo}</span>
  );
  return (
    <NJanela fundo={Bc.pagina}>
      <div style={{ flex: 1, display: 'flex', fontFamily: Bui, color: Bc.tinta, minWidth: 0 }}>
        <B_Lateral rodape={
          <div style={{ borderTop: `1px solid ${Bc.linha}`, padding: '16px 8px 0' }}>
            <div style={{ display: 'flex', fontSize: 13, marginBottom: 8, fontVariantNumeric: 'tabular-nums' }}>
              <span>38% lido</span><div style={{ flex: 1 }} /><span style={{ color: Bc.tinta3 }}>faltam 4 min</span>
            </div>
            <B_Barra pct={38} />
          </div>
        }>
          <B_Linha ico="voltar">receitas</B_Linha>
          <B_Secao titulo="Sumário">
            {sum.map(([t, n, at]) => (
              <div key={t} style={{
                height: 32, display: 'flex', alignItems: 'center', padding: '0 8px', paddingLeft: 34 + (n - 1) * 12, borderRadius: 8, fontSize: 14,
                color: n === 2 ? Bc.tinta2 : Bc.tinta, fontWeight: at ? 500 : 400, position: 'relative',
                background: at ? Bc.superficie : 'transparent', boxShadow: at ? `0 0 0 1px ${Bc.linha}, 0 1px 2px rgba(31,27,22,0.05)` : 'none',
              }}>
                {at && <span style={{ position: 'absolute', left: 12, top: 9 }}><B_Amostra cor="rosa" l={8} a={14} /></span>}
                {t}
              </div>
            ))}
          </B_Secao>
        </B_Lateral>

        <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header style={{ height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px 0 24px' }}>
            <span style={{ color: Bc.tinta3, display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <NIco n="pasta" s={16} w={1.5} /> receitas <span>/</span>
            </span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Daifuku de morango</span>
            <div style={{ flex: 1 }} />
            {botao(<NIco n="busca" s={16} w={1.5} />)}
            {botao(<span style={{ fontFamily: Nserif, fontSize: 15 }}>Aa</span>)}
            {botao(<NIco n="painelDir" s={16} w={1.5} />, true)}
          </header>
          <div style={{ flex: 1, margin: '0 24px', background: Bc.superficie, borderRadius: '16px 16px 0 0', boxShadow: `0 0 0 1px ${Bc.linha}`, padding: '48px 48px 0', overflow: 'hidden' }}>
            <NTexto ui={Bui} tam={17.5} largura={600} selecao={<NBarraGrifo esq={-8} />} />
          </div>
        </main>

        <B_Painel titulo="Documento">
          <B_Bloco titulo="Tags" primeiro>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <NChip nome="receita" fm /><NChip nome="cozinha" /><NChip nome="doce" />
              <span style={{ height: 24, width: 28, display: 'grid', placeItems: 'center', borderRadius: 7, boxShadow: `inset 0 0 0 1px ${Bc.linha}`, color: Bc.tinta3 }}><NIco n="mais" s={14} w={1.5} /></span>
            </div>
          </B_Bloco>
          <B_Bloco titulo="3 grifos">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {Ngrifos.filter((g) => g.cor !== 'rosa').map((g) => (
                <div key={g.trecho} style={{ display: 'flex', gap: 12 }}>
                  <span style={{ marginTop: 3 }}><B_Amostra cor={g.cor} l={8} a={14} /></span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: Nserif, fontSize: 14, lineHeight: '20px' }}>{g.trecho}</div>
                    {g.nota && <div style={{ fontSize: 13, lineHeight: '20px', color: Bc.tinta2, marginTop: 4 }}>{g.nota}</div>}
                    <div style={{ fontSize: 12, color: Bc.tinta3, marginTop: 4 }}>{g.secao}{g.tags ? ` · #${g.tags.join(' #')}` : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </B_Bloco>
        </B_Painel>
      </div>
    </NJanela>
  );
}

Object.assign(window, { B_Biblioteca, B_Leitura });
