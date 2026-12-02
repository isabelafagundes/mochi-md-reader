// Base visual das variantes novas (A, B, C), tirada das referências:
// neutros claros, pílulas pretas como ação principal, pastéis só no conteúdo.
// Tudo aqui tem prefixo N pra não colidir com os globais da versão anterior.

const N = {
  fundo: '#F4F4F2', cartao: '#FFFFFF', linha: '#E7E7E4', suave: '#EFEFEC',
  tinta: '#17171A', tinta2: '#5E5E66', tinta3: '#9C9CA3', preto: '#141416',
  pastel: { amarelo: '#FBE6AE', rosa: '#F8D2DB', verde: '#CDEDD8', azul: '#D2E5FA', lilas: '#E1D9FA' },
  forte: { amarelo: '#D9A12B', rosa: '#D9667F', verde: '#3C9F63', azul: '#4A86D6', lilas: '#8268D6' },
  sombra: '0 1px 2px rgba(20,20,22,0.04), 0 8px 28px rgba(20,20,22,0.06)',
};
const Nui = "'Inter', system-ui, sans-serif";
const Nserif = "'Literata', serif";
const Ncores = ['amarelo', 'rosa', 'verde', 'azul', 'lilas'];

const Ncaminhos = {
  casa: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />,
  pasta: <path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />,
  tag: <><path d="M3 12V4h8l9 9-8 8z" /><circle cx="7.5" cy="8" r="1.3" /></>,
  grifo: <><path d="m14 4 6 6-9 9H5v-6z" /><path d="M4 21h16" /></>,
  busca: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  ajustes: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  relogio: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  sol: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  texto: <><path d="M4 6V4h10v2M9 4v16M7 20h4" /><path d="M15 12v-1h6v1M18 11v9M17 20h2" /></>,
  voltar: <path d="m15 18-6-6 6-6" />,
  seta: <path d="m9 18 6-6-6-6" />,
  mais: <path d="M12 5v14M5 12h14" />,
  nota: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4" /></>,
  painel: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></>,
  painelDir: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M15 4v16" /></>,
  pontos: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  filtro: <path d="M4 6h16M7 12h10M10 18h4" />,
  largura: <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />,
  linhas: <path d="M4 6h16M4 12h16M4 18h16" />,
  lista: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  baixo: <path d="m6 9 6 6 6-6" />,
  livro: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5" /></>,
};

function NIco({ n, s = 18, c = 'currentColor', w = 1.6 }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w}
      strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      {Ncaminhos[n]}
    </svg>
  );
}

// Tag como chip com bolinha colorida (ref 3). A cor vem do nome.
function NChip({ nome, fm, ativo }) {
  const cor = N.forte[Ncores[hashNome(nome) % Ncores.length]];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 9px', borderRadius: 7,
      fontSize: 12, fontFamily: Nui, whiteSpace: 'nowrap', color: ativo ? '#fff' : N.tinta2,
      background: ativo ? N.preto : fm ? 'transparent' : N.cartao,
      border: `1px ${fm ? 'dashed' : 'solid'} ${ativo ? N.preto : N.linha}`,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 99, background: cor }} />
      {nome}
    </span>
  );
}

// Grifo chapado em pastel, cantos levemente arredondados.
function NHl({ cor = 'amarelo', children, nota, escuro }) {
  const bg = escuro ? N.forte[cor] + '55' : N.pastel[cor];
  return (
    <span>
      <mark style={{
        color: 'inherit', background: bg, borderRadius: 4, padding: '0.05em 0.12em', margin: '0 -0.12em',
        boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
      }}>{children}</mark>
      {nota && <span style={{ display: 'inline-block', width: 5, height: 5, borderRadius: 99, background: N.forte[cor], marginLeft: 3, verticalAlign: 'super' }} />}
    </span>
  );
}

function NJanela({ fundo = N.fundo, children, escuro }) {
  return (
    <div style={{
      width: '100%', height: '100%', background: fundo, color: escuro ? '#EDEDEA' : N.tinta, display: 'flex',
      flexDirection: 'column', fontFamily: Nui, overflow: 'hidden', position: 'relative',
    }}>
      <div style={{ height: 30, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 12px', gap: 7 }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 10, height: 10, borderRadius: 99, background: escuro ? '#3A3A3E' : '#DADAD6' }} />)}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', position: 'relative' }}>{children}</div>
    </div>
  );
}

function NMarca({ s = 28 }) {
  return (
    <span style={{
      width: s, height: s, borderRadius: s * 0.3, background: N.preto, color: '#fff', display: 'grid', placeItems: 'center',
      fontFamily: Nserif, fontSize: s * 0.6, fontWeight: 500, lineHeight: 1, position: 'relative', overflow: 'hidden', flexShrink: 0,
    }}>
      <span style={{ position: 'absolute', left: '18%', right: '18%', bottom: '24%', height: '18%', background: N.pastel.rosa, borderRadius: 2, opacity: 0.9 }} />
      <span style={{ position: 'relative', marginTop: -s * 0.08 }}>m</span>
    </span>
  );
}

function NBotao({ children, preto, ico, style }) {
  return (
    <button style={{
      display: 'inline-flex', alignItems: 'center', gap: 7, fontFamily: Nui, fontSize: 13, fontWeight: 500,
      padding: '8px 14px', borderRadius: 10, cursor: 'pointer', whiteSpace: 'nowrap',
      background: preto ? N.preto : N.cartao, color: preto ? '#fff' : N.tinta,
      border: preto ? 'none' : `1px solid ${N.linha}`, boxShadow: preto ? 'inset 0 1px 0 rgba(255,255,255,0.12)' : '0 1px 2px rgba(0,0,0,0.04)',
      ...style,
    }}>
      {ico && <NIco n={ico} s={15} />}{children}
    </button>
  );
}

// O texto de exemplo, compartilhado pelas três variantes.
function NTexto({ fonte = Nserif, tam = 18, largura = 620, selecao, escuro, ui = Nui }) {
  const p = { margin: '0 0 1.05em' };
  const h2 = { fontFamily: ui, fontSize: 21, fontWeight: 600, margin: '1.4em 0 0.5em', letterSpacing: ui === Nui ? -0.2 : 0 };
  return (
    <article style={{ fontFamily: fonte, fontSize: tam, lineHeight: 1.72, maxWidth: largura, margin: '0 auto', position: 'relative' }}>
      <h1 style={{ fontFamily: ui, fontSize: 34, fontWeight: 600, letterSpacing: ui === Nui ? -0.6 : -0.4, lineHeight: 1.15, margin: '0 0 6px' }}>Daifuku de morango</h1>
      <p style={{ ...p, fontFamily: ui, fontSize: 13.5, color: N.tinta3 }}>Rende 8 unidades · 40 minutos</p>
      <h2 style={h2}>Recheio</h2>
      <p style={p}>
        Lave os morangos e seque muito bem, porque <NHl escuro={escuro} cor="amarelo">qualquer umidade faz a massa escorregar na hora de fechar</NHl>.
        Tire as folhas e envolva cada um numa bolinha de anko, deixando a ponta vermelha aparecendo.
      </p>
      <p style={{ ...p, position: 'relative' }}>
        {selecao ? (
          <span style={{ position: 'relative' }}>
            <span style={{ background: escuro ? '#3B4A66' : '#CFE1FF' }}>A pasta de feijão (anko) precisa estar firme</span>
            {selecao}
          </span>
        ) : (
          <NHl escuro={escuro} cor="rosa">A pasta de feijão (anko) precisa estar firme</NHl>
        )}
        . Se estiver mole, leve à geladeira por meia hora antes de modelar.
      </p>
      <h2 style={h2}>Massa de mochi</h2>
      <ul style={{ ...p, paddingLeft: 22 }}>
        <li>100 g de farinha de arroz glutinoso (<i>shiratamako</i>)</li>
        <li>40 g de açúcar</li>
        <li><NHl escuro={escuro} cor="verde" nota>150 ml de água, adicionada aos poucos</NHl></li>
        <li>Amido de milho pra polvilhar</li>
      </ul>
      <p style={p}>
        Misture a farinha e o açúcar numa tigela que vá ao micro-ondas. <NHl escuro={escuro} cor="lilas">Cozinhe em 3 rodadas de 1 minuto, mexendo bem entre elas</NHl>,
        até a massa ficar translúcida e elástica. Polvilhe a bancada com amido antes de despejar a massa.
      </p>
      <p style={p}>
        Divida em 8 partes iguais. Abra cada uma com a palma da mão, coloque o morango no centro e feche puxando as bordas pra cima.
      </p>
    </article>
  );
}

// Barra de grifo em pílula preta (refs 1 e 2).
function NBarraGrifo({ abaixo, esq = 30 }) {
  return (
    <span style={{
      position: 'absolute', left: esq, [abaixo ? 'top' : 'bottom']: '100%', [abaixo ? 'marginTop' : 'marginBottom']: 12,
      display: 'flex', alignItems: 'center', gap: 6, background: N.preto, borderRadius: 99, padding: '7px 8px 7px 10px',
      boxShadow: '0 10px 30px rgba(20,20,22,0.25)', fontFamily: Nui, lineHeight: 1, whiteSpace: 'nowrap', zIndex: 5,
    }}>
      {Ncores.map((c, i) => (
        <span key={c} style={{
          width: 22, height: 22, borderRadius: 99, background: N.pastel[c], display: 'grid', placeItems: 'center',
          fontSize: 10, fontWeight: 600, color: 'rgba(20,20,22,0.55)', boxShadow: i === 1 ? '0 0 0 2px #141416, 0 0 0 3.5px #fff' : 'none',
        }}>{i + 1}</span>
      ))}
      <span style={{ width: 1, height: 18, background: '#3A3A3E', margin: '0 4px' }} />
      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#fff', fontSize: 12.5, padding: '4px 6px' }}><NIco n="tag" s={15} /> Tag</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#fff', fontSize: 12.5, padding: '4px 10px 4px 6px', background: '#2A2A2E', borderRadius: 99 }}><NIco n="nota" s={15} /> Nota</span>
    </span>
  );
}

const Ngrifos = [
  { cor: 'amarelo', secao: 'Recheio', trecho: 'qualquer umidade faz a massa escorregar na hora de fechar' },
  { cor: 'rosa', secao: 'Recheio', trecho: 'A pasta de feijão (anko) precisa estar firme', tags: ['importante'] },
  { cor: 'verde', secao: 'Massa de mochi', trecho: '150 ml de água, adicionada aos poucos', nota: 'Da última vez coloquei tudo de uma vez e empelotou.', tags: ['dica'] },
  { cor: 'lilas', secao: 'Massa de mochi', trecho: 'Cozinhe em 3 rodadas de 1 minuto, mexendo bem entre elas' },
];

Object.assign(window, { N, Nui, Nserif, Ncores, NIco, NChip, NHl, NJanela, NMarca, NBotao, NTexto, NBarraGrifo, Ngrifos });
