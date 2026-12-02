// Tela de leitura e variações (barrinha de grifo, ajustes, órfão, temas).

const sumario = [
  { n: 1, t: 'Daifuku de morango' },
  { n: 2, t: 'Ingredientes' },
  { n: 2, t: 'Recheio', ativo: true },
  { n: 2, t: 'Massa de mochi' },
  { n: 3, t: 'No micro-ondas' },
  { n: 3, t: 'Na panela' },
  { n: 2, t: 'Montagem' },
  { n: 2, t: 'Dicas' },
];

function BarraTopo({ t, popup }) {
  return (
    <div style={{ flexShrink: 0, position: 'relative' }}>
      <div style={{
        height: 48, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px',
        borderBottom: `1px solid ${t.linha}`, background: t.papel,
      }}>
        <BotaoIco n="voltar" t={t} titulo="Biblioteca" />
        <div style={{ fontSize: 13.5, fontWeight: 500 }}>Daifuku de morango</div>
        <div style={{ display: 'flex', gap: 6, marginLeft: 10, alignItems: 'center' }}>
          <Washi nome="receita" tam="p" leitura />
          <Washi nome="cozinha" tam="p" />
          <Washi nome="doce" tam="p" />
          <span style={{ color: t.tinta3, display: 'grid', placeItems: 'center', width: 22, height: 22 }}><Ico n="mais" s={14} /></span>
        </div>
        <div style={{ flex: 1 }} />
        <BotaoIco n="busca" t={t} titulo="Buscar (Ctrl+F)" />
        <button style={{
          height: 32, padding: '0 10px', borderRadius: 8, border: 'none',
          background: popup === 'ajustes' ? t.papel2 : 'transparent', color: popup === 'ajustes' ? t.tinta : t.tinta2,
          fontFamily: "'Literata', serif", fontWeight: 500, fontSize: 15, cursor: 'pointer',
        }}>Aa</button>
        <BotaoIco n="painel" t={t} ativo titulo="Grifos" />
      </div>
      <div style={{ height: 2, background: 'transparent' }}>
        <div style={{ width: '38%', height: '100%', background: t.acento, opacity: 0.7 }} />
      </div>
    </div>
  );
}

function Sumario({ t }) {
  return (
    <nav style={{ width: 200, flexShrink: 0, padding: '28px 10px 20px 16px', borderRight: `1px solid ${t.linha}`, background: t.papel }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, color: t.tinta3, margin: '0 0 10px 8px' }}>Sumário</div>
      {sumario.map((s, i) => (
        <div key={i} style={{
          padding: '4px 8px', paddingLeft: 8 + (s.n - 1) * 12, fontSize: 13,
          fontWeight: s.ativo ? 600 : 400, color: s.ativo ? t.tinta : s.n === 3 ? t.tinta3 : t.tinta2,
          borderLeft: `2px solid ${s.ativo ? t.acento : 'transparent'}`, marginBottom: 1,
        }}>{s.t}</div>
      ))}
      <div style={{ marginTop: 20, padding: '0 8px', fontSize: 12, color: t.tinta3, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Ico n="relogio" s={13} /> 38% · faltam 4 min
      </div>
    </nav>
  );
}

function Texto({ t, fonte = 'literata', popup, orfao }) {
  const f = fontes[fonte].css;
  const p = { margin: '0 0 1.1em' };
  const h2 = { fontSize: 23, margin: '1.3em 0 0.4em', fontWeight: 600 };
  return (
    <article style={{ fontFamily: f, fontSize: 17.5, lineHeight: 1.75, maxWidth: 640, margin: '0 auto', padding: '40px 32px 80px', color: t.tinta, position: 'relative' }}>
      <h1 style={{ fontSize: 34, lineHeight: 1.2, margin: '0 0 6px', fontWeight: 600 }}>Daifuku de morango</h1>
      <p style={{ ...p, color: t.tinta3, fontSize: 14, fontFamily: ui }}>Rende 8 unidades · 40 minutos</p>

      <h2 style={h2}>Recheio</h2>
      <p style={p}>
        Lave os morangos e seque muito bem, porque <Hl t={t} cor="amarelo">qualquer umidade faz a massa escorregar na hora de fechar</Hl>.
        Tire as folhas e envolva cada um numa bolinha de anko, deixando a ponta vermelha aparecendo.
      </p>

      {orfao ? (
        <p style={p}>Se a pasta de feijão estiver mole, leve à geladeira por meia hora antes de modelar.</p>
      ) : (
        <p style={p}>
          {popup === 'grifo' ? (
            <span style={{ position: 'relative' }}>
              <span style={{ background: t === temas.escuro ? '#3F4E6B' : '#CFE0FA' }}>
                A pasta de feijão (anko) precisa estar firme
              </span>
              <BarraGrifo t={t} />
            </span>
          ) : (
            <Hl t={t} cor="rosa">A pasta de feijão (anko) precisa estar firme</Hl>
          )}
          . Se estiver mole, leve à geladeira por meia hora antes de modelar.
        </p>
      )}

      <h2 style={h2}>Massa de mochi</h2>
      <ul style={{ ...p, paddingLeft: 22 }}>
        <li>100 g de farinha de arroz glutinoso (<i>shiratamako</i>)</li>
        <li>40 g de açúcar</li>
        <li><Hl t={t} cor="verde" nota>150 ml de água, adicionada aos poucos</Hl></li>
        <li>Amido de milho pra polvilhar</li>
      </ul>
      <p style={p}>
        Misture a farinha e o açúcar numa tigela que vá ao micro-ondas. <Hl t={t} cor="lilas">Cozinhe em 3 rodadas de 1 minuto, mexendo bem entre elas</Hl>,
        até a massa ficar translúcida e elástica.
      </p>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace", fontSize: 13.5, lineHeight: 1.6, background: t.papel2,
        borderRadius: 6, padding: '12px 16px', color: t.tinta2,
      }}>
        - [x] massa translúcida<br />
        - [ ] massa solta da tigela
      </div>
    </article>
  );
}

function BarraGrifo({ t }) {
  return (
    <span style={{
      position: 'absolute', left: 40, bottom: '100%', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4,
      background: t.cartao, border: `1px solid ${t.linha}`, borderRadius: 10, padding: '6px 8px',
      boxShadow: '0 8px 24px rgba(46,42,39,0.14)', fontFamily: ui, lineHeight: 1, whiteSpace: 'nowrap', zIndex: 5,
    }}>
      {canetas.map((c, i) => (
        <span key={c} style={{
          display: 'flex', alignItems: 'center', gap: 4, padding: '5px 6px', borderRadius: 6,
          background: i === 1 ? t.papel2 : 'transparent',
        }}>
          <span style={{ width: 16, height: 16, borderRadius: 4, background: t.hl[c] }} />
          <span style={{ fontSize: 10.5, color: t.tinta3, fontFamily: "'JetBrains Mono', monospace" }}>{i + 1}</span>
        </span>
      ))}
      <span style={{ width: 1, height: 20, background: t.linha, margin: '0 4px' }} />
      <span style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 7px', color: t.tinta2, fontSize: 12.5 }}>
        <Ico n="tag" s={15} /> Tag
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 7px', color: t.tinta2, fontSize: 12.5 }}>
        <Ico n="nota" s={15} /> Nota
      </span>
    </span>
  );
}

function CartaoGrifo({ t, cor, trecho, tags = [], nota, orfao }) {
  return (
    <div style={{ padding: '12px 0', borderBottom: `1px solid ${t.linha}`, display: 'flex', gap: 10 }}>
      <span style={{ width: 3, borderRadius: 2, background: orfao ? t.linha : t.hl[cor], flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {orfao && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 500, color: '#A0703A', marginBottom: 5 }}>
            <Ico n="alerta" s={13} c="#A0703A" /> Trecho não encontrado
          </div>
        )}
        <div style={{
          fontFamily: "'Literata', serif", fontSize: 13.5, lineHeight: 1.55, color: orfao ? t.tinta3 : t.tinta,
        }}>
          {trecho}
        </div>
        {nota && <div style={{ fontSize: 12.5, color: t.tinta2, marginTop: 6, lineHeight: 1.5 }}>{nota}</div>}
        {tags.length > 0 && <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>{tags.map((tg) => <Washi key={tg} nome={tg} tam="p" />)}</div>}
        {orfao && (
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            <button style={botaoPequeno(t, true)}><Ico n="lixo" s={13} /> Apagar</button>
            <button style={botaoPequeno(t)}>Manter</button>
          </div>
        )}
      </div>
    </div>
  );
}

function botaoPequeno(t, forte) {
  return {
    display: 'flex', alignItems: 'center', gap: 4, fontFamily: ui, fontSize: 12, fontWeight: 500, cursor: 'pointer',
    padding: '4px 9px', borderRadius: 6, border: `1px solid ${t.linha}`,
    background: forte ? t.cartao : 'transparent', color: forte ? t.acento : t.tinta2,
  };
}

function PainelGrifos({ t, orfao, novo }) {
  return (
    <aside style={{ width: 290, flexShrink: 0, borderLeft: `1px solid ${t.linha}`, background: t.papel2, padding: '22px 18px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontWeight: 600, fontSize: 13.5 }}>Grifos</span>
        <span style={{ fontSize: 12, color: t.tinta3 }}>{novo ? 3 : 4}</span>
        <div style={{ flex: 1 }} />
        <span style={{ display: 'flex', gap: 3 }}>
          {canetas.map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: 3, background: t.hl[c] }} />)}
        </span>
      </div>
      {orfao && <CartaoGrifo t={t} orfao cor="rosa" trecho="A pasta de feijão (anko) precisa estar firme" tags={['importante']} />}
      <CartaoGrifo t={t} cor="amarelo" trecho="qualquer umidade faz a massa escorregar na hora de fechar" />
      {!orfao && !novo && <CartaoGrifo t={t} cor="rosa" trecho="A pasta de feijão (anko) precisa estar firme" tags={['importante']} />}
      <CartaoGrifo t={t} cor="verde" trecho="150 ml de água, adicionada aos poucos" nota="Da última vez coloquei tudo de uma vez e empelotou." tags={['dica']} />
      <CartaoGrifo t={t} cor="lilas" trecho="Cozinhe em 3 rodadas de 1 minuto, mexendo bem entre elas" />
    </aside>
  );
}

function Toast({ t }) {
  return (
    <div style={{
      position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 10,
      background: t.tinta, color: t.papel, borderRadius: 8, padding: '9px 14px', fontSize: 13,
      boxShadow: '0 8px 24px rgba(0,0,0,0.16)', zIndex: 10, whiteSpace: 'nowrap',
    }}>
      <Ico n="recarregar" s={15} /> Arquivo atualizado. 1 grifo não foi encontrado.
      <span style={{ textDecoration: 'underline', marginLeft: 4, opacity: 0.85 }}>Ver</span>
    </div>
  );
}

function Ajustes({ t }) {
  const linha = { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 };
  const rot = { width: 84, fontSize: 12.5, color: t.tinta2 };
  const trilho = (pct) => (
    <div style={{ flex: 1, height: 4, borderRadius: 99, background: t.linha, position: 'relative' }}>
      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: t.tinta2 }} />
      <div style={{
        position: 'absolute', left: `${pct}%`, top: '50%', width: 14, height: 14, transform: 'translate(-50%,-50%)',
        background: t.cartao, borderRadius: 99, border: `1.5px solid ${t.tinta2}`,
      }} />
    </div>
  );
  const seg = (ops, ativo) => (
    <div style={{ flex: 1, display: 'flex', border: `1px solid ${t.linha}`, borderRadius: 7, overflow: 'hidden' }}>
      {ops.map((o, i) => (
        <span key={o} style={{
          flex: 1, textAlign: 'center', padding: '5px 0', fontSize: 12.5,
          background: i === ativo ? t.papel2 : 'transparent', color: i === ativo ? t.tinta : t.tinta2,
          borderLeft: i ? `1px solid ${t.linha}` : 'none', fontWeight: i === ativo ? 500 : 400,
        }}>{o}</span>
      ))}
    </div>
  );
  return (
    <div style={{
      position: 'absolute', top: 6, right: 48, width: 360, background: t.cartao, borderRadius: 10, padding: '18px 20px',
      border: `1px solid ${t.linha}`, boxShadow: '0 12px 36px rgba(46,42,39,0.14)', zIndex: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 16 }}>
        <span style={{ fontWeight: 600, fontSize: 13.5 }}>Leitura</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 11.5, color: t.tinta3 }}>vale pra todos os arquivos</span>
      </div>
      <div style={linha}>
        <span style={rot}>Tamanho</span>
        <span style={{ fontSize: 11, color: t.tinta3 }}>A</span>
        {trilho(45)}
        <span style={{ fontSize: 17, color: t.tinta3 }}>A</span>
      </div>
      <div style={linha}>
        <span style={rot}>Largura</span>
        {trilho(60)}
        <span style={{ fontSize: 11.5, color: t.tinta3, width: 40, textAlign: 'right', fontFamily: "'JetBrains Mono', monospace" }}>68ch</span>
      </div>
      <div style={linha}>
        <span style={rot}>Entrelinhas</span>
        {seg(['justa', 'média', 'arejada'], 1)}
      </div>
      <div style={{ ...rot, width: 'auto', margin: '4px 0 8px' }}>Fonte</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 16 }}>
        {Object.entries(fontes).map(([k, f]) => (
          <div key={k} style={{
            borderRadius: 7, padding: '9px 4px 7px', textAlign: 'center',
            border: `1px solid ${k === 'literata' ? t.tinta2 : t.linha}`, background: k === 'literata' ? t.papel2 : 'transparent',
          }}>
            <div style={{ fontFamily: f.css, fontSize: 20, lineHeight: 1.1 }}>Aa</div>
            <div style={{ fontSize: 10.5, color: t.tinta2, marginTop: 4 }}>{f.nome}</div>
          </div>
        ))}
      </div>
      <div style={{ ...rot, width: 'auto', marginBottom: 8 }}>Tema</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {Object.entries(temas).map(([k, tm]) => (
          <div key={k} style={{
            borderRadius: 7, padding: '9px 10px', background: tm.papel, border: `1px solid ${k === 'claro' ? t.tinta2 : t.linha}`,
            color: tm.tinta, fontSize: 12,
          }}>
            <div style={{ height: 4, width: '80%', borderRadius: 2, background: tm.tinta3, opacity: 0.5, marginBottom: 4 }} />
            <div style={{ height: 4, width: '55%', borderRadius: 2, background: tm.hl.amarelo, marginBottom: 7 }} />
            {tm.nome}
          </div>
        ))}
      </div>
    </div>
  );
}

function Leitura({ tema = 'claro', popup = null, orfao = false, fonte = 'literata' }) {
  const t = temas[tema];
  return (
    <Janela t={t} titulo="daifuku-de-morango.md">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <BarraTopo t={t} popup={popup} />
        <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
          <Sumario t={t} />
          <div style={{ flex: 1, overflow: 'hidden', background: t.papel, position: 'relative' }}>
            <Texto t={t} fonte={fonte} popup={popup} orfao={orfao} />
          </div>
          <PainelGrifos t={t} orfao={orfao} novo={popup === 'grifo'} />
          {popup === 'ajustes' && <Ajustes t={t} />}
          {orfao && <Toast t={t} />}
        </div>
      </div>
    </Janela>
  );
}

Object.assign(window, { Leitura });
