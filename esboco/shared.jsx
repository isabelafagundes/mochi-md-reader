// Tokens, ícones e peças compartilhadas do esboço do Mochi.

const temas = {
  claro: {
    nome: 'Claro',
    papel: '#F8F5EF', papel2: '#F1ECE3', cartao: '#FFFEFB', linha: '#E4DDD2',
    tinta: '#2E2A27', tinta2: '#68605A', tinta3: '#9B928A',
    acento: '#A85D69', acentoSuave: '#F2E4E3', barra: '#F1ECE3',
    hl: { amarelo: '#F9E08A', rosa: '#F3C6CC', verde: '#CBE3BB', azul: '#C6DBEC', lilas: '#DAD0EC' },
  },
  sepia: {
    nome: 'Sépia',
    papel: '#F1E7D5', papel2: '#E9DDC7', cartao: '#F6EEDF', linha: '#D9C9AD',
    tinta: '#3B3025', tinta2: '#6E5F4F', tinta3: '#9B8A76',
    acento: '#A15A5F', acentoSuave: '#EBD5CB', barra: '#E9DDC7',
    hl: { amarelo: '#F4D676', rosa: '#EDBBBE', verde: '#C3D9A8', azul: '#BCD2E2', lilas: '#D2C4E2' },
  },
  escuro: {
    nome: 'Escuro',
    papel: '#232120', papel2: '#1C1A19', cartao: '#2B2927', linha: '#3A3634',
    tinta: '#ECE6DF', tinta2: '#B5ADA5', tinta3: '#7F7770',
    acento: '#D99AA3', acentoSuave: '#3A2E2F', barra: '#1C1A19',
    hl: { amarelo: '#6E5E24', rosa: '#6E3F48', verde: '#3F5A35', azul: '#344D63', lilas: '#4E4369' },
  },
};

const ui = "'Inter', system-ui, sans-serif";
const fontes = {
  literata: { nome: 'Literata', css: "'Literata', serif" },
  nunito: { nome: 'Nunito', css: "'Nunito', sans-serif" },
  atkinson: { nome: 'Atkinson', css: "'Atkinson Hyperlegible', sans-serif" },
  mono: { nome: 'JetBrains Mono', css: "'JetBrains Mono', monospace" },
};

const canetas = ['amarelo', 'rosa', 'verde', 'azul', 'lilas'];

// Ícones de traço, estilo lucide.
const caminhos = {
  busca: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  pasta: <path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />,
  mais: <path d="M12 5v14M5 12h14" />,
  tag: <><path d="M3 12V4h8l9 9-8 8z" /><circle cx="7.5" cy="8" r="1.3" /></>,
  nota: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4" /></>,
  lista: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  voltar: <path d="m15 18-6-6 6-6" />,
  painel: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M15 4v16" /></>,
  livro: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5" /></>,
  relogio: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  alerta: <><path d="M12 4 2.5 20h19z" /><path d="M12 10v4M12 17h.01" /></>,
  lixo: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  recarregar: <><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 5v6h-6" /></>,
  largura: <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />,
};

function Ico({ n, s = 18, c = 'currentColor', w = 1.6 }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w}
      strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      {caminhos[n]}
    </svg>
  );
}

// Marca do app: um "m" minúsculo sobre um traço de marca-texto.
function Marca({ s = 22, t }) {
  return (
    <svg width={s} height={s} viewBox="0 0 32 32">
      <rect x="1" y="1" width="30" height="30" rx="8" fill={t ? t.cartao : '#FFFEFB'} stroke={t ? t.linha : '#E4DDD2'} />
      <path d="M6 20.5c6-1.2 14-1.6 20-0.8l-0.4 4.6c-6.2-0.8-13.6-0.4-19.4 0.8z" fill="#F3C6CC" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Literata, serif" fontSize="17" fontWeight="600" fill={t ? t.tinta : '#2E2A27'}>m</text>
    </svg>
  );
}

// Fita washi discreta: cor e padrão vêm do nome da tag.
function hashNome(nome) {
  let h = 0;
  for (const ch of nome) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}
const coresWashi = ['#EBCFD2', '#CFE0D5', '#EEDFB8', '#D2DCEA', '#DED5E8', '#EBD3C3'];
function Washi({ nome, leitura = false, tam = 'm' }) {
  const h = hashNome(nome);
  const c = coresWashi[h % coresWashi.length];
  const padrao = h % 3;
  const claro = 'rgba(255,255,255,0.45)';
  const fundo = padrao === 0
    ? `repeating-linear-gradient(-45deg, ${c} 0 4px, ${claro} 4px 5px)`
    : padrao === 1
      ? `radial-gradient(${claro} 1px, transparent 1.2px) 0 0/6px 6px, ${c}`
      : `linear-gradient(90deg, ${claro} 50%, transparent 50%) 0 0/8px 8px, ${c}`;
  const pad = tam === 'p' ? '2px 8px' : '3px 10px';
  const fs = tam === 'p' ? 11.5 : 12.5;
  const clip = 'polygon(0 0, 100% 0, 98% 25%, 100% 50%, 98% 75%, 100% 100%, 0 100%, 2% 75%, 0 50%, 2% 25%)';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: pad, fontSize: fs, fontWeight: 500,
      color: leitura ? 'inherit' : '#3E3631', background: leitura ? 'transparent' : fundo, clipPath: leitura ? 'none' : clip,
      border: leitura ? '1px dashed rgba(155,146,138,0.8)' : 'none', borderRadius: leitura ? 4 : 0,
      fontFamily: ui, whiteSpace: 'nowrap', letterSpacing: 0.1,
    }}>
      {nome}
    </span>
  );
}

// Grifo com bordas levemente irregulares, como marca-texto.
function Hl({ cor = 'amarelo', t, children, nota }) {
  const c = t.hl[cor];
  return (
    <span style={{ position: 'relative' }}>
      <mark style={{
        color: 'inherit', padding: '0.04em 0.14em', margin: '0 -0.06em',
        background: `linear-gradient(100deg, transparent 0.4%, ${c} 1.4%, ${c} 97.5%, transparent 99.6%)`,
        borderRadius: '0.2em 0.5em 0.25em 0.45em / 0.45em 0.2em 0.5em 0.25em',
        boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
      }}>{children}</mark>
      {nota && (
        <span style={{
          display: 'inline-block', width: 6, height: 6, borderRadius: 99, background: t.acento,
          marginLeft: 3, verticalAlign: 'super',
        }} />
      )}
    </span>
  );
}

// Janela do app (barra de título própria do Tauri).
function Janela({ t, titulo = 'Mochi', children }) {
  return (
    <div style={{
      width: '100%', height: '100%', background: t.papel, color: t.tinta, display: 'flex',
      flexDirection: 'column', fontFamily: ui, overflow: 'hidden', position: 'relative',
    }}>
      <div style={{
        height: 34, flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8,
        background: t.barra, borderBottom: `1px solid ${t.linha}`, fontSize: 12.5, color: t.tinta2,
      }}>
        <Marca s={18} t={t} />
        <span>{titulo}</span>
        <div style={{ flex: 1 }} />
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: 11, height: 11, borderRadius: 99, background: t.linha }} />
        ))}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', position: 'relative' }}>{children}</div>
    </div>
  );
}

function BotaoIco({ n, t, ativo, titulo }) {
  return (
    <button title={titulo} style={{
      width: 32, height: 32, borderRadius: 8, border: 'none', display: 'grid', placeItems: 'center',
      background: ativo ? t.papel2 : 'transparent', color: ativo ? t.tinta : t.tinta2, cursor: 'pointer',
    }}>
      <Ico n={n} s={17} />
    </button>
  );
}

function Tecla({ children, t }) {
  return (
    <kbd style={{
      display: 'inline-block', minWidth: 18, padding: '1px 5px', borderRadius: 4, textAlign: 'center',
      border: `1px solid ${t.linha}`, borderBottomWidth: 2, background: t.cartao, color: t.tinta2,
      fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 500,
    }}>{children}</kbd>
  );
}

Object.assign(window, { temas, ui, fontes, canetas, Ico, Marca, Washi, Hl, Janela, BotaoIco, Tecla, hashNome });
