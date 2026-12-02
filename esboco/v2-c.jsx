// Variante C: pastel (ref 4).
// Barra lateral com fundo levemente esverdeado, conteúdo num cartão branco grande,
// filtros em pílulas e grifos como blocos pastel, no estilo dos eventos de uma agenda.

function C_Lateral({ children }) {
  return (
    <aside style={{ width: 248, flexShrink: 0, padding: '8px 18px 18px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 26 }}>
        <NMarca s={34} />
        <div style={{ flex: 1 }} />
        <span style={{ color: N.tinta2 }}><NIco n="painel" s={19} /></span>
      </div>
      {children}
    </aside>
  );
}

function C_Rotulo({ children }) {
  return <div style={{ fontSize: 12.5, color: N.tinta3, margin: '0 4px 8px' }}>{children}</div>;
}

function C_Item({ ico, children, ativo, extra, dot }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 11, padding: '8px 14px', borderRadius: 99, fontSize: 13.5, marginBottom: 3,
      background: ativo ? N.cartao : 'transparent', boxShadow: ativo ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', fontWeight: ativo ? 500 : 400,
    }}>
      {ico && <NIco n={ico} s={17} />}
      {dot && <span style={{ width: 7, height: 7, borderRadius: 99, background: dot, margin: '0 5px' }} />}
      <span style={{ flex: 1 }}>{children}</span>
      {extra}
    </div>
  );
}

function C_Pilula({ children, ativo }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 99, fontSize: 13, whiteSpace: 'nowrap',
      background: ativo ? N.preto : '#EFEFEC', color: ativo ? '#fff' : N.tinta2, fontWeight: ativo ? 500 : 400,
    }}>
      {ativo && <span style={{ width: 15, height: 15, borderRadius: 99, background: '#fff', color: N.preto, display: 'grid', placeItems: 'center' }}><NIco n="check" s={11} w={2.4} /></span>}
      {children}
    </span>
  );
}

function C_Migalha({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: `1px solid ${N.linha}`, borderRadius: 14, padding: '12px 16px', fontSize: 13.5 }}>
      {children}
    </div>
  );
}

function C_Shell({ lateral, children }) {
  return (
    <NJanela fundo="linear-gradient(165deg, #DDEAE7 0%, #EEF1EF 38%, #F4F4F2 70%)">
      <C_Lateral>{lateral}</C_Lateral>
      <main style={{ flex: 1, background: N.cartao, borderRadius: '22px 0 0 0', boxShadow: '0 0 0 1px rgba(0,0,0,0.03), -6px 0 24px rgba(0,0,0,0.03)', padding: '14px 18px 0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {children}
      </main>
    </NJanela>
  );
}

function C_Bloco({ g, top }) {
  return (
    <div style={{ position: 'absolute', left: 14, right: 14, top, background: N.pastel[g.cor], borderRadius: 10, padding: '10px 12px' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ fontSize: 13, lineHeight: 1.4, color: N.tinta, flex: 1 }}>{g.trecho}</div>
        <span style={{ color: N.tinta2 }}><NIco n="pontos" s={16} /></span>
      </div>
      <div style={{ fontSize: 12, color: 'rgba(23,23,26,0.5)', marginTop: 4 }}>{g.secao}</div>
      {(g.nota || g.tags) && (
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          {g.nota && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#fff', borderRadius: 99, padding: '3px 9px 3px 5px', fontSize: 11.5 }}>
              <span style={{ width: 13, height: 13, borderRadius: 99, background: N.forte[g.cor], color: '#fff', display: 'grid', placeItems: 'center' }}><NIco n="check" s={9} w={3} /></span>
              com nota
            </span>
          )}
          {g.tags && g.tags.map((t) => <span key={t} style={{ background: 'rgba(255,255,255,0.6)', borderRadius: 99, padding: '3px 9px', fontSize: 11.5 }}>#{t}</span>)}
        </div>
      )}
    </div>
  );
}

function C_Leitura() {
  const sum = [['Ingredientes'], ['Recheio', true], ['Massa de mochi'], ['Montagem'], ['Dicas']];
  return (
    <C_Shell lateral={
      <>
        <C_Rotulo>Sumário</C_Rotulo>
        {sum.map(([t, at], i) => (
          <React.Fragment key={t}>
            <C_Item ativo={at} extra={<span style={{ fontSize: 11.5, color: N.tinta3 }}>{i + 1}</span>}>{t}</C_Item>
            {at && (
              <div style={{ display: 'flex', alignItems: 'center', margin: '4px 0 6px' }}>
                <span style={{ background: N.preto, color: '#fff', borderRadius: 99, padding: '3px 9px', fontSize: 11.5, fontWeight: 500 }}>38%</span>
                <span style={{ flex: 1, height: 2, background: N.preto }} />
              </div>
            )}
          </React.Fragment>
        ))}
        <div style={{ height: 22 }} />
        <C_Rotulo>Tags do documento</C_Rotulo>
        <C_Item dot={N.forte.verde} extra={<span style={{ fontSize: 11, color: N.tinta3 }}>frontmatter</span>}>receita</C_Item>
        <C_Item dot={N.forte.azul}>cozinha</C_Item>
        <C_Item dot={N.forte.rosa}>doce</C_Item>
        <C_Item ico="mais"><span style={{ color: N.tinta2 }}>Adicionar tag</span></C_Item>
        <div style={{ flex: 1 }} />
        <C_Item ico="ajustes">Ajustes de leitura</C_Item>
      </>
    }>
      <C_Migalha>
        <span style={{ color: N.tinta3 }}>receitas</span>
        <NIco n="seta" s={14} c={N.tinta3} />
        <NIco n="livro" s={16} /> <span style={{ fontWeight: 500 }}>Daifuku de morango</span>
        <div style={{ flex: 1 }} />
        <span style={{ color: N.tinta2, display: 'flex', gap: 14, alignItems: 'center' }}><NIco n="busca" s={17} /><span style={{ fontFamily: Nserif, fontSize: 15 }}>Aa</span></span>
      </C_Migalha>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '18px 8px 14px' }}>
        <span style={{ fontSize: 13, color: N.tinta3, marginRight: 6 }}>Grifos</span>
        <C_Pilula ativo>Todos</C_Pilula>
        <C_Pilula>Amarelo</C_Pilula>
        <C_Pilula>Rosa</C_Pilula>
        <C_Pilula>Verde</C_Pilula>
        <C_Pilula>Lilás</C_Pilula>
        <span style={{ fontSize: 13, color: N.tinta3, marginLeft: 6 }}>com nota</span>
      </div>

      <div style={{ flex: 1, display: 'flex', borderTop: `1px solid ${N.linha}`, minHeight: 0 }}>
        <div style={{ flex: 1, padding: '30px 40px 0', overflow: 'hidden' }}>
          <NTexto tam={17.5} largura={560} />
        </div>
        <div style={{ width: 290, borderLeft: `1px solid ${N.linha}`, position: 'relative', background: 'repeating-linear-gradient(#fff 0 79px, #F3F3F0 79px 80px)' }}>
          <C_Bloco g={Ngrifos[0]} top={140} />
          <C_Bloco g={Ngrifos[1]} top={222} />
          <C_Bloco g={Ngrifos[2]} top={362} />
          <C_Bloco g={Ngrifos[3]} top={470} />
          <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 8 }}>
            {Ncores.map((c) => (
              <span key={c} style={{ width: 38, height: 38, borderRadius: 99, background: N.pastel[c], display: 'grid', placeItems: 'center', color: N.tinta, boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
                <NIco n="grifo" s={16} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </C_Shell>
  );
}

function C_Biblioteca() {
  const docs = [
    { t: 'Daifuku de morango', p: 'receitas', cor: 'rosa', g: 4, l: '38%' },
    { t: 'Pão de fermentação natural', p: 'receitas', cor: 'amarelo', g: 9, lido: true },
    { t: 'Anotações sobre Tauri 2', p: 'estudos', cor: 'lilas', g: 12, l: '70%' },
    { t: 'Clube do livro: novembro', p: 'pessoal', cor: 'azul', g: 2, l: '15%' },
    { t: 'Plano de viagem pra Kyoto', p: 'pessoal', cor: 'verde', g: 6, l: '50%' },
    { t: 'README do orquestrador', p: 'estudos', cor: null, g: 0, l: 'não aberto' },
  ];
  return (
    <C_Shell lateral={
      <>
        <C_Rotulo>Biblioteca</C_Rotulo>
        <C_Item ico="casa" ativo extra={<span style={{ fontSize: 11, color: N.tinta3, border: `1px solid ${N.linha}`, borderRadius: 5, padding: '0 5px' }}>/</span>}>Início</C_Item>
        <C_Item ico="pasta" extra={<span style={{ fontSize: 12, color: N.tinta3 }}>14</span>}>receitas</C_Item>
        <C_Item ico="pasta" extra={<span style={{ fontSize: 12, color: N.tinta3 }}>31</span>}>estudos</C_Item>
        <C_Item ico="pasta" extra={<span style={{ fontSize: 12, color: N.tinta3 }}>8</span>}>pessoal</C_Item>
        <C_Item ico="mais"><span style={{ color: N.tinta2 }}>Adicionar pasta</span></C_Item>
        <div style={{ height: 22 }} />
        <C_Rotulo>Tags</C_Rotulo>
        {['cozinha', 'doce', 'estudo', 'livros', 'viagem'].map((t) => (
          <C_Item key={t} dot={N.forte[Ncores[hashNome(t) % Ncores.length]]}>{t}</C_Item>
        ))}
        <div style={{ flex: 1 }} />
        <C_Item ico="ajustes">Ajustes</C_Item>
      </>
    }>
      <C_Migalha>
        <span style={{ color: N.tinta3 }}>Mochi</span>
        <NIco n="seta" s={14} c={N.tinta3} />
        <NIco n="relogio" s={16} /> <span style={{ fontWeight: 500 }}>Recentes</span>
        <div style={{ flex: 1 }} />
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: N.tinta3, fontSize: 13, width: 220, background: '#F5F5F3', borderRadius: 99, padding: '6px 12px' }}><NIco n="busca" s={15} /> Buscar</span>
      </C_Migalha>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '26px 18px 22px' }}>
        <h1 style={{ margin: '0 16px 0 0', fontSize: 28, fontWeight: 500, letterSpacing: -0.6 }}>Continuar lendo</h1>
        <C_Pilula ativo>Todas</C_Pilula>
        <C_Pilula>cozinha</C_Pilula>
        <C_Pilula>doce</C_Pilula>
        <C_Pilula>estudo</C_Pilula>
        <C_Pilula>livros</C_Pilula>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, padding: '0 18px' }}>
        {docs.map((d) => (
          <div key={d.t} style={{
            background: d.cor ? N.pastel[d.cor] : '#F5F5F3', borderRadius: 14, padding: '14px 16px', height: 128,
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ display: 'flex' }}>
              <div style={{ fontSize: 15, fontWeight: 500, flex: 1 }}>{d.t}</div>
              <span style={{ color: N.tinta2 }}><NIco n="pontos" s={16} /></span>
            </div>
            <div style={{ fontSize: 12.5, color: 'rgba(23,23,26,0.5)', marginTop: 3 }}>{d.p} · {d.g} grifos</div>
            <div style={{ flex: 1 }} />
            <div>
              {d.lido ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#fff', borderRadius: 99, padding: '3px 10px 3px 5px', fontSize: 12 }}>
                  <span style={{ width: 14, height: 14, borderRadius: 99, background: N.forte.verde, color: '#fff', display: 'grid', placeItems: 'center' }}><NIco n="check" s={9} w={3} /></span>
                  Lido
                </span>
              ) : (
                <span style={{ background: 'rgba(255,255,255,0.65)', borderRadius: 99, padding: '3px 10px', fontSize: 12, color: N.tinta2 }}>{d.l}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </C_Shell>
  );
}

Object.assign(window, { C_Leitura, C_Biblioteca });
