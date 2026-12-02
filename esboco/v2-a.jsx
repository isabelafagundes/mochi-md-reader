// Variante A: leitor limpo (refs 1 e 2).
// Nada de painéis fixos: o texto ocupa a tela, os controles vivem numa barra de pílulas pretas
// embaixo, e os ajustes abrem como uma central de controle.

function A_Topo() {
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 22px', zIndex: 4 }}>
      <span style={{ width: 32, height: 32, borderRadius: 99, display: 'grid', placeItems: 'center', color: N.tinta2 }}><NIco n="voltar" s={18} /></span>
      <span style={{ fontSize: 13, color: N.tinta3 }}>receitas</span>
      <span style={{ fontSize: 13, color: N.tinta3 }}>/</span>
      <span style={{ fontSize: 13, color: N.tinta, fontWeight: 500 }}>Daifuku de morango</span>
      <div style={{ flex: 1 }} />
      <NChip nome="receita" fm />
      <NChip nome="cozinha" />
      <NChip nome="doce" />
      <span style={{ color: N.tinta3, display: 'grid', placeItems: 'center', width: 26, height: 26 }}><NIco n="mais" s={15} /></span>
    </div>
  );
}

function A_Barra({ modo }) {
  const pill = { height: 46, borderRadius: 99, display: 'flex', alignItems: 'center', background: N.preto, color: '#fff', boxShadow: '0 10px 30px rgba(20,20,22,0.18)' };
  const circ = (n, ativo) => (
    <span style={{ ...pill, width: 46, justifyContent: 'center', background: ativo ? '#fff' : N.preto, color: ativo ? N.preto : '#fff', border: ativo ? `1.5px solid ${N.preto}` : 'none' }}>
      <NIco n={n} s={19} />
    </span>
  );
  return (
    <div style={{ position: 'absolute', bottom: 22, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8, zIndex: 6 }}>
      <span style={{ ...pill, padding: '0 18px 0 14px', gap: 8, fontSize: 14, fontWeight: 500 }}>
        <NIco n="relogio" s={18} /> 4 min · 38%
      </span>
      <span style={{ ...pill, padding: 4, gap: 0, fontSize: 14, fontWeight: 500 }}>
        <span style={{ padding: '9px 18px', borderRadius: 99, background: modo !== 'grifos' ? '#fff' : 'transparent', color: modo !== 'grifos' ? N.preto : '#B9B9BE' }}>Texto</span>
        <span style={{ padding: '9px 16px', borderRadius: 99, background: modo === 'grifos' ? '#fff' : 'transparent', color: modo === 'grifos' ? N.preto : '#B9B9BE', display: 'flex', gap: 6, alignItems: 'center' }}>
          Grifos <span style={{ fontSize: 11.5, opacity: 0.7 }}>4</span>
        </span>
      </span>
      {circ('busca')}
      {circ('texto', modo === 'ajustes')}
    </div>
  );
}

// Esmaece as bordas do texto (ref 2).
function A_Esmaecer() {
  const base = { position: 'absolute', left: 0, right: 0, pointerEvents: 'none', zIndex: 3 };
  return (
    <>
      <div style={{ ...base, top: 0, height: 90, background: `linear-gradient(${N.fundo} 45%, ${N.fundo}00)` }} />
      <div style={{ ...base, bottom: 0, height: 170, backdropFilter: 'blur(3px)', WebkitMaskImage: 'linear-gradient(transparent, #000 60%)', maskImage: 'linear-gradient(transparent, #000 60%)' }} />
      <div style={{ ...base, bottom: 0, height: 150, background: `linear-gradient(${N.fundo}00, ${N.fundo} 70%)` }} />
    </>
  );
}

function A_Ajustes() {
  const tile = { background: '#E9E9E6', borderRadius: 22 };
  const rot = { fontSize: 11.5, color: N.tinta3, textAlign: 'center', marginTop: 6 };
  const vert = (n, pct, label) => (
    <div>
      <div style={{ ...tile, width: 64, height: 150, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${pct}%`, background: '#D6D6D2' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, display: 'grid', placeItems: 'center', color: N.tinta }}><NIco n={n} s={22} /></div>
      </div>
      <div style={rot}>{label}</div>
    </div>
  );
  return (
    <div style={{
      position: 'absolute', right: 28, bottom: 88, width: 360, background: '#F7F7F5', borderRadius: 32, padding: 18,
      boxShadow: '0 24px 60px rgba(20,20,22,0.18), 0 0 0 1px rgba(20,20,22,0.04)', zIndex: 7,
    }}>
      <div style={{ background: N.cartao, borderRadius: 22, padding: '16px 18px', boxShadow: N.sombra, position: 'relative', overflow: 'hidden' }}>
        <div style={{ fontSize: 11.5, color: N.tinta3, marginBottom: 6 }}>Prévia</div>
        <div style={{ fontFamily: Nserif, fontSize: 15, lineHeight: 1.65, color: N.tinta }}>
          Misture a farinha e o açúcar numa tigela. <NHl cor="lilas">Cozinhe em 3 rodadas de 1 minuto</NHl>, até a massa ficar translúcida.
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0 12px', color: N.tinta3 }}><NIco n="baixo" s={18} /></div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 64px 64px', gap: 12, alignItems: 'start' }}>
        <div>
          <div style={{ ...tile, height: 52, display: 'flex', alignItems: 'center', padding: '0 6px', gap: 4 }}>
            {[['#FFFFFF', true], ['#F1E7D5'], ['#232120']].map(([c, at], i) => (
              <span key={i} style={{ flex: 1, height: 40, borderRadius: 99, display: 'grid', placeItems: 'center', background: at ? '#fff' : 'transparent', boxShadow: at ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>
                <span style={{ width: 18, height: 18, borderRadius: 99, background: c, border: '1.5px solid #C9C9C4' }} />
              </span>
            ))}
          </div>
          <div style={rot}>Tema</div>
          <div style={{ ...tile, height: 128, marginTop: 10, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: Nserif, fontSize: 26, lineHeight: 1 }}>Aa</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Literata</div>
              <div style={{ fontSize: 12, color: N.tinta3 }}>fonte e entrelinhas</div>
            </div>
          </div>
        </div>
        {vert('texto', 45, 'Tamanho')}
        {vert('largura', 60, 'Largura')}
      </div>
    </div>
  );
}

function A_Grifos() {
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', fontFamily: Nui }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 20 }}>
        <h1 style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.5, margin: 0 }}>Grifos</h1>
        <span style={{ color: N.tinta3, fontSize: 14 }}>Daifuku de morango</span>
      </div>
      {['Recheio', 'Massa de mochi'].map((sec) => (
        <div key={sec} style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 12, color: N.tinta3, marginBottom: 8 }}>{sec}</div>
          {Ngrifos.filter((g) => g.secao === sec).map((g) => (
            <div key={g.trecho} style={{ background: N.cartao, borderRadius: 18, padding: '14px 16px', marginBottom: 8, boxShadow: N.sombra, display: 'flex', gap: 12 }}>
              <span style={{ width: 4, borderRadius: 99, background: N.pastel[g.cor], flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: Nserif, fontSize: 16, lineHeight: 1.55 }}>{g.trecho}</div>
                {g.nota && <div style={{ fontSize: 13, color: N.tinta2, marginTop: 6 }}>{g.nota}</div>}
                {g.tags && <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>{g.tags.map((t) => <NChip key={t} nome={t} />)}</div>}
              </div>
              <span style={{ color: N.tinta3 }}><NIco n="pontos" s={18} /></span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function A_Leitura({ modo = 'ler' }) {
  return (
    <NJanela>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <A_Topo />
        <div style={{ padding: '70px 40px 0' }}>
          {modo === 'grifos' ? <A_Grifos /> : <NTexto tam={19} largura={640} selecao={modo === 'selecao' ? <NBarraGrifo /> : null} />}
        </div>
        <A_Esmaecer />
        {modo === 'ajustes' && <A_Ajustes />}
        <A_Barra modo={modo} />
      </div>
    </NJanela>
  );
}

Object.assign(window, { A_Leitura });
