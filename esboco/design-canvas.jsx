// DesignCanvas.jsx — Figma-ish design canvas wrapper
// Identidade e componentes da moldura portados do EasyUI (https://easyui.site,
// github.com/Surajmaurya1/easyui), licença MIT. Tokens, fontes e springs vêm
// de identidade.py (bloco DC_IDENTIDADE, gerado — não editar à mão).
// Sections + Artboards + PostIt notes sobre grade de pontos.
// Artboards are reorderable (grip-drag), deletable, labels/titles are
// inline-editable, and any artboard can be opened in a fullscreen focus
// overlay (←/→/Esc). State persists to a .design-canvas.state.json sidecar
// via the host bridge. No assets, no deps.
//
// Usage:
//   <DesignCanvas>
//     <DCSection id="onboarding" title="Onboarding" subtitle="First-run variants">
//       <DCArtboard id="a" label="A · Dusk" width={260} height={480}>…</DCArtboard>
//       <DCArtboard id="b" label="B · Minimal" width={260} height={480}>…</DCArtboard>
//     </DCSection>
//   </DesignCanvas>

// Cores da moldura vêm de variáveis CSS (tema claro/escuro, ver dc-styles).
const DC = {
  bg: 'var(--dc-bg)',
  grid: 'rgba(0,0,0,0.06)',
  dot: 'var(--dc-dot)',
  label: 'var(--dc-label)',
  title: 'var(--dc-title)',
  subtitle: 'var(--dc-subtitle)',
  postitBg: '#fef4a8',
  postitText: '#5a4a2a',
  font: 'var(--dc-font)',
};

// Bloco gerado por identidade.py (tokens --dc-*, fontes, springs). Não editar
// à mão: mudar identidade.py e rodar `python3 design-canvas/identidade.py escrever`.
const DC_IDENTIDADE = `/* identidade:inicio */
:root{--dc-font:"Geist", ui-sans-serif, system-ui, sans-serif;--dc-mono:"Geist Mono", ui-monospace, monospace;--dc-spring-morph:linear(0, 0.0332, 0.1, 0.1824, 0.2695, 0.355, 0.4352, 0.5085, 0.5743, 0.6326, 0.6837, 0.7283, 0.7669, 0.8003, 0.8291, 0.8538, 0.875, 0.8889, 0.9051, 0.9189, 0.9307, 0.9409, 0.9495, 0.9569, 0.9632, 0.9686, 0.9732, 0.9771, 0.9805, 0.9833, 0.9858, 0.9879, 1);--dc-dur-morph:529ms;--dc-spring-snappy:linear(0, 0.0361, 0.1387, 0.2192, 0.3399, 0.4152, 0.5167, 0.576, 0.6531, 0.697, 0.7357, 0.785, 0.8127, 0.8479, 0.8676, 0.8925, 0.9065, 0.9186, 0.934, 0.9426, 0.9534, 0.9595, 0.9671, 0.9714, 0.9751, 0.9798, 0.9825, 0.9858, 0.9876, 0.99, 0.9913, 0.9929, 1);--dc-dur-snappy:325ms;--dc-spring-resp:linear(0, 0.0226, 0.068, 0.0968, 0.163, 0.2362, 0.3125, 0.3507, 0.4261, 0.4984, 0.5662, 0.6288, 0.658, 0.712, 0.7601, 0.8025, 0.8217, 0.8561, 0.8856, 0.9106, 0.9316, 0.9408, 0.9566, 0.9695, 0.9799, 0.9881, 0.9915, 0.9971, 1.0013, 1.0043, 1.0055, 1.0072, 1);--dc-dur-resp:238ms;--dc-bg:oklch(0.985 0 0);--dc-surface:oklch(1 0 0);--dc-surface-2:oklch(0.967 0.001 286.4);--dc-line:oklch(0 0 0 / 0.08);--dc-line-2:oklch(0 0 0 / 0.14);--dc-text:oklch(0.141 0.005 285.8);--dc-text-2:oklch(0.442 0.017 285.8);--dc-text-3:oklch(0.54 0.016 285.9);--dc-pill:oklch(0 0 0 / 0.06);--dc-ok:oklch(0.49 0.13 155);--dc-warn:oklch(0.50 0.12 65);--dc-bad:oklch(0.52 0.19 25);--dc-info:oklch(0.50 0.14 250);--dc-flow:oklch(0.53 0.17 295);--dc-ok-bg:oklch(0.49 0.13 155 / 0.10);--dc-warn-bg:oklch(0.50 0.12 65 / 0.11);--dc-bad-bg:oklch(0.52 0.19 25 / 0.10);--dc-info-bg:oklch(0.50 0.14 250 / 0.10);--dc-shadow:0 1px 2px oklch(0 0 0 / 0.06), 0 8px 24px oklch(0 0 0 / 0.08)}
:root[data-dc-theme="dark"]{--dc-bg:oklch(0.141 0.005 285.8);--dc-surface:oklch(0.185 0.006 285.9);--dc-surface-2:oklch(0.225 0.006 285.9);--dc-line:oklch(1 0 0 / 0.08);--dc-line-2:oklch(1 0 0 / 0.14);--dc-text:oklch(0.985 0 0);--dc-text-2:oklch(0.705 0.015 286);--dc-text-3:oklch(0.62 0.016 285.9);--dc-pill:oklch(1 0 0 / 0.10);--dc-ok:oklch(0.80 0.13 155);--dc-warn:oklch(0.83 0.12 75);--dc-bad:oklch(0.74 0.15 25);--dc-info:oklch(0.76 0.11 245);--dc-flow:oklch(0.70 0.17 295);--dc-ok-bg:oklch(0.80 0.13 155 / 0.13);--dc-warn-bg:oklch(0.83 0.12 75 / 0.13);--dc-bad-bg:oklch(0.74 0.15 25 / 0.14);--dc-info-bg:oklch(0.76 0.11 245 / 0.14);--dc-shadow:0 1px 0 oklch(1 0 0 / 0.04) inset, 0 8px 24px oklch(0 0 0 / 0.35)}
@media (prefers-reduced-motion: reduce){:root{--dc-dur-morph:1ms;--dc-dur-snappy:1ms;--dc-dur-resp:1ms}}
/* identidade:fim */`;

// Geist/Geist Mono da moldura. O próprio canvas injeta o link, pra funcionar
// também com index.html antigos copiados nos projetos. Sem rede, cai no
// ui-sans-serif do token.
function dcGarantirFonte() {
  if (typeof document === 'undefined' || document.getElementById('dc-fonte')) return;
  const l = document.createElement('link');
  l.id = 'dc-fonte';
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap';
  document.head.appendChild(l);
}

// One-time CSS injection (classes are dc-prefixed so they don't collide with
// the hosted design's own styles).
// Tema inicial lido direto do localStorage (mesma regra do DesignCanvas), pra
// aplicar no <html> antes do primeiro paint — senão o canvas pisca claro.
function dcTemaInicial() {
  let p = 'dark';
  try { p = localStorage.getItem('dc-pref:theme-v2') || 'dark'; } catch (e) {}
  if (p === 'system') return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  return p === 'light' ? 'light' : 'dark';
}

if (typeof document !== 'undefined' && !document.getElementById('dc-styles')) {
  dcGarantirFonte();
  document.documentElement.dataset.dcTheme = dcTemaInicial();
  const s = document.createElement('style');
  s.id = 'dc-styles';
  s.textContent = [
    // ── Tema da moldura: claro em :root, escuro via html[data-dc-theme=dark] ──
    // Só a chrome do canvas muda; o conteúdo dos artboards segue o produto.
    DC_IDENTIDADE,
    // Nomes antigos da moldura, derivados dos tokens da identidade.
    ':root{--dc-dot:oklch(0 0 0 / 0.11);--dc-title:var(--dc-text);--dc-subtitle:var(--dc-text-3);--dc-label:var(--dc-text-2);',
    '  --dc-hover:var(--dc-pill);--dc-hover-2:var(--dc-line-2);--dc-sep:var(--dc-line);--dc-on-bg:var(--dc-pill);--dc-on-fg:var(--dc-text);',
    '  --dc-ok-fg:var(--dc-ok);--dc-warn-fg:var(--dc-warn);',
    '  --dc-card-shadow:0 0 0 1px oklch(0 0 0 / 0.06),0 12px 32px oklch(0 0 0 / 0.10)}',
    ':root[data-dc-theme="dark"]{--dc-dot:oklch(1 0 0 / 0.07);color-scheme:dark;',
    '  --dc-card-shadow:0 0 0 1px oklch(1 0 0 / 0.10),0 20px 50px oklch(0 0 0 / 0.45)}',
    // O artboard é o produto: fonte, cor e esquema fixos, independentes do
    // tema e da fonte da moldura (variante sem fonte/cor própria herda isto).
    // .dc-produto: o mesmo para o card do modo foco (que não é .dc-card porque
    // o inspetor procura closest('.dc-card')).
    '.dc-card,.dc-produto{font-family:system-ui,"Segoe UI",sans-serif;color:#1a1d24;color-scheme:light}',
    '.dc-editable{cursor:text;outline:none;white-space:nowrap;border-radius:3px;padding:0 2px;margin:0 -2px}',
    '.dc-editable:focus{background:var(--dc-surface);color:var(--dc-text);box-shadow:0 0 0 1.5px var(--dc-text-2)}',
    '[data-dc-slot]{transition:transform var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '[data-dc-slot].dc-dragging{transition:none;z-index:10;pointer-events:none}',
    '[data-dc-slot].dc-dragging .dc-card{box-shadow:0 12px 40px rgba(0,0,0,.25),0 0 0 2px var(--dc-text);transform:scale(1.02)}',
    // isolation:isolate contains artboard content's z-indexes so a
    // z-indexed child (sticky navbar etc.) can't paint over .dc-header or
    // the .dc-menu popover that drops into the top of the card.
    '.dc-card{isolation:isolate;transition:box-shadow var(--dc-dur-snappy) var(--dc-spring-snappy),transform var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-card *{scrollbar-width:none}',
    '.dc-card *::-webkit-scrollbar{display:none}',
    // Per-artboard header: grip + label on the left, delete/expand on the
    // right. Single flex row; when the artboard's on-screen width is too
    // narrow for both the label yields (ellipsis, then hidden entirely below
    // ~4ch via the container query) and the buttons stay on the row.
    '.dc-header{position:absolute;bottom:100%;left:-4px;margin-bottom:calc(4px * var(--dc-iz,1));z-index:2;',
    '  display:flex;align-items:center;container-type:inline-size}',
    '.dc-labelrow{display:flex;align-items:center;gap:4px;height:24px;flex:1 1 auto;min-width:0}',
    '.dc-grip{flex:0 0 auto;cursor:grab;display:flex;align-items:center;padding:5px 4px;border-radius:4px;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-grip:hover{background:var(--dc-hover-2)}',
    '.dc-grip:active{cursor:grabbing}',
    '.dc-labeltext{flex:1 1 auto;min-width:0;cursor:pointer;border-radius:4px;padding:3px 6px;',
    '  display:flex;align-items:center;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy);overflow:hidden}',
    // Below ~4ch of label room: hide the label entirely, and drop the grip to
    // hover-only (same reveal rule as .dc-btns) so a narrow header is clean
    // until the card is moused.
    '@container (max-width: 110px){',
    '  .dc-labeltext{display:none}',
    '  .dc-grip{opacity:0}',
    '  [data-dc-slot]:hover .dc-grip{opacity:1}',
    '}',
    '.dc-labeltext:hover{background:var(--dc-hover)}',
    '.dc-labeltext .dc-editable{overflow:hidden;text-overflow:ellipsis;max-width:100%}',
    '.dc-labeltext .dc-editable:focus{overflow:visible;text-overflow:clip}',
    '.dc-btns{flex:0 0 auto;margin-left:auto;display:flex;gap:2px;opacity:0;transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '[data-dc-slot]:hover .dc-btns,.dc-btns:has(.dc-menu){opacity:1}',
    '.dc-expand,.dc-kebab{width:22px;height:22px;border-radius:5px;border:none;cursor:pointer;padding:0;',
    '  background:transparent;color:var(--dc-label);display:flex;align-items:center;justify-content:center;',
    '  font:inherit;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-expand:hover,.dc-kebab:hover{background:var(--dc-hover);color:var(--dc-text)}',
    // Slot hosting an open menu floats above later siblings (which otherwise
    // paint on top — same z-index:auto, later DOM order) so the popup isn't
    // clipped by the next card.
    '[data-dc-slot]:has(.dc-menu){z-index:10}',
    // Menu que cresce a partir do botão (origin-dropdown do EasyUI).
    '.dc-menu{position:absolute;top:100%;right:0;margin-top:6px;background:var(--dc-surface);border:1px solid var(--dc-line-2);',
    '  border-radius:12px;box-shadow:var(--dc-shadow);padding:4px;min-width:180px;z-index:10;font-family:var(--dc-font);',
    '  transform-origin:top right;animation:dc-menu-in var(--dc-dur-morph) var(--dc-spring-morph) both}',
    '@keyframes dc-menu-in{from{opacity:0;transform:scale(.92) translateY(-4px)}to{opacity:1;transform:none}}',
    '.dc-menu button{display:flex;align-items:center;gap:10px;width:100%;padding:0 10px;height:32px;border:0;background:transparent;',
    '  border-radius:8px;font-family:inherit;font-size:13px;font-weight:400;line-height:1.2;',
    '  color:var(--dc-text);cursor:pointer;text-align:left;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy);white-space:nowrap}',
    '.dc-menu button:hover{background:var(--dc-hover)}',
    // Sobre fundo translúcido o texto apagado sobe para text-2 (AA).
    '.dc-menu button:hover .dc-mi-kbd{color:var(--dc-text-2)}',
    '.dc-menu hr{border:0;border-top:1px solid var(--dc-sep);margin:4px 2px}',
    '.dc-menu .dc-danger{color:var(--dc-bad)}',
    '.dc-menu .dc-danger:hover{background:var(--dc-bad-bg)}',
    // Chrome (titles / labels / buttons) counter-scales against the viewport
    // zoom so it stays a constant on-screen size. Os consumidores internos leem
    // --dc-iz, registrada como NÃO herdada e escrita direto neles (.dc-header,
    // .dc-sectionhead e tudo com .dc-iz): no mundo, a herança invalidava o estilo
    // dos ~50 mil nós de 96 folhas (~46 ms por tick de zoom). --dc-inv-zoom
    // continua pública e herdada para overlays dentro do mundo (ex. um
    // TweaksPanel num artboard), mas só assenta depois que o gesto para.
    //
    // The header uses transform:scale (out-of-flow, so layout impact doesn't
    // matter) with its world-space width set to card-width / inv-zoom so that
    // after counter-scaling its on-screen width exactly matches the card's —
    // that's what lets the container query + text-overflow behave against the
    // card's visible edge at every zoom level.
    //
    // The section head uses CSS zoom instead of transform so its layout box
    // grows with the counter-scale, pushing the card row down — otherwise the
    // constant-screen-size title would overflow into the (shrinking) world-
    // space gap and overlap the artboard headers at low zoom.
    '.dc-header{width:calc((100% + 4px) / var(--dc-iz,1));',
    '  transform:scale(var(--dc-iz,1));transform-origin:bottom left}',
    '.dc-sectionhead{zoom:var(--dc-iz,1)}',
    // Inspector (modo selecionar elemento). Botao FAB fixo no canto, overlay
    // azul sobre o elemento sob o cursor, tooltip seguindo o ponteiro com
    // tag + texto. Outline pintado por div absoluta em position:fixed
    // (screen-space), entao casa com o bbox real do alvo a qualquer zoom.
    // Tooltip reutilizavel (classe .dc-tip + data-dc-tip). Pill limpa, sem
    // setinha, aparece na hora (sem o delay do title nativo). Posicao padrao a
    // direita; modificadores .dc-tip-top (acima) e .dc-tip-light (tema claro,
    // pra superficies escuras como a bandeja).
    '.dc-tip{position:relative}',
    '.dc-tip[data-dc-tip]::after{content:attr(data-dc-tip);position:absolute;z-index:210;',
    '  background:var(--dc-text);color:var(--dc-bg);font:500 11.5px/1.3 var(--dc-font);',
    '  white-space:nowrap;padding:5px 8px;border-radius:7px;box-shadow:var(--dc-shadow);',
    '  opacity:0;pointer-events:none;transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy),transform var(--dc-dur-snappy) var(--dc-spring-snappy);',
    '  left:calc(100% + 10px);top:50%;transform:translateY(-50%) translateX(-4px)}',
    // Dica direcional: entra do lado de onde aponta, depois de 350ms parado.
    '.dc-tip[data-dc-tip]:hover::after{opacity:1;transform:translateY(-50%) translateX(0);transition-delay:350ms}',
    '.dc-tip.dc-tip-top[data-dc-tip]::after{left:50%;top:auto;bottom:calc(100% + 10px);',
    '  transform:translateX(-50%) translateY(4px)}',
    '.dc-tip.dc-tip-top[data-dc-tip]:hover::after{transform:translateX(-50%) translateY(0)}',
    '.dc-tip.dc-tip-left[data-dc-tip]::after{left:auto;right:calc(100% + 10px);top:50%;',
    '  transform:translateY(-50%) translateX(4px)}',
    '.dc-tip.dc-tip-left[data-dc-tip]:hover::after{transform:translateY(-50%) translateX(0)}',
    // ── Bottombar (estilo Figma) ───────────────────────────────────────
    '.dc-bottombar{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:200;',
    '  display:flex;align-items:center;gap:2px;padding:5px;border-radius:14px;border:1px solid var(--dc-line);',
    '  background:color-mix(in oklch, var(--dc-surface) 85%, transparent);backdrop-filter:blur(12px);',
    '  -webkit-backdrop-filter:blur(12px);box-shadow:var(--dc-shadow);font-family:var(--dc-font);max-width:calc(100vw - 40px)}',
    '.dc-bar-sep{width:1px;height:18px;align-self:center;background:var(--dc-line-2);margin:0 6px}',
    // Janela estreita: a barra encosta à esquerda pra não cobrir o zoom.
    '@media (max-width: 1100px){.dc-bottombar{left:18px;transform:none}}',
    '.dc-bar-tools{position:relative;display:flex;gap:2px}',
    '.dc-bar-ind{position:absolute;top:0;bottom:0;left:0;width:0;border-radius:10px;background:var(--dc-text);pointer-events:none;',
    '  transition:left var(--dc-dur-morph) var(--dc-spring-morph),opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-bar-ind:not([data-pronto]){transition:none}',
    '.dc-bar-tool{position:relative;z-index:1;width:34px;height:34px;border:none;background:transparent;border-radius:10px;cursor:pointer;',
    '  color:var(--dc-text-2);display:flex;align-items:center;justify-content:center;',
    '  transition:color var(--dc-dur-snappy) var(--dc-spring-snappy),transform var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-bar-tool:hover{color:var(--dc-text)}',
    '.dc-bar-tool:active{transform:scale(.92)}',
    '.dc-bar-tool.dc-on,.dc-bar-tool.dc-on:hover{color:var(--dc-bg)}',
    '.dc-bar-tool:not(.dc-on):hover{background:var(--dc-hover)}',
    '.dc-bar-tool[aria-pressed="true"]{color:var(--dc-text);background:var(--dc-pill);box-shadow:inset 0 0 0 1px var(--dc-line-2)}',
    '.dc-bar-btn{height:34px;padding:0 12px;border:none;background:transparent;border-radius:10px;cursor:pointer;',
    '  color:var(--dc-text);display:flex;align-items:center;gap:7px;font-family:inherit;font-size:12.5px;font-weight:500;',
    '  transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),color var(--dc-dur-snappy) var(--dc-spring-snappy),opacity var(--dc-dur-snappy) var(--dc-spring-snappy);white-space:nowrap}',
    '.dc-bar-btn:hover{background:var(--dc-hover)}',
    '.dc-bar-btn:active{transform:scale(.97)}',
    '.dc-bar-btn.dc-primary{background:var(--dc-text);color:var(--dc-bg)}',
    '.dc-bar-btn.dc-primary:hover{opacity:.9}',
    '.dc-bar-btn.dc-bar-on{background:var(--dc-on-bg);color:var(--dc-on-fg)}',
    '.dc-bar-btn.dc-bar-on:hover{opacity:.9}',
    '.dc-bar-iconly{width:38px;padding:0;justify-content:center;color:var(--dc-text-2)}',
    '.dc-bar-sel{display:flex;align-items:center;gap:7px;padding:0 4px 0 8px;max-width:340px}',
    '.dc-bar-sel-dot{width:8px;height:8px;border-radius:3px;flex:0 0 auto}',
    '.dc-bar-sel-txt{font-size:12px;color:var(--dc-text-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.dc-bar-sel-txt b{color:var(--dc-text);font-weight:600}',
    '.dc-bar-hint{font-size:12.5px;color:var(--dc-text-3);padding:0 10px 0 4px;white-space:nowrap}',
    // Cursor no modo Selecionar (estilo Google Maps): normal no hover; ao
    // pressionar um elemento (:active = clique/segurar), "maozinha" fechada
    // (grabbing). So dentro de .dc-card; o fundo mantem o cursor de pan.
    '.dc-inspector-active .dc-card,.dc-inspector-active .dc-card *{cursor:default!important}',
    '.dc-inspector-active .dc-card:active,.dc-inspector-active .dc-card *:active{cursor:grabbing!important}',
    '.dc-inspector-overlay{position:fixed;pointer-events:none;z-index:198;border:2px solid #1d4ed8;',
    '  background:rgba(29,78,216,.14);border-radius:3px;transition:none;box-shadow:0 0 0 1px rgba(255,255,255,.6)}',
    '.dc-inspector-toast{position:fixed;bottom:74px;left:20px;z-index:201;background:var(--dc-surface);color:var(--dc-text);border:1px solid var(--dc-line-2);',
    '  padding:11px 14px;border-radius:8px;font-family:var(--dc-mono);font-size:11.5px;',
    '  box-shadow:var(--dc-shadow);max-width:420px;',
    '  white-space:pre-wrap;line-height:1.5;animation:dc-toast-in var(--dc-dur-resp) var(--dc-spring-resp) both}',
    '.dc-inspector-toast strong{color:var(--dc-ok)}',
    '@keyframes dc-toast-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
    // Popup de comentario (modo "selecionar e comentar")
    '.dc-comment-popup{position:fixed;z-index:202;background:var(--dc-surface);color:var(--dc-text);border:1px solid var(--dc-line-2);border-radius:10px;',
    '  box-shadow:var(--dc-shadow);width:340px;',
    '  padding:12px;animation:dc-toast-in var(--dc-dur-resp) var(--dc-spring-resp) both;font-family:var(--dc-font)}',
    '.dc-comment-popup .dc-cp-ref{font-family:var(--dc-mono);font-size:10.5px;line-height:1.45;',
    '  color:var(--dc-text-2);background:var(--dc-pill);border-radius:6px;padding:7px 9px;margin-bottom:10px;',
    '  max-height:90px;overflow:auto;white-space:pre-wrap}',
    '.dc-comment-popup .dc-cp-ref b{color:var(--dc-info);font-weight:600}',
    '.dc-comment-popup textarea{width:100%;min-height:74px;background:var(--dc-hover);color:var(--dc-text);',
    '  border:1px solid var(--dc-line-2);border-radius:6px;padding:8px 10px;font-family:inherit;',
    '  font-size:13px;line-height:1.45;resize:vertical;outline:none;box-sizing:border-box}',
    '.dc-comment-popup textarea:focus{border-color:var(--dc-text-2);background:var(--dc-hover)}',
    '.dc-comment-popup textarea::placeholder{color:var(--dc-text-3)}',
    '.dc-comment-popup .dc-cp-actions{display:flex;align-items:center;gap:8px;margin-top:10px}',
    '.dc-comment-popup .dc-cp-hint{flex:1;font-size:10.5px;color:var(--dc-text-3)}',
    '.dc-comment-popup button{border:none;cursor:pointer;font-family:inherit;font-size:12.5px;',
    '  padding:7px 12px;border-radius:6px;font-weight:500;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-comment-popup .dc-cp-cancel{background:transparent;color:var(--dc-text-2)}',
    '.dc-comment-popup .dc-cp-cancel:hover{background:var(--dc-hover);color:var(--dc-text)}',
    '.dc-comment-popup .dc-cp-copy{background:var(--dc-text);color:var(--dc-bg)}',
    '.dc-comment-popup .dc-cp-copy:hover{opacity:.9}',
    '.dc-comment-popup .dc-cp-copy:disabled{opacity:.4;cursor:not-allowed}',
    // ── Compose (compor variante) ──────────────────────────────────────
    // Picked element: persistent outline painted on the element itself (lives
    // inside the zoom/pan world, so it tracks the element for free). Color is
    // set inline per source-variant. A brief flash plays on pick.
    '.dc-picked{outline-offset:1px!important;border-radius:2px}',
    '@keyframes dc-pick-flash{0%{outline-width:6px;outline-color:rgba(255,255,255,.9)}100%{outline-width:2px}}',
    '.dc-pick-flash{animation:dc-pick-flash var(--dc-dur-morph) var(--dc-spring-morph)}',
    // Tray — running list of picks, grouped by source variant, with an intent
    // field and the generate button. Bottom-right, mirrors the dark popups.
    '.dc-compose-tray{position:fixed;right:20px;bottom:76px;z-index:201;width:312px;max-height:74vh;',
    '  display:flex;flex-direction:column;background:var(--dc-surface);color:var(--dc-text);border:1px solid var(--dc-line-2);border-radius:14px;',
    '  box-shadow:var(--dc-shadow);overflow:hidden;',
    '  font-family:var(--dc-font);animation:dc-toast-in var(--dc-dur-resp) var(--dc-spring-resp) both}',
    '.dc-ct-head{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--dc-line)}',
    '.dc-ct-head .dc-ct-title{font-size:13.5px;font-weight:600;flex:1}',
    '.dc-ct-head .dc-ct-count{font-size:11px;color:var(--dc-text-2);font-variant-numeric:tabular-nums}',
    '.dc-ct-x{flex:none;width:28px;height:28px;padding:0;border:none;background:transparent;color:var(--dc-text-2);cursor:pointer;',
    '  border-radius:6px;display:flex;align-items:center;justify-content:center;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-ct-x:hover{background:var(--dc-hover);color:var(--dc-text)}',
    '.dc-ct-empty{padding:22px 16px;font-size:12px;line-height:1.5;color:var(--dc-text-2);text-align:center}',
    '.dc-ct-empty b{color:var(--dc-text);font-weight:600}',
    '.dc-ct-list{flex:1;overflow:auto;padding:6px}',
    '.dc-ct-group{margin:6px 4px 10px}',
    '.dc-ct-group-h{display:flex;align-items:center;gap:7px;padding:2px 6px 6px;font-size:11px;font-weight:600;color:var(--dc-text)}',
    '.dc-ct-dot{width:9px;height:9px;border-radius:3px;flex:0 0 auto}',
    '.dc-ct-chip{display:flex;align-items:flex-start;gap:8px;padding:7px 8px;border-radius:8px;',
    '  background:var(--dc-pill);margin-bottom:4px;cursor:default;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-ct-chip:hover{background:var(--dc-hover)}',
    '.dc-ct-chip-main{flex:1;min-width:0}',
    '.dc-ct-chip-tag{font-family:var(--dc-mono);font-size:11px;color:var(--dc-info)}',
    '.dc-ct-chip-text{font-size:11.5px;color:var(--dc-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.dc-ct-chip-rm{flex:0 0 auto;width:20px;height:20px;border:none;background:transparent;color:var(--dc-text-3);cursor:pointer;',
    '  border-radius:5px;display:flex;align-items:center;justify-content:center;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-ct-chip-rm:hover{background:var(--dc-hover);color:var(--dc-bad)}',
    '.dc-ct-foot{padding:10px 12px;border-top:1px solid var(--dc-line);display:flex;flex-direction:column;gap:9px}',
    '.dc-ct-foot textarea{width:100%;min-height:52px;max-height:120px;background:var(--dc-hover);color:var(--dc-text);',
    '  border:1px solid var(--dc-line-2);border-radius:7px;padding:8px 10px;font-family:inherit;font-size:12.5px;',
    '  line-height:1.45;resize:vertical;outline:none;box-sizing:border-box}',
    '.dc-ct-foot textarea:focus{border-color:var(--dc-text-2);background:var(--dc-hover)}',
    '.dc-ct-foot textarea::placeholder{color:var(--dc-text-3)}',
    '.dc-ct-actions{display:flex;gap:8px}',
    '.dc-ct-clear{border:none;cursor:pointer;font-family:inherit;font-size:12px;padding:8px 12px;border-radius:7px;',
    '  background:transparent;color:var(--dc-text-2);transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-ct-clear:hover{background:var(--dc-hover);color:var(--dc-text)}',
    '.dc-ct-gen{flex:1;border:none;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:600;',
    '  padding:8px 12px;border-radius:7px;background:var(--dc-text);color:var(--dc-bg);transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-ct-gen:hover{opacity:.88}',
    '.dc-ct-gen:disabled{opacity:.4;cursor:not-allowed}',
    // ── Zoom e visualização (canto inferior direito, estilo FigJam) ──────
    '.dc-zoombar{position:fixed;right:18px;bottom:18px;z-index:200;display:flex;align-items:center;gap:2px;',
    '  background:var(--dc-surface);border:1px solid var(--dc-line);border-radius:14px;padding:5px;box-shadow:var(--dc-shadow);',
    '  font-family:var(--dc-font)}',
    '.dc-zoombar .dc-bar-tool{width:30px;height:30px;border-radius:8px}',
    '.dc-zoombar .dc-bar-tool:hover{background:var(--dc-hover)}',
    '.dc-zoom-pct{height:30px;min-width:62px;padding:0 6px 0 10px;border:none;background:transparent;border-radius:8px;',
    '  cursor:pointer;color:var(--dc-text);font:500 12px var(--dc-mono);',
    '  font-variant-numeric:tabular-nums;display:flex;align-items:center;justify-content:center;gap:3px}',
    '.dc-zoom-pct:hover,.dc-zoom-pct[aria-expanded="true"]{background:var(--dc-hover)}',
    '.dc-zoom-menu{top:auto;bottom:calc(100% + 10px);right:0;min-width:244px;z-index:210;transform-origin:bottom right}',
    '.dc-menu .dc-mi{display:flex;align-items:center;gap:8px}',
    '.dc-mi-check{width:14px;flex:0 0 auto;display:flex;color:var(--dc-text)}',
    '.dc-mi-kbd{margin-left:auto;padding-left:16px;color:var(--dc-text-3);font:11.5px var(--dc-mono)}',
    '.dc-menu-label{padding:8px 10px 3px;font:500 11px var(--dc-font);color:var(--dc-text-3);text-transform:uppercase;letter-spacing:.06em}',
    // Ferramenta Mão (H ou segurar Espaço): arrastar em qualquer lugar move o canvas.
    'body.dc-hand .design-canvas,body.dc-hand .design-canvas *{cursor:grab!important}',
    'body.dc-hand.dc-panning .design-canvas,body.dc-hand.dc-panning .design-canvas *{cursor:grabbing!important}',
    // Reordenar por arraste só existe no modo linha (o arraste é horizontal).
    'html[data-dc-layout="grid"] .dc-grip{display:none}',
    // Avaliação no cabeçalho do artboard
    '.dc-vote{position:relative;flex:0 0 auto;display:flex;gap:2px;margin-left:auto;margin-right:4px;opacity:0;transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '[data-dc-slot]:hover .dc-vote,.dc-vote.dc-has,.dc-vote:has(.dc-vote-pop),.dc-vote:focus-within,[data-dc-slot]:focus-within .dc-btns{opacity:1}',
    '.dc-vote .dc-on{background:var(--dc-on-bg);color:var(--dc-on-fg)}',
    '.dc-vote + .dc-btns{margin-left:0}',
    '.dc-vote button[aria-disabled="true"]{opacity:.4;cursor:not-allowed}',
    '.dc-vote-c{width:auto!important;padding:0 5px!important;gap:3px}',
    '.dc-vote-n{font-size:11px;font-weight:600;font-variant-numeric:tabular-nums}',
    '.dc-vote-pop{width:260px;padding:8px}',
    '.dc-vote-pop textarea{width:100%;min-height:72px;box-sizing:border-box;border:1px solid var(--dc-sep);border-radius:6px;',
    '  padding:7px 9px;font:13px/1.45 var(--dc-font);background:transparent;color:var(--dc-text);resize:vertical;outline:none}',
    '.dc-vote-pop textarea:focus{border-color:var(--dc-on-fg)}',
    'html.dc-panel-open .dc-compose-tray{right:min(412px, calc(100vw - 332px))}',
    // Aviso de falha ao salvar avaliações
    '.dc-save-erro{position:fixed;top:60px;left:50%;transform:translateX(-50%);z-index:206;display:flex;align-items:center;gap:12px;',
    '  padding:8px 8px 8px 14px;border-radius:10px;background:var(--dc-bad);color:var(--dc-bg);box-shadow:var(--dc-shadow);',
    '  font:600 12.5px var(--dc-font)}',
    '.dc-save-erro button{height:26px;padding:0 10px;border:none;border-radius:7px;cursor:pointer;background:var(--dc-bg);color:var(--dc-bad);',
    '  font:600 12px var(--dc-font)}',
    // Fechar dos avisos (erro ao salvar, faixa da rodada antiga)
    '.dc-aviso-x{display:grid;place-items:center;width:26px;padding:0!important;margin-left:-4px;border:0!important;background:none!important;',
    '  color:inherit!important;opacity:.7;transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-aviso-x:hover,.dc-aviso-x:focus-visible{opacity:1}',
    // Diálogo de pedido
    '.dc-modal-bg{position:fixed;inset:0;z-index:300;background:oklch(0 0 0 / 0.38);display:flex;align-items:center;justify-content:center;',
    '  animation:dc-fade-in var(--dc-dur-morph) var(--dc-spring-morph) both}',
    '@keyframes dc-fade-in{from{opacity:0}to{opacity:1}}',
    '.dc-modal{width:min(600px,calc(100vw - 32px));max-height:calc(100vh - 48px);display:flex;flex-direction:column;',
    '  background:var(--dc-surface);color:var(--dc-text);border:1px solid var(--dc-line-2);border-radius:16px;box-shadow:var(--dc-shadow);',
    '  font:13px/1.45 var(--dc-font);animation:dc-settle-in var(--dc-dur-morph) var(--dc-spring-morph) both;overflow:hidden}',
    '@keyframes dc-settle-in{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}',
    '.dc-modal-body{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:12px}',
    '.dc-field{display:flex;flex-direction:column;gap:4px}',
    '.dc-field>span,.dc-field-lbl{font-size:12px;font-weight:500;color:var(--dc-text-2)}',
    '.dc-modal textarea,.dc-modal input:not([type]),.dc-modal select{width:100%;box-sizing:border-box;border:1px solid var(--dc-line-2);',
    '  border-radius:10px;padding:8px 10px;background:var(--dc-bg);color:var(--dc-text);font:inherit;outline:none;',
    '  transition:border-color var(--dc-dur-snappy) var(--dc-spring-snappy),box-shadow var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-modal select{width:auto;min-width:190px;background:var(--dc-surface)}',
    '.dc-modal textarea:focus,.dc-modal input:focus,.dc-modal select:focus{border-color:var(--dc-text-2);box-shadow:0 0 0 3px var(--dc-pill)}',
    '.dc-modal textarea::placeholder,.dc-modal input::placeholder{color:var(--dc-text-3)}',
    '.dc-field-row{display:flex;align-items:center;gap:12px}',
    '.dc-stepper{display:flex;align-items:center;gap:2px;border:1px solid var(--dc-line-2);border-radius:10px;padding:2px}',
    '.dc-stepper button{width:32px;height:32px;border:none;border-radius:7px;background:transparent;color:var(--dc-text);cursor:pointer;font-size:16px}',
    '.dc-stepper button:hover:not(:disabled){background:var(--dc-hover)}',
    '.dc-stepper button:disabled{opacity:.35;cursor:not-allowed}',
    '.dc-stepper output{min-width:24px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums}',
    '.dc-var{border:1px solid var(--dc-line);border-radius:12px;padding:10px 12px 12px;margin:0;display:flex;flex-direction:column;gap:10px}',
    '.dc-var-tipo{align-self:flex-start;flex-wrap:wrap}',
    '.dc-var legend{font:500 11px var(--dc-font);color:var(--dc-text-3);padding:0 4px;text-transform:uppercase;letter-spacing:.06em}',
    '.dc-var-row{display:flex;gap:8px}',
    '.dc-var-row input{flex:1}',
    '.dc-var-fmt{display:flex;gap:14px;font-size:12.5px;color:var(--dc-text-2)}',
    '.dc-var-fmt label{display:inline-flex;align-items:center;gap:7px;cursor:pointer}',
    // Checkbox com check desenhado (draw-checkbox do EasyUI).
    '.dc-var-fmt input[type=checkbox]{appearance:none;-webkit-appearance:none;margin:0;width:16px;height:16px;border-radius:5px;',
    '  border:1.5px solid var(--dc-line-2);background:transparent;display:inline-grid;place-items:center;cursor:pointer;',
    '  transition:background var(--dc-dur-snappy) var(--dc-spring-snappy),border-color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-var-fmt input[type=checkbox]::after{content:"";width:8px;height:4px;margin-top:-2px;border-left:2px solid var(--dc-bg);',
    '  border-bottom:2px solid var(--dc-bg);transform:rotate(-45deg);clip-path:inset(0 100% 0 0);',
    '  transition:clip-path var(--dc-dur-morph) var(--dc-spring-morph)}',
    '.dc-var-fmt input[type=checkbox]:checked{background:var(--dc-text);border-color:var(--dc-text)}',
    '.dc-var-fmt input[type=checkbox]:checked::after{clip-path:inset(0 0 0 0)}',
    '.dc-var-fmt input[type=checkbox]:focus-visible{outline:2px solid var(--dc-text-2);outline-offset:2px}',
    '.dc-modal-f{display:flex;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid var(--dc-sep)}',
    '.dc-modal-f .dc-ct-clear{margin-left:auto;color:var(--dc-text-2)}',
    '.dc-modal-f .dc-ct-clear:hover{background:var(--dc-hover);color:var(--dc-text)}',
    '.dc-modal-f .dc-ct-gen{flex:0 0 auto}',
    '.dc-modal-err{font-size:12px;color:var(--dc-warn)}',
    '.dc-zoombar .dc-bar-btn:disabled{opacity:.4;cursor:not-allowed}',
    // Abas e referências no painel lateral
    '.dc-tabs{display:flex;gap:2px;padding:6px 10px 0;border-bottom:1px solid var(--dc-sep)}',
    '.dc-tab{height:32px;padding:0 12px;border:none;background:transparent;cursor:pointer;color:var(--dc-text-2);',
    '  font:500 12.5px var(--dc-font);border-bottom:2px solid transparent;margin-bottom:-1px;transition:color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-tab:hover{color:var(--dc-text)}',
    '.dc-tab.dc-on{color:var(--dc-text);border-bottom-color:var(--dc-text)}',
    '.dc-refs{display:flex;flex-direction:column;gap:12px}',
    '.dc-ref{margin:0;border:1px solid var(--dc-sep);border-radius:10px;overflow:hidden}',
    '.dc-ref img{display:block;width:100%;height:auto;background:var(--dc-hover)}',
    '.dc-ref-ph{display:flex;align-items:center;justify-content:center;height:120px;padding:12px;text-align:center;',
    '  background:var(--dc-hover);color:var(--dc-text-2);font-size:12px}',
    '.dc-ref figcaption{padding:9px 11px;display:flex;flex-direction:column;gap:3px;font-size:12.5px}',
    '.dc-ref-pl{color:var(--dc-text-3)}',
    '.dc-ref-mot{color:var(--dc-text-2)}',
    '.dc-ref a{color:var(--dc-on-fg);font-weight:600;text-decoration:none;align-self:flex-start}',
    '.dc-ref a:hover{text-decoration:underline}',
    '.dc-refs-aviso{white-space:pre-wrap;font-size:11.5px;color:var(--dc-text-3);border-top:1px solid var(--dc-sep);padding-top:10px}',
    // Pílulas (DCPills) — pill-navigation do EasyUI
    '.dc-pills{position:relative;display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:var(--dc-surface);',
    '  border:1px solid var(--dc-line);font-family:var(--dc-font)}',
    '.dc-pill{position:relative;z-index:1;height:26px;padding:0 12px;border:none;border-radius:999px;background:transparent;cursor:pointer;',
    '  color:var(--dc-text-2);font:500 12px var(--dc-font);display:inline-flex;align-items:center;gap:6px;white-space:nowrap;',
    '  transition:color var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-pill:hover,.dc-pill.dc-on{color:var(--dc-text)}',
    '.dc-pill:focus-visible{outline:2px solid var(--dc-text-2);outline-offset:1px}',
    '.dc-pill-ind{position:absolute;top:3px;bottom:3px;left:0;width:0;border-radius:999px;background:var(--dc-pill);',
    '  box-shadow:inset 0 0 0 1px var(--dc-line-2);pointer-events:none;',
    '  transition:left var(--dc-dur-morph) var(--dc-spring-morph),width var(--dc-dur-morph) var(--dc-spring-morph),opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-pill-ind:not([data-pronto]){transition:none}',
    // Seletor de formato na seção
    '.dc-fmt{margin-left:10px;vertical-align:6px}',
    // Modo fluxo
    '.dc-flow{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:1}',
    // Conectores finos com ponto no início (estilo FigJam), em violeta.
    '.dc-flow-edge{fill:none;stroke:var(--dc-flow);stroke-linecap:round;opacity:.85;',
    '  transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy),stroke-width var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-flow-dot{fill:var(--dc-flow);transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-flow-edge.dc-hi{opacity:1}',
    // Seta: cor da linha onde context-stroke existe; senão, a cor neutra do tema.
    '.dc-flow-edge.dc-dim,.dc-flow-dot.dc-dim,.dc-flow-label.dc-dim{opacity:.25}',
    '.dc-flow-label{position:absolute;transform:translate(-50%,-50%) scale(var(--dc-iz,1));white-space:nowrap;',
    '  padding:3px 9px;border-radius:999px;background:var(--dc-surface);color:var(--dc-text-2);box-shadow:var(--dc-shadow);',
    '  font:600 12px var(--dc-font);transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-flow-label.dc-hi{color:var(--dc-flow)}',
    'html.dc-flow-focus [data-dc-slot]{transition:opacity var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    'html.dc-flow-focus [data-dc-slot]:not(.dc-flow-path){opacity:.4}',
    // Linha do tempo de rodadas
    '@property --dc-iz{syntax:"<number>";inherits:false;initial-value:1}',
    '.dc-timeline{position:fixed;top:16px;left:16px;z-index:200;font-family:var(--dc-font);font-size:13px;color:var(--dc-text)}',
    '.dc-rp-cab{display:flex;align-items:center;height:40px;background:var(--dc-surface);border:1px solid var(--dc-line);border-radius:12px;box-shadow:var(--dc-shadow)}',
    '.dc-rp-cab button{display:flex;align-items:center;gap:8px;height:100%;padding:0 12px;border:0;background:none;color:var(--dc-text);font:inherit;cursor:pointer;',
    '  transition:background var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-rp-cab button:hover{background:var(--dc-pill)}',
    '.dc-rp-cab button:first-child{border-radius:11px 0 0 11px;font-weight:500}',
    '.dc-rp-cab button:last-child{border-radius:0 11px 11px 0}',
    '.dc-rp-cab button:only-child{border-radius:11px}',
    '.dc-rp-cab .dc-rp-chev{color:var(--dc-text-2)}',
    '.dc-rp-div{width:1px;align-self:stretch;background:var(--dc-line)}',
    '.dc-rp-n{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 4px;border:1.5px solid currentColor;border-radius:4px;',
    '  font:600 10.5px var(--dc-mono);color:var(--dc-text-2)}',
    '.dc-rp{width:264px;background:var(--dc-surface);border:1px solid var(--dc-line);border-radius:12px;box-shadow:var(--dc-shadow);overflow:hidden;',
    '  transform-origin:top left;animation:dc-menu-in var(--dc-dur-morph) var(--dc-spring-morph) both}',
    '.dc-rp-topo{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:11px 8px 10px 14px}',
    '.dc-rp-t{font-weight:600;font-size:14px}',
    '.dc-rp-s{color:var(--dc-text-2);font-size:12px;margin-top:2px;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.dc-rp-x{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:8px;background:none;color:var(--dc-text-2);cursor:pointer}',
    '.dc-rp-x:hover{background:var(--dc-pill);color:var(--dc-text)}',
    '.dc-rp-sec{border-top:1px solid var(--dc-line);padding:10px 14px 6px;font-size:11.5px;color:var(--dc-text-2)}',
    '.dc-rp-lista{list-style:none;margin:0;padding:2px 6px 8px}',
    '.dc-rp-it{display:flex;align-items:center;gap:10px;width:100%;padding:8px;border:0;border-radius:8px;background:none;color:var(--dc-text);',
    '  font:inherit;text-align:left;cursor:pointer;transition:background var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    '.dc-rp-it:hover,.dc-rp-it:focus-visible{background:var(--dc-pill);outline:none}',
    '.dc-rp-it[aria-current="page"]{background:var(--dc-pill);font-weight:500}',
    '.dc-rp-rot{display:flex;flex-direction:column;min-width:0}',
    '.dc-rp-pg{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.dc-rp-nome{color:var(--dc-text-2);font-size:11.5px;font-weight:400;max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.dc-rp-meta{margin-left:auto;flex:none;display:flex;align-items:center;gap:4px;color:var(--dc-text-2);font-size:11.5px;font-weight:400}',
    '.dc-rp-dot{width:6px;height:6px;border-radius:50%;flex:none;background:var(--dc-line-2)}',
    '.dc-rp-dot.dc-ok{background:var(--dc-ok)}',
    '.dc-rp-dot.dc-warn{background:var(--dc-warn)}',
    '.dc-tl-banner{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:200;display:flex;align-items:center;gap:12px;',
    '  padding:8px 8px 8px 14px;border-radius:10px;background:var(--dc-surface);color:var(--dc-text);border:1.5px solid var(--dc-warn-fg);',
    '  backdrop-filter:blur(8px);font:600 12.5px var(--dc-font);box-shadow:var(--dc-shadow)}',
    '.dc-tl-banner button{height:26px;padding:0 10px;border:1px solid var(--dc-sep);border-radius:7px;cursor:pointer;background:var(--dc-hover-2);',
    '  color:var(--dc-text);font:600 12px var(--dc-font)}',
    // Selos e painel do crítico
    '.dc-badges{display:inline-flex;gap:6px;margin-left:12px;vertical-align:6px}',
    '.dc-badge{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 9px;border-radius:999px;border:none;',
    '  background:var(--dc-surface-2);color:var(--dc-text-2);font:500 11.5px var(--dc-font);white-space:nowrap}',
    'button.dc-badge{cursor:pointer;transition:transform var(--dc-dur-snappy) var(--dc-spring-snappy),filter var(--dc-dur-snappy) var(--dc-spring-snappy)}',
    'button.dc-badge:active{transform:scale(.96)}',
    '.dc-badge.dc-ok{background:var(--dc-ok-bg);color:var(--dc-ok)}',
    '.dc-badge.dc-warn{background:var(--dc-warn-bg);color:var(--dc-warn)}',
    'button.dc-verdict:hover{filter:brightness(1.12)}',
    '.dc-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none;box-shadow:0 0 0 3px color-mix(in oklch, currentColor 18%, transparent)}',
    '.dc-roll{display:inline-block;overflow:hidden;height:1.3em;vertical-align:bottom;margin:0 -2px}',
    '.dc-roll-n{display:block;padding:0 2px;font-family:var(--dc-mono);font-variant-numeric:tabular-nums;',
    '  animation:dc-roll-in var(--dc-dur-resp) var(--dc-spring-resp) both}',
    '@keyframes dc-roll-in{from{transform:translateY(100%)}to{transform:none}}',
    // Gaveta (sheet do EasyUI): flutua, entra pela direita; sem scrim — o
    // canvas e o dock continuam usáveis com ela aberta.
    '.dc-critic{position:fixed;top:10px;right:10px;bottom:76px;width:400px;z-index:205;display:flex;flex-direction:column;',
    '  background:var(--dc-surface);color:var(--dc-text);border:1px solid var(--dc-line-2);border-radius:16px;box-shadow:var(--dc-shadow);',
    '  font:13px/1.45 var(--dc-font);animation:dc-gaveta-in var(--dc-dur-morph) var(--dc-spring-morph) both;overflow:hidden}',
    '@keyframes dc-gaveta-in{from{transform:translateX(calc(100% + 24px))}to{transform:none}}',
    '.dc-critic-tab tbody tr,.dc-critic-proc li{animation:dc-linha-in var(--dc-dur-morph) var(--dc-spring-morph) both;',
    '  animation-delay:calc(60ms + var(--i, 0) * 30ms)}',
    '@keyframes dc-linha-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.dc-st-cel{display:inline-flex;align-items:center;gap:6px}',
    '.dc-st-ico{width:18px;height:18px;border-radius:50%;display:inline-grid;place-items:center;flex:none;background:var(--dc-surface-2);color:var(--dc-text-3)}',
    '.dc-st-ok .dc-st-ico,.dc-proc-veio .dc-st-ico{background:var(--dc-ok-bg);color:var(--dc-ok)}',
    '.dc-st-falha .dc-st-ico{background:var(--dc-bad-bg);color:var(--dc-bad)}',
    '.dc-proc-faltou .dc-st-ico,.dc-proc-mudou .dc-st-ico{background:var(--dc-warn-bg);color:var(--dc-warn)}',
    '.dc-critic-h{display:flex;align-items:flex-start;gap:10px;padding:16px 16px 12px;border-bottom:1px solid var(--dc-sep)}',
    '.dc-critic-h .dc-ct-x{color:var(--dc-text-3)}',
    '.dc-critic-h .dc-ct-x:hover{background:var(--dc-hover);color:var(--dc-text)}',
    '.dc-critic-t{font-size:15px;font-weight:600;letter-spacing:-0.01em}',
    '.dc-critic-sub{color:var(--dc-text-3);font-size:12px;margin-top:2px}',
    '.dc-critic-body{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}',
    '.dc-critic-q{display:flex;flex-direction:column;gap:2px;padding:9px 11px;border-radius:8px;background:var(--dc-warn-bg);color:var(--dc-text)}',
    '.dc-critic-q b{color:var(--dc-warn-fg);font-size:12px}',
    '.dc-critic-tab{width:100%;border-collapse:collapse;font-size:12.5px}',
    '.dc-critic-tab th{text-align:left;font:500 11px var(--dc-font);color:var(--dc-text-3);text-transform:uppercase;letter-spacing:.06em;padding:4px 6px;border-bottom:1px solid var(--dc-sep)}',
    '.dc-critic-tab td{vertical-align:top;padding:7px 6px;border-bottom:1px solid var(--dc-sep)}',
    '.dc-critic-tab td:nth-child(2){white-space:nowrap}',
    '.dc-critic-id{font:500 11.5px var(--dc-mono);color:var(--dc-text-3)}',
    '.dc-st-falha td:nth-child(2){color:var(--dc-bad);font-weight:500}',
    '.dc-st-ok td:nth-child(2){color:var(--dc-ok-fg)}',
    '.dc-st-na td:nth-child(2){color:var(--dc-text-3)}',
    '.dc-critic-fix{margin-top:3px;color:var(--dc-text-2)}',
    '.dc-critic-rules{display:flex;gap:4px;margin-top:4px;flex-wrap:wrap}',
    '.dc-critic-rules .dc-badge{height:20px;font-size:11px;padding:0 7px}',
    '.dc-critic-proc{font-size:12.5px}',
    '.dc-critic-proc ul{list-style:none;margin:6px 0 0;padding:0}',
    '.dc-critic-proc li{display:flex;align-items:baseline;gap:6px;padding:5px 0;border-bottom:1px solid var(--dc-sep)}',
    '.dc-critic-proc .dc-badge{height:20px;font-size:11px;padding:0 7px;flex:none}',
    '.dc-proc-st{flex:none;min-width:74px;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}',
    '.dc-proc-faltou .dc-proc-st,.dc-proc-mudou .dc-proc-st{color:var(--dc-warn);font-weight:500}',
    '.dc-proc-veio .dc-proc-st{color:var(--dc-ok-fg)}',
    '.dc-proc-fora .dc-proc-st{color:var(--dc-text-2)}',
    '.dc-proc-nota{color:var(--dc-text-2)}',
    '.dc-critic-f{display:flex;flex-wrap:wrap;gap:4px 12px;padding:10px 14px;border-top:1px solid var(--dc-sep);font-size:11.5px;color:var(--dc-text-3)}',
    '.dc-critic-f b{color:var(--dc-text-2);font-weight:600}',
  ].join('\n');
  document.head.appendChild(s);
}

// Ícones lucide (https://lucide.dev, ISC), traço 1,75, currentColor.
const DC_ICONES = {
  pointer: <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"/>,
  hand: <><path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></>,
  interact: <><path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/></>,
  crosshair: <><circle cx="12" cy="12" r="10"/><path d="M22 12h-4M6 12H2M12 6V2M12 22v-4"/></>,
  plus: <path d="M5 12h14M12 5v14"/>,
  minus: <path d="M5 12h14"/>,
  dots: <><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></>,
  grip: <><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></>,
  x: <path d="M18 6 6 18M6 6l12 12"/>,
  check: <path d="M20 6 9 17l-5-5"/>,
  alert: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/></>,
  'chevron-down': <path d="m6 9 6 6 6-6"/>,
  'chevron-up': <path d="m18 15-6-6-6 6"/>,
  'chevron-left': <path d="m15 18-6-6 6-6"/>,
  'chevron-right': <path d="m9 18 6-6-6-6"/>,
  maximize: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>,
  'zoom-in': <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></>,
  copy: <><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></>,
  download: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>,
  trash: <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2"/>,
  message: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>,
  layers: <><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></>,
  'thumbs-up': <><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></>,
  'thumbs-down': <><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></>,
  sparkles: <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>,
  monitor: <><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></>,
  scan: <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>,
  'layout-grid': <><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></>,
  rows: <><rect width="18" height="7" x="3" y="3" rx="1"/><rect width="18" height="7" x="3" y="14" rx="1"/></>,
  workflow: <><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></>,
};
// Duração (ms) de uma spring da identidade, lida da variável CSS (respeita
// prefers-reduced-motion). Para timers que esperam uma transição acabar.
function dcDuracao(nome) {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dc-dur-' + nome));
  return Number.isFinite(v) ? v : 250;
}
function DCIcon({ nome, tam = 16, style }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', ...style }}>
      {DC_ICONES[nome]}
    </svg>
  );
}

// Pílulas com indicador que desliza (pill-navigation do EasyUI). itens:
// [{ id, label, icon? }]. papel: 'pressionado' (aria-pressed), 'radio'
// (radiogroup com setas e tabindex móvel) ou 'atual' (aria-current, navegação).
function DCPills({ itens, valor, onChange, rotulo, papel = 'pressionado', className = '', tag = 'div' }) {
  const ref = React.useRef(null);
  const indRef = React.useRef(null);
  const posicionar = React.useCallback(() => {
    const box = ref.current, ind = indRef.current;
    if (!box || !ind) return;
    const on = box.querySelector('.dc-pill.dc-on');
    if (!on) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1';
    ind.style.left = on.offsetLeft + 'px';
    ind.style.width = on.offsetWidth + 'px';
    // Primeira posição sem animar; depois desliza.
    if (!ind.dataset.pronto) requestAnimationFrame(() => { ind.dataset.pronto = '1'; });
  }, []);
  React.useLayoutEffect(posicionar, [valor, itens.length, posicionar]);
  React.useEffect(() => {
    const ro = new ResizeObserver(posicionar);
    if (ref.current) ro.observe(ref.current);
    if (document.fonts) document.fonts.ready.then(posicionar);
    return () => ro.disconnect();
  }, [posicionar]);
  const onKeyDown = papel !== 'radio' ? undefined : (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const i = itens.findIndex((it) => it.id === valor);
    const prox = itens[(i + d + itens.length) % itens.length].id;
    onChange(prox);
    const alvo = e.currentTarget;
    setTimeout(() => { const b = alvo.querySelector(`[data-dc-id="${prox}"]`); if (b) b.focus({ preventScroll: true }); }, 0);
  };
  const Tag = tag;
  return (
    <Tag ref={ref} className={'dc-pills ' + className} aria-label={rotulo} onKeyDown={onKeyDown}
      role={papel === 'radio' ? 'radiogroup' : tag === 'nav' ? undefined : 'group'}
      onPointerDown={(e) => e.stopPropagation()}>
      <span className="dc-pill-ind" ref={indRef} aria-hidden="true" />
      {itens.map((it) => {
        const on = it.id === valor;
        const a11y = papel === 'radio' ? { role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1 }
          : papel === 'atual' ? { 'aria-current': on ? 'page' : undefined } : { 'aria-pressed': on };
        return (
          <button key={String(it.id)} type="button" className={'dc-pill' + (on ? ' dc-on' : '')} data-dc-id={it.id} {...a11y}
            onClick={() => onChange(it.id)}>
            {it.icon && <DCIcon nome={it.icon} tam={14} />}{it.label}
          </button>
        );
      })}
    </Tag>
  );
}

// Número que rola ao mudar (badge do EasyUI): a key nova remonta o dígito,
// que entra de baixo com a spring responsive.
function DCRoll({ valor }) {
  return <span className="dc-roll"><span key={valor} className="dc-roll-n">{valor}</span></span>;
}

const DCCtx = React.createContext(null);
// Avaliações (avaliacoes.json): votos e comentários por artboard e por região.
// key de artboard = "<sectionId>/<artboardId>".
const DCAvalCtx = React.createContext(null);
const DC_AVAL_VAZIO = { versao: 1, artboards: {}, comentarios: [] };
function dcSlotKey(el) {
  const slot = el && el.closest && el.closest('[data-dc-slot]');
  const sec = el && el.closest && el.closest('[data-dc-section]');
  return slot && sec ? sec.dataset.dcSection + '/' + slot.dataset.dcSlot : null;
}

// Preferências da moldura, por navegador (localStorage), com aviso entre
// componentes via evento 'dc-pref'. Chaves: theme-v2 (system|light|dark,
// padrão dark; a chave antiga 'theme' é ignorada de propósito),
// layout (rows|grid).
const dcPrefs = {
  get(k, d) { try { const v = localStorage.getItem('dc-pref:' + k); return v == null ? d : v; } catch { return d; } },
  set(k, v) {
    try { localStorage.setItem('dc-pref:' + k, v); } catch {}
    window.dispatchEvent(new CustomEvent('dc-pref', { detail: { k, v } }));
  },
};
function useDcPref(k, d) {
  const [v, setV] = React.useState(() => dcPrefs.get(k, d));
  React.useEffect(() => {
    const on = (e) => { if (e.detail && e.detail.k === k) setV(e.detail.v); };
    window.addEventListener('dc-pref', on);
    return () => window.removeEventListener('dc-pref', on);
  }, [k]);
  return [v, (nv) => dcPrefs.set(k, nv)];
}
// Pede uma ação de zoom ao DCViewport. op: in | out | set (scale) | fit | frame (el?)
const dcZoom = (detail) => window.dispatchEvent(new CustomEvent('dc-zoom', { detail }));
// ── Ponte canvas ↔ agente: arquivos JSON na pasta da rodada ──────────────
// Leitura: fetch estático. Escrita: POST /__write/<nome> do serve.py (lista
// fechada) ou, dentro do omelette, o bridge dele.
async function dcRead(nome) {
  try {
    const r = await fetch('./' + nome, { cache: 'no-store' });
    if (!r.ok) return null;
    return JSON.parse(await r.text());
  } catch (e) {
    console.warn('[design-canvas] não consegui ler ' + nome + ':', e.message || e);
    return null;
  }
}
// Página atual: '' na raiz, ou o slug de paginas/<slug>/. Cada pergunta de design é uma
// página com seus próprios meta, críticas, avaliações e pedido.
function dcPaginaId() {
  const m = location.pathname.match(/^\/paginas\/([a-z0-9][a-z0-9-]{0,39})\//);
  return m ? m[1] : '';
}
function dcPaginaBase() { const id = dcPaginaId(); return id ? 'paginas/' + id + '/' : ''; }
async function dcWrite(nome, obj) {
  try {
    if (window.omelette && window.omelette.writeFile) { await window.omelette.writeFile(nome, JSON.stringify(obj)); return true; }
    const r = await fetch('/__write/' + dcPaginaBase() + nome, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
    return r.ok;
  } catch (e) {
    console.warn('[design-canvas] não consegui gravar ' + nome + ':', e.message || e);
    return false;
  }
}
// Arquivo JSON como estado React. Carrega uma vez; NÃO grava no carregamento
// (arquivo corrompido ou ausente fica intacto até o primeiro setValor);
// grava com debounce de 250ms, uma escrita por vez.
// merge(disco, local) opcional: antes de cada escrita relê o arquivo e mescla,
// pra não apagar o que outra aba (ou uma edição à mão) gravou; também mescla
// ao voltar o foco pra aba.
// Retorna [valor, setValor, ok]; setValor devolve Promise<boolean> que resolve
// quando a escrita que o inclui termina. ok = false se a última escrita falhou.
function useDcFile(nome, inicial, merge) {
  const [valor, setValorState] = React.useState(inicial);
  const [ok, setOk] = React.useState(true);
  const latest = React.useRef(inicial);
  const dirty = React.useRef(false);
  const timer = React.useRef(0);
  const chain = React.useRef(Promise.resolve());
  const pend = React.useRef([]);
  const mergeRef = React.useRef(merge);
  mergeRef.current = merge;
  React.useEffect(() => {
    let off = false;
    const usable = (v) => v && typeof v === 'object' && !Array.isArray(v);
    const load = (first) => dcRead(nome).then((v) => {
      if (off || !usable(v)) return;
      if (first && !dirty.current) { latest.current = v; setValorState(v); return; }
      if (mergeRef.current) { latest.current = mergeRef.current(v, latest.current); setValorState(latest.current); }
    });
    load(true);
    const onVis = () => { if (!document.hidden) load(false); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    return () => { off = true; document.removeEventListener('visibilitychange', onVis); window.removeEventListener('focus', onVis); };
  }, [nome]);
  const flush = React.useCallback(() => {
    const waiters = pend.current;
    pend.current = [];
    chain.current = chain.current.then(async () => {
      let toWrite = latest.current;
      if (mergeRef.current) {
        const disk = await dcRead(nome);
        if (disk && typeof disk === 'object' && !Array.isArray(disk)) {
          toWrite = mergeRef.current(disk, toWrite);
          latest.current = toWrite;
          setValorState(toWrite);
        }
      }
      const done = await dcWrite(nome, toWrite);
      setOk(done);
      waiters.forEach((w) => w(done));
    });
  }, [nome]);
  const setValor = React.useCallback((upd) => {
    dirty.current = true;
    const next = typeof upd === 'function' ? upd(latest.current) : upd;
    latest.current = next;
    setValorState(next);
    return new Promise((res) => {
      pend.current.push(res);
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 250);
    });
  }, [flush]);
  return [valor, setValor, ok];
}

// ── Normalização dos arquivos da ponte ─────────────────────────────────────
// Arquivo editado à mão pode ser JSON válido com formato errado; o render
// nunca pode quebrar por isso.
// Copia pra área de transferência; devolve se deu certo (API moderna, senão execCommand).
async function dcCopiar(txt) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(txt); return true; } } catch (e) {}
  try {
    const antes = document.activeElement; // select() rouba o foco; devolve depois
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (antes && antes !== document.body && antes.isConnected && antes.focus) antes.focus({ preventScroll: true });
    return !!ok;
  } catch (e) { return false; }
}
const dcObj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const dcArr = (x) => (Array.isArray(x) ? x : []);
const dcStr = (x) => (typeof x === 'string' ? x : x == null ? '' : String(x));
function dcNormAval(a) {
  const A = dcObj(a);
  const artboards = {};
  Object.entries(dcObj(A.artboards)).forEach(([k, v]) => { if (v && typeof v === 'object' && !Array.isArray(v)) artboards[k] = v; });
  const comentarios = dcArr(A.comentarios).filter((c) => c && typeof c === 'object' && !Array.isArray(c));
  return { ...A, versao: 1, artboards, comentarios };
}
// Mescla disco × memória: por artboard vence o "em" mais novo (empate: disco,
// preservando edição à mão); comentários = união sem duplicar.
function dcMergeAval(disk, local) {
  const D = dcNormAval(disk), L = dcNormAval(local);
  const artboards = { ...D.artboards };
  Object.entries(L.artboards).forEach(([k, v]) => {
    const d = artboards[k];
    if (!d || dcStr(v.em) > dcStr(d.em)) artboards[k] = v;
  });
  const seen = new Set();
  const comentarios = [];
  [...D.comentarios, ...L.comentarios].forEach((c) => {
    const k = [dcStr(c.em), dcStr(c.artboard), dcStr(c.texto)].join('|');
    if (!seen.has(k)) { seen.add(k); comentarios.push(c); }
  });
  comentarios.sort((a, b) => dcStr(a.em).localeCompare(dcStr(b.em)));
  return { ...D, ...L, versao: 1, artboards, comentarios };
}
function dcNormCriticas(x) {
  const out = {};
  Object.entries(dcObj(x)).forEach(([k, v]) => {
    const C = dcObj(v);
    out[k] = {
      ...C, veredito: dcStr(C.veredito), papel: dcStr(C.papel), rodada: dcStr(C.rodada),
      aposta: dcStr(C.aposta), tradeoff: dcStr(C.tradeoff), pergunta: dcStr(C.pergunta),
      criterios: dcArr(C.criterios).filter((c) => c && typeof c === 'object').map((c) => ({
        ...c, id: dcStr(c.id), status: dcStr(c.status), evidencia: dcStr(c.evidencia),
        correcao: dcStr(c.correcao), regras: dcArr(c.regras).map(dcStr),
      })),
      // Procedência da combinada (passo 8b): o que veio de cada origem.
      // Status fora da lista (depois de trim/minúsculas) ou item vazio: descartado.
      procedencia: dcArr(C.procedencia).filter((p) => p && typeof p === 'object')
        .map((p) => ({ origem: dcStr(p.origem), item: dcStr(p.item).trim(), status: dcStr(p.status).trim().toLowerCase(), nota: dcStr(p.nota) }))
        .filter((p) => p.item && Object.prototype.hasOwnProperty.call(DC_PROC, p.status))
        .sort((a, b) => DC_PROC[a.status][2] - DC_PROC[b.status][2]),
    };
  });
  return out;
}
// referencias.json: links só https, arquivo só caminho relativo dentro da pasta.
function dcNormRefs(x) {
  const R = dcObj(x);
  const itens = {};
  Object.entries(dcObj(R.itens)).forEach(([sid, lista]) => {
    itens[sid] = dcArr(lista).filter((r) => r && typeof r === 'object').map((r) => {
      const url = dcStr(r.mobbin_url).trim();
      const arq = dcStr(r.arquivo).trim();
      return { id: dcStr(r.id), app: dcStr(r.app), tela: dcStr(r.tela), plataforma: dcStr(r.plataforma), motivo: dcStr(r.motivo),
        // Link só pro próprio Mobbin; arquivo só caminho relativo simples (sem
        // .., sem \\, sem protocolo, sem barra inicial).
        mobbin_url: /^https:\/\/([a-z0-9-]+\.)*mobbin\.com(\/|$)/i.test(url) ? url : '',
        arquivo: /^[\p{L}\p{N}_ .-]+(\/[\p{L}\p{N}_ .-]+)*$/u.test(arq) && !arq.split('/').some((seg) => seg.trim() === '..' || seg.trim() === '.') ? arq : '' };
    });
  });
  return { aviso: dcStr(R.aviso), itens };
}
// Formato válido: chave própria de DC_FORMATOS (não 'toString', '__proto__'…).
const dcEhFormato = (f) => typeof f === 'string' && Object.prototype.hasOwnProperty.call(DC_FORMATOS, f);
// Há algum fluxo desenhável (de ≠ para)? Laço sozinho não liga o modo.
const dcTemFluxo = (meta) => !!meta && Object.values(meta.fluxos || {}).some((l) => l.some((f) => f.de !== f.para));
function dcNormMeta(m) {
  const M = dcObj(m);
  const variantes = {}, papeis = {};
  Object.entries(dcObj(M.variantes)).forEach(([k, v]) => {
    const V = dcObj(v);
    variantes[k] = { ...V, tipo: dcStr(V.tipo), frase: dcStr(V.frase), estados: dcArr(V.estados).map(dcStr),
      formatos: dcArr(V.formatos).map(dcStr).filter((f, i, a) => dcEhFormato(f) && a.indexOf(f) === i) };
  });
  Object.entries(dcObj(M.papeis)).forEach(([k, v]) => { const P = dcObj(v); papeis[k] = { modelo: dcStr(P.modelo), esforco: dcStr(P.esforco) }; });
  const fluxos = {};
  Object.entries(dcObj(M.fluxos)).forEach(([sid, lista]) => {
    fluxos[sid] = dcArr(lista).filter((f) => f && typeof f === 'object')
      .map((f) => ({ de: dcStr(f.de), para: dcStr(f.para), rotulo: dcStr(f.rotulo) }))
      .filter((f) => f.de && f.para);
  });
  // rodada_nomes: { "r1": "feed com o agente como fonte" } — frase curta do que a rodada perguntou.
  const rodadaNomes = {};
  Object.entries(dcObj(M.rodada_nomes)).forEach(([r, n]) => { if (/^r\d{1,2}$/.test(r) && dcStr(n).trim()) rodadaNomes[r] = dcStr(n).trim().slice(0, 80); });
  return { ...M, pagina: dcStr(M.pagina), variantes, papeis, fluxos, rodadaNomes, rodadas: dcArr(M.rodadas).map(dcStr).filter((r) => /^r\d{1,2}$/.test(r)) };
}

const DC_MOD = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';

// Recursively unwrap React.Fragment so <>…</> grouping doesn't hide
// DCSection/DCArtboard children from the type-based walks below.
function dcFlatten(children) {
  const out = [];
  React.Children.forEach(children, (c) => {
    if (c && c.type === React.Fragment) out.push(...dcFlatten(c.props.children));
    else out.push(c);
  });
  return out;
}

// ─────────────────────────────────────────────────────────────
// DesignCanvas — stateful wrapper around the pan/zoom viewport.
// Owns runtime state (per-section order, renamed titles/labels, hidden
// artboards, focused artboard). Order/titles/labels/hidden persist to a
// .design-canvas.state.json
// sidecar next to the HTML. Reads go via plain fetch() so the saved
// arrangement is visible anywhere the HTML + sidecar are served together
// (omelette preview, direct link, downloaded zip). Writes go through
// dcWrite: POST /__write no serve.py, ou o bridge window.omelette quando existe.
// Focus is ephemeral.
// ─────────────────────────────────────────────────────────────
const DC_STATE_FILE = '.design-canvas.state.json';

function DesignCanvas({ children, minScale, maxScale, style }) {
  const [state, setState] = React.useState({ sections: {}, focus: null });
  // Tema e organização: aplicados no <html> pra valer na chrome fixa também.
  const [themePref] = useDcPref('theme-v2', 'dark');
  const [layoutPref] = useDcPref('layout', 'rows');
  const [flowPref] = useDcPref('flow', 'off');
  // O atalho F (no inspector) só liga o modo quando há fluxo declarado.
  React.useEffect(() => { window.__dcTemFluxos = dcTemFluxo(meta); });
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => { document.documentElement.dataset.dcTheme = themePref === 'system' ? (mq.matches ? 'dark' : 'light') : themePref; };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [themePref]);
  React.useEffect(() => { document.documentElement.dataset.dcLayout = layoutPref; }, [layoutPref]);
  const [avalRaw, setAval, avalOk] = useDcFile('avaliacoes.json', DC_AVAL_VAZIO, dcMergeAval);
  // Fechar esconde o aviso de erro; a próxima gravação (que muda avalRaw) mostra de novo se falhar.
  const [erroFechado, setErroFechado] = React.useState(false);
  React.useEffect(() => setErroFechado(false), [avalRaw]);
  // Escritos pelo agente (repensar-tela). Ausentes → selos e painel somem.
  const [meta, setMeta] = React.useState(null);
  const [criticas, setCriticas] = React.useState(null);
  const [criticPanel, setCriticPanel] = React.useState(null); // { sid, aba: 'critica'|'refs' }
  const [referencias, setReferencias] = React.useState(null);
  const [pedido, setPedido] = useDcFile('pedido.json', null);
  const [pedidoOpen, setPedidoOpen] = React.useState(false);
  React.useEffect(() => {
    dcRead('meta.json').then((m) => m && typeof m === 'object' && !Array.isArray(m) && setMeta(dcNormMeta(m)));
    // Rodada antiga mostra a crítica e as referências arquivadas com ela.
    const base = window.__dcRodada ? 'rodadas/' + window.__dcRodada + '/' : '';
    dcRead(base + 'criticas.json').then((c) => c && typeof c === 'object' && !Array.isArray(c) && setCriticas(dcNormCriticas(c)));
    dcRead(base + 'referencias.json').then((r) => r && typeof r === 'object' && !Array.isArray(r) && setReferencias(dcNormRefs(r)));
  }, []);
  const avalApi = React.useMemo(() => {
    const norm = dcNormAval;
    const now = () => new Date().toISOString();
    const patchAb = (key, p) => setAval((a) => { const n = norm(a); n.artboards[key] = { ...(n.artboards[key] || {}), ...p, em: now() }; return n; });
    return {
      aval: norm(avalRaw),
      ok: avalOk,
      tentarDeNovo: () => setAval((a) => a),
      somenteLeitura: !!window.__dcRodada,
      votar: (key, voto) => patchAb(key, { voto }),
      comentarArtboard: (key, texto) => patchAb(key, { comentario: texto }),
      comentarRegiao: (c) => setAval((a) => { const n = norm(a); n.comentarios.push({ ...c, em: now() }); return n; }),
    };
  }, [avalRaw, setAval, avalOk]);
  // Hold rendering until the sidecar read settles so the saved order/titles
  // appear on first paint (no source-order flash). didRead gates writes until
  // the read settles so the empty initial state can't clobber a slow read;
  // skipNextWrite suppresses the one echo-write that would otherwise follow
  // hydration.
  const [ready, setReady] = React.useState(false);
  const didRead = React.useRef(false);
  const skipNextWrite = React.useRef(false);
  // Rascunhos combinados gerados em runtime (compose): [{ sectionId, id, label, width, height, html, bg }]
  const [extra, setExtra] = React.useState([]);

  React.useEffect(() => {
    let off = false;
    fetch('./' + DC_STATE_FILE)
      .then((r) => (r.ok ? r.json() : null))
      .then((saved) => {
        if (off || !saved || !saved.sections) return;
        skipNextWrite.current = true;
        setState((s) => ({ ...s, sections: saved.sections }));
      })
      .catch(() => {})
      .finally(() => { didRead.current = true; if (!off) setReady(true); });
    const t = setTimeout(() => { if (!off) setReady(true); }, 150);
    return () => { off = true; clearTimeout(t); };
  }, []);

  React.useEffect(() => {
    if (!didRead.current) return;
    if (skipNextWrite.current) { skipNextWrite.current = false; return; }
    const t = setTimeout(() => {
      if (window.__dcRodada) return; // rodada antiga: mexe só na tela, não grava
      dcWrite(DC_STATE_FILE, { sections: state.sections });
    }, 250);
    return () => clearTimeout(t);
  }, [state.sections]);

  // Runtime-generated artboards (compose drafts) get appended to their section
  // so they flow through DCSection's normal machinery (reorder, focus, delete,
  // rename) exactly like authored ones. Built before the registry so focus mode
  // sees them too.
  const augmented = dcFlatten(children).map((sec, i) => {
    if (!React.isValidElement(sec)) return sec;
    const keyed = (kids) => React.cloneElement(sec, { key: sec.key ?? ('dc' + i) }, kids);
    if (sec.type !== DCSection) return keyed(sec.props.children);
    const sid = sec.props.id ?? sec.props.title;
    const mine = extra.filter((e) => e.sectionId === sid);
    const base = React.Children.toArray(sec.props.children);
    if (!mine.length) return keyed(base);
    const extraEls = mine.map((e) => React.createElement(
      DCArtboard,
      { key: e.id, id: e.id, label: e.label, width: e.width, height: e.height, style: e.bg ? { background: e.bg } : undefined },
      React.createElement('div', { style: { width: '100%', height: '100%', overflow: 'auto' }, dangerouslySetInnerHTML: { __html: e.html } }),
    ));
    return keyed([...base, ...extraEls]);
  });

  // Build registries synchronously from children so FocusOverlay can read
  // them in the same render. Fragments are flattened; wrapping in other
  // elements still opts out of focus/reorder.
  const registry = {};     // slotId -> { sectionId, artboard }
  const sectionMeta = {};  // sectionId -> { title, subtitle, slotIds[] }
  const sectionOrder = [];
  augmented.forEach((sec) => {
    if (!sec || sec.type !== DCSection) return;
    const sid = sec.props.id ?? sec.props.title;
    if (!sid) return;
    sectionOrder.push(sid);
    const persisted = state.sections[sid] || {};
    const abs = [];
    dcFlatten(sec.props.children).forEach((ab) => {
      if (!ab || ab.type !== DCArtboard) return;
      const aid = ab.props.id ?? ab.props.label;
      if (aid) abs.push([aid, ab]);
    });
    // hidden is scoped to one source revision — when the agent regenerates
    // (artboard-ID set changes), prior deletes don't apply to new content.
    const srcKey = abs.map(([k]) => k).join('\x1f');
    const hidden = persisted.srcKey === srcKey ? (persisted.hidden || []) : [];
    const srcIds = [];
    abs.forEach(([aid, ab]) => {
      if (hidden.includes(aid)) return;
      registry[`${sid}/${aid}`] = { sectionId: sid, artboard: ab };
      srcIds.push(aid);
    });
    const kept = (persisted.order || []).filter((k) => srcIds.includes(k));
    sectionMeta[sid] = {
      title: persisted.title ?? sec.props.title,
      subtitle: sec.props.subtitle,
      slotIds: [...kept, ...srcIds.filter((k) => !kept.includes(k))],
    };
  });

  const api = React.useMemo(() => ({
    state,
    section: (id) => state.sections[id] || {},
    patchSection: (id, p) => setState((s) => ({
      ...s,
      sections: { ...s.sections, [id]: { ...s.sections[id], ...(typeof p === 'function' ? p(s.sections[id] || {}) : p) } },
    })),
    setFocus: (slotId) => setState((s) => ({ ...s, focus: slotId })),
    addArtboard: (entry) => setExtra((xs) => [...xs.filter((x) => x.id !== entry.id), entry]),
    meta, criticas, referencias,
    openCritic: (sid, aba = 'critica') => setCriticPanel((cur) => (cur && cur.sid === sid && cur.aba === aba ? null : { sid, aba })),
    openPedido: () => setPedidoOpen(true),
    formatosDe: (sid) => (meta && meta.variantes[sid] ? meta.variantes[sid].formatos.filter((f) => DC_FORMATOS[f]) : []),
    formatoDe: (sid) => {
      const decl = meta && meta.variantes[sid] ? meta.variantes[sid].formatos.filter((f) => DC_FORMATOS[f]) : [];
      if (!decl.length) return null;
      const cur = (state.sections[sid] || {}).formato;
      return decl.includes(cur) ? cur : decl[0];
    },
    setFormatoTodas: (f) => setState((st) => {
      const sections = { ...st.sections };
      Object.entries((meta && meta.variantes) || {}).forEach(([sid, v]) => {
        if (v.formatos.includes(f)) sections[sid] = { ...(sections[sid] || {}), formato: f };
      });
      return { ...st, sections };
    }),
  }), [state, meta, criticas, referencias]);

  // Esc exits focus; any outside pointerdown commits an in-progress rename.
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') api.setFocus(null); };
    const onPd = (e) => {
      const ae = document.activeElement;
      if (ae && ae.isContentEditable && !ae.contains(e.target)) ae.blur();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPd, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPd, true);
    };
  }, [api]);

  return (
    <DCCtx.Provider value={api}><DCAvalCtx.Provider value={avalApi}>
      <DCViewport minScale={minScale} maxScale={maxScale} style={style}>
        {ready && augmented}
        {ready && flowPref === 'on' && dcTemFluxo(meta) && <DCFlowLayer fluxos={meta.fluxos} deps={[state.sections, layoutPref]} />}
      </DCViewport>
      {state.focus && registry[state.focus] && (
        <DCFocusOverlay entry={registry[state.focus]} sectionMeta={sectionMeta} sectionOrder={sectionOrder} />
      )}
      <DCInspector />
      {!state.focus && meta && <DCTimeline rodadas={meta.rodadas} meta={meta} />}
      {pedidoOpen && <DCPedidoDialog meta={meta} pedido={pedido} onClose={() => setPedidoOpen(false)} onSave={setPedido} />}
      {!avalOk && !erroFechado && (
        <div className="dc-save-erro" role="alert">
          Não consegui salvar avaliacoes.json. O canvas está rodando pelo serve.py?
          <button onClick={avalApi.tentarDeNovo}>Tentar de novo</button>
          <button className="dc-aviso-x" aria-label="Fechar aviso" onClick={() => setErroFechado(true)}><DCIcon nome="x" tam={15} /></button>
        </div>
      )}
      {!state.focus && criticPanel && ((criticas && criticas[criticPanel.sid]) || (referencias && (referencias.itens[criticPanel.sid] || []).length > 0)) && (
        <DCCriticPanel sectionId={criticPanel.sid} critica={criticas && criticas[criticPanel.sid]} meta={meta}
          refs={(referencias && referencias.itens[criticPanel.sid]) || []} aviso={referencias ? referencias.aviso : ''}
          aba={criticPanel.aba} onAba={(aba) => setCriticPanel((cur) => ({ ...cur, aba }))}
          titulo={(sectionMeta[criticPanel.sid] || {}).title} onClose={() => setCriticPanel(null)} />
      )}
    </DCAvalCtx.Provider></DCCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────
// DCInspector — modelo "seleciona → age" com bottombar estilo Figma.
//   • tool 'select' (padrao): hover destaca a regiao inteligente sob o cursor;
//     click seleciona (outline azul persistente); click no fundo deszeleciona.
//   • tool 'interact': cliques passam pra tela mockada (usar drawer/abas ao vivo).
// Com um elemento selecionado, a bottombar oferece: Comentar ·
// + Compor (acumula na bandeja). So opera dentro de .dc-card (artboards).
// ─────────────────────────────────────────────────────────────
// Contorno do elemento sob o cursor (ou com comentário pendente). Pan e zoom
// por wheel/trackpad, "Ajustar tudo" e "Organizar" movem o canvas sem gerar
// mousemove, então a posição é relida a cada quadro e escrita direto no
// estilo, sem re-render.
function DCRealce({ el, rect }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    let id = 0, ultimo = '';
    const passo = () => {
      const box = ref.current;
      if (box && el) {
        const vivo = el.isConnected;
        const r = vivo ? el.getBoundingClientRect() : null;
        const chave = r ? r.left + ',' + r.top + ',' + r.width + ',' + r.height : '';
        if (chave !== ultimo) {
          ultimo = chave;
          box.style.display = r ? '' : 'none';
          if (r) Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        }
      }
      id = requestAnimationFrame(passo);
    };
    passo();
    return () => cancelAnimationFrame(id);
  }, [el]);
  return <div ref={ref} className="dc-inspector-overlay" style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }} />;
}

function DCInspector() {
  const ctx = React.useContext(DCCtx);
  const [tool, setTool] = React.useState('select'); // 'select' | 'hand' | 'interact'
  const [selected, setSelected] = React.useState(null); // { el, rect, ref, label, sectionTitle, tag, text }
  const [hovered, setHovered] = React.useState(null);
  const [pending, setPending] = React.useState(null); // { ref, rect } — congelado pro popup
  const [toast, setToast] = React.useState(null); // { title, txt }
  const avalCtx = React.useContext(DCAvalCtx);
  const [picks, setPicks] = React.useState([]); // [{ key, el, ref, label, sectionTitle, tag, text, color }]
  const [intent, setIntent] = React.useState('');

  const isPicked = selected && picks.some((p) => p.el === selected.el);
  const selPick = selected && picks.find((p) => p.el === selected.el);
  const selColor = selPick ? selPick.color : '#2563eb';

  const writeClip = (txt) => dcCopiar(txt); // mesmo caminho do diálogo (com reserva e foco devolvido)

  const flashToast = (txt, title = '✓ Copiado pro clipboard') => {
    setToast({ title, txt });
    setTimeout(() => setToast(null), 3500);
  };

  // Decoration: each picked element carries a persistent colored outline (its
  // source-variant color), and the current selection a blue outline. Painted on
  // the element itself so it lives inside the zoom/pan world and tracks position
  // + scale for free. Selection wins over a pick color while selected. Cleanup
  // clears the previous set before the next render re-applies.
  React.useEffect(() => {
    const dec = [];
    const put = (el, outline) => {
      if (!el) return;
      el.classList.add('dc-picked');
      el.style.outline = outline;
      el.style.outlineOffset = '2px';
      dec.push(el);
    };
    picks.forEach((p) => { if (!(selected && selected.el === p.el)) put(p.el, '2px solid ' + p.color); });
    if (selected) put(selected.el, '2.5px solid #2563eb');
    return () => dec.forEach((el) => {
      el.classList.remove('dc-picked', 'dc-pick-flash');
      el.style.outline = ''; el.style.outlineOffset = '';
    });
  }, [picks, selected]);

  // Action helpers operating on the current selection.
  const commentSel = () => {
    if (!selected) return;
    if (avalCtx && avalCtx.somenteLeitura) { flashToast('', 'Rodada antiga: só leitura'); return; }
    setPending({ ref: selected.ref, rect: selected.el.getBoundingClientRect(), key: dcSlotKey(selected.el),
      titulo: selected.label + ' · ' + dcRegionName(selected), regiao: dcRegionName(selected) });
  };
  const composeToggle = () => {
    if (!selected) return;
    const el = selected.el;
    if (picks.some((p) => p.el === el)) { setPicks((ps) => ps.filter((p) => p.el !== el)); return; }
    const meta = dcPickMeta(el);
    el.classList.add('dc-pick-flash');
    setTimeout(() => el.classList.remove('dc-pick-flash'), 420);
    setPicks((ps) => [...ps, { key: 'pk' + Date.now(), el, color: dcPickColor(meta.label), ...meta }]);
  };
  const fitView = () => dcZoom({ op: 'fit' });

  // Toast pedido por componentes fora do inspector (evento 'dc-toast').
  React.useEffect(() => {
    const on = (e) => flashToast((e.detail && e.detail.txt) || '', (e.detail && e.detail.title) || '');
    window.addEventListener('dc-toast', on);
    return () => window.removeEventListener('dc-toast', on);
  }, []);

  // Seleção exposta pro DCViewport (Shift+2 enquadra o artboard dela).
  React.useEffect(() => {
    window.__dcSelectedEl = selected ? selected.el : null;
    window.dispatchEvent(new CustomEvent('dc-select'));
  }, [selected]);

  // Tool shortcuts: V = selecionar, H = mão, I = interagir (ignored while
  // typing). Segurar Espaço = mão temporária (FigJam).
  React.useEffect(() => {
    const typing = () => {
      if (document.querySelector('.dc-modal')) return true; // modal aberto: teclado é dele
      const ae = document.activeElement;
      return ae && (ae.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
    };
    const onKey = (e) => {
      if (typing() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'v' || e.key === 'V') setTool('select');
      else if (e.key === 'h' || e.key === 'H') setTool('hand');
      else if (e.key === 'i' || e.key === 'I') setTool('interact');
      else if ((e.key === 'f' || e.key === 'F') && !e.repeat) {
        if (!window.__dcTemFluxos) { flashToast('', 'Sem fluxos declarados neste canvas (meta.fluxos).'); return; }
        dcPrefs.set('flow', dcPrefs.get('flow', 'off') === 'on' ? 'off' : 'on');
      }
      else if (e.key === ' ' && !e.repeat) { e.preventDefault(); document.body.classList.add('dc-hand', 'dc-hand-temp'); }
    };
    const onUp = (e) => {
      if (e.key !== ' ' || !document.body.classList.contains('dc-hand-temp')) return;
      document.body.classList.remove('dc-hand-temp');
      if (!document.body.classList.contains('dc-hand-tool')) document.body.classList.remove('dc-hand');
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onUp);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onUp); };
  }, []);

  React.useEffect(() => {
    const on = tool === 'hand';
    document.body.classList.toggle('dc-hand-tool', on);
    if (on) document.body.classList.add('dc-hand');
    else if (!document.body.classList.contains('dc-hand-temp')) document.body.classList.remove('dc-hand');
    if (on) setSelected(null);
  }, [tool]);

  React.useEffect(() => {
    if (tool !== 'select') { setHovered(null); return; }
    document.body.classList.add('dc-inspector-active');

    // Elements that are our own chrome — never selection targets.
    const SKIP = '.dc-bottombar,.dc-zoombar,.dc-compose-tray,.dc-inspector-toast,.dc-comment-popup,.dc-inspector-overlay,.dc-inspector-tooltip';
    const pick = (cx, cy) => {
      const raw = (document.elementsFromPoint(cx, cy) || []).find((n) => n && n.closest && !n.closest(SKIP));
      if (!raw || !raw.closest('.dc-card')) return null;
      return dcSmartRegion(raw);
    };

    let lastEl = null;
    const onMove = (e) => {
      if (pending) return;
      const region = pick(e.clientX, e.clientY);
      if (!region) { lastEl = null; setHovered(null); return; }
      if (region === lastEl) { setHovered((h) => h ? { ...h, mx: e.clientX, my: e.clientY } : h); return; }
      lastEl = region;
      const meta = dcPickMeta(region);
      setHovered({ el: region, rect: region.getBoundingClientRect(), tag: meta.tag, text: meta.text.slice(0, 80), label: meta.label, mx: e.clientX, my: e.clientY });
    };

    const onClickCapture = (e) => {
      // Cliques na propria chrome (bottombar, bandeja, toast) passam direto.
      if (e.target.closest && e.target.closest('.dc-bottombar,.dc-zoombar,.dc-compose-tray,.dc-inspector-toast')) return;
      if (document.body.classList.contains('dc-hand')) return; // Espaço segurado: só move
      if (pending) {
        if (!e.target.closest('.dc-comment-popup,.dc-bottombar')) { e.preventDefault(); e.stopPropagation(); setPending(null); }
        return;
      }
      const region = pick(e.clientX, e.clientY);
      if (!region) { setSelected(null); return; } // clique no fundo deszeleciona
      e.preventDefault(); e.stopPropagation();
      const meta = dcPickMeta(region);
      setSelected({ el: region, rect: region.getBoundingClientRect(), ...meta });
    };

    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); if (pending) setPending(null); else setSelected(null); }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('click', onClickCapture, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('dc-inspector-active');
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('click', onClickCapture, true);
      document.removeEventListener('keydown', onKey);
      setHovered(null);
    };
  }, [tool, pending]);

  // posicao do popup ancorada no elemento pendente, com fallback se nao couber
  const popupPos = React.useMemo(() => {
    if (!pending) return null;
    const r = pending.rect;
    const W = 340, H = 220;
    let left = r.left + r.width / 2 - W / 2;
    let top = r.bottom + 8;
    if (top + H > window.innerHeight - 12) top = Math.max(12, r.top - H - 8);
    if (left < 12) left = 12;
    if (left + W > window.innerWidth - 12) left = window.innerWidth - W - 12;
    return { left, top };
  }, [pending]);

  return (
    <>
      {tool === 'select' && !pending && hovered && (
        <>
          <DCRealce el={hovered.el} rect={hovered.rect} />
          {/* Sem tooltip no hover: o contorno basta (tag/texto era info de dev). */}
        </>
      )}

      {pending && (
        <>
          <DCRealce el={pending.el} rect={pending.rect} />
          <DCCommentPopup
            pos={popupPos}
            onCancel={() => setPending(null)}
            titulo={pending.titulo}
            onSave={(texto) => {
              const p = pending;
              setPending(null);
              if (!avalCtx || !p.key) return;
              avalCtx.comentarRegiao({ artboard: p.key, regiao: p.regiao, ref: p.ref, texto }).then((saved) => {
                if (saved) { flashToast('', '✓ Comentário salvo em avaliacoes.json'); return; }
                writeClip(dcBuildPrompt(p.ref, texto));
                flashToast('Copiei o comentário como prompt: cole no chat.', 'Não consegui salvar em avaliacoes.json');
              });
            }}
          />
        </>
      )}

      {toast && (
        <div className="dc-inspector-toast">
          <strong>{toast.title}</strong>
          {toast.txt ? '\n' + toast.txt : ''}
        </div>
      )}

      <DCBottombar
        tool={tool}
        onTool={setTool}
        selected={selected}
        selColor={selColor}
        isPicked={isPicked}
        pickCount={picks.length}
        onComment={commentSel}
        onCompose={composeToggle}
        onFit={fitView}
      />

      <DCZoomBar />

      <DCComposeTray
        picks={picks}
        intent={intent}
        active={false}
        onIntent={setIntent}
        onRemove={(key) => setPicks((ps) => ps.filter((p) => p.key !== key))}
        onClear={() => setPicks([])}
        onHover={(key) => {
          const p = picks.find((x) => x.key === key);
          if (!p || !p.el) return;
          p.el.classList.remove('dc-pick-flash');
          void p.el.offsetWidth; // reflow so the animation can replay
          p.el.classList.add('dc-pick-flash');
          setTimeout(() => p.el && p.el.classList.remove('dc-pick-flash'), 420);
        }}
        onGenerate={() => {
          // 1) rascunho instantaneo no canvas (stitch no browser)
          const stitched = dcStitchPicks(picks);
          if (stitched && ctx && ctx.addArtboard) {
            ctx.addArtboard({
              sectionId: stitched.sectionId,
              id: 'combo-' + Date.now(),
              label: '✦ Combinada (rascunho)',
              width: stitched.width, height: stitched.height, bg: stitched.bg, html: stitched.html,
            });
          }
          // 2) prompt pronto pra eu reconciliar numa versao polida
          const prompt = dcBuildComposePrompt(picks, intent);
          writeClip(prompt);
          flashToast(stitched
            ? 'Rascunho combinado adicionado ao canvas ✦  ·  prompt copiado — me mande pra eu reconciliar numa versão polida.'
            : prompt);
        }}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// DCComposeTray — running list of elements picked across variants, grouped
// by source variant (color-coded), with an intent field + generate button.
// "Gerar variante combinada" copies a structured prompt the agent reads to
// build the new combined variant.
// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// DCBottombar — barra inferior central (estilo Figma). Esquerda: toggle de
// ferramenta Selecionar/Interagir. Centro: acoes da selecao atual (ativam so
// com algo selecionado). Direita: ajustar a tela.
// ─────────────────────────────────────────────────────────────
function DCBottombar({ tool, onTool, selected, selColor, isPicked, onComment, onCompose }) {
  // Visualização na barra: ajustar tudo, organizar (linha/grade), modo fluxo.
  const ctxB = React.useContext(DCCtx);
  const [layout, setLayout] = useDcPref('layout', 'rows');
  const [flow, setFlow] = useDcPref('flow', 'off');
  const temFluxo = !!ctxB && dcTemFluxo(ctxB.meta);
  // Indicador claro que desliza sob a ferramenta ativa (floating-action-dock).
  const toolsRef = React.useRef(null);
  const indRef = React.useRef(null);
  React.useLayoutEffect(() => {
    const on = toolsRef.current && toolsRef.current.querySelector('.dc-bar-tool.dc-on');
    const ind = indRef.current;
    if (!ind) return;
    if (!on) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1';
    ind.style.left = on.offsetLeft + 'px';
    ind.style.width = on.offsetWidth + 'px';
    if (!ind.dataset.pronto) requestAnimationFrame(() => { ind.dataset.pronto = '1'; });
  }, [tool]);
  return (
    <div className="dc-bottombar">
      <div className="dc-bar-tools" ref={toolsRef}>
      <span className="dc-bar-ind" ref={indRef} aria-hidden="true" />
      <button className={'dc-bar-tool dc-tip dc-tip-top' + (tool === 'select' ? ' dc-on' : '')}
        data-dc-tip="Selecionar (V)" aria-label="Selecionar" onClick={() => onTool('select')}>
        <DCIcon nome="pointer" tam={17} />
      </button>
      <button className={'dc-bar-tool dc-tip dc-tip-top' + (tool === 'hand' ? ' dc-on' : '')}
        data-dc-tip="Mão (H · ou segure Espaço)" aria-label="Mão" onClick={() => onTool('hand')}>
        <DCIcon nome="hand" tam={17} />
      </button>
      <button className={'dc-bar-tool dc-tip dc-tip-top' + (tool === 'interact' ? ' dc-on' : '')}
        data-dc-tip="Interagir com a tela (I)" aria-label="Interagir" onClick={() => onTool('interact')}>
        <DCIcon nome="interact" tam={17} />
      </button>
      </div>

      <div className="dc-bar-sep" />

      <button className="dc-bar-tool dc-tip dc-tip-top" data-dc-tip="Ajustar tudo (Shift+1)" aria-label="Ajustar tudo"
        onClick={() => dcZoom({ op: 'fit' })}>
        <DCIcon nome="scan" tam={17} />
      </button>
      <button className="dc-bar-tool dc-tip dc-tip-top" aria-pressed={layout === 'grid'}
        data-dc-tip={layout === 'grid' ? 'Uma linha por seção' : 'Grade · 3 por linha'}
        aria-label={layout === 'grid' ? 'Organizar em uma linha por seção' : 'Organizar em grade, 3 por linha'}
        onClick={() => { setLayout(layout === 'grid' ? 'rows' : 'grid'); setTimeout(() => dcZoom({ op: 'fit' }), 60); }}>
        <DCIcon nome={layout === 'grid' ? 'rows' : 'layout-grid'} tam={17} />
      </button>
      {temFluxo && (
        <button className="dc-bar-tool dc-tip dc-tip-top" aria-pressed={flow === 'on'} data-dc-tip="Modo fluxo (F)" aria-label="Modo fluxo"
          onClick={() => setFlow(flow === 'on' ? 'off' : 'on')}>
          <DCIcon nome="workflow" tam={17} />
        </button>
      )}

      <div className="dc-bar-sep" />

      {selected ? (
        <>
          <div className="dc-bar-sel">
            <span className="dc-bar-sel-dot" style={{ background: selColor }} />
            <span className="dc-bar-sel-txt"><b>{selected.label}</b> · {dcRegionName(selected)}</span>
          </div>
          <button className="dc-bar-btn" onClick={onComment}>
            <DCIcon nome="message" tam={15} />
            Comentar
          </button>
          <button className={'dc-bar-btn' + (isPicked ? ' dc-bar-on' : '')} onClick={onCompose}>
            <DCIcon nome="layers" tam={15} />
            {isPicked ? 'Na composição' : 'Compor'}
          </button>
        </>
      ) : (
        <span className="dc-bar-hint">{{ select: 'Clique num elemento pra selecionar', hand: 'Arraste pra mover o canvas', interact: 'Interagindo — clique pra usar a tela' }[tool]}</span>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DCZoomBar — canto inferior direito (estilo FigJam): − / % / + e um menu
// com zoom (inclusive no frame), organização e tema da moldura.
// ─────────────────────────────────────────────────────────────
function DCZoomBar() {
  const ctxZ = React.useContext(DCCtx);
  const [scale, setScale] = React.useState(() => window.__dcScale || 1);
  const [open, setOpen] = React.useState(false);
  const [theme, setTheme] = useDcPref('theme-v2', 'dark');
  const ref = React.useRef(null);
  React.useEffect(() => {
    const on = (e) => setScale(e.detail);
    window.addEventListener('dc-scale', on);
    return () => window.removeEventListener('dc-scale', on);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    const off = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', off, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off, true); document.removeEventListener('keydown', esc); };
  }, [open]);
  const act = (fn) => () => { fn(); setOpen(false); };
  const Item = ({ label, kbd, check, toggle, icon, onClick }) => (
    <button className="dc-mi" role={check === undefined ? 'menuitem' : toggle ? 'menuitemcheckbox' : 'menuitemradio'} aria-checked={check} onClick={onClick}>
      <span className="dc-mi-check">{check ? <DCIcon nome="check" tam={14} /> : null}</span>
      {icon && <DCIcon nome={icon} tam={15} style={{ color: 'var(--dc-text-2)' }} />}
      <span>{label}</span>
      {kbd && <span className="dc-mi-kbd">{kbd}</span>}
    </button>
  );
  const minus = <DCIcon nome="minus" />;
  const plus = <DCIcon nome="plus" />;
  return (
    <div className="dc-zoombar" ref={ref}>
      {ctxZ && ctxZ.meta && ctxZ.openPedido && (
        <>
          <button className="dc-bar-btn dc-primary" aria-label="Pedir variantes" disabled={!!window.__dcRodada}
            title={window.__dcRodada ? 'Rodada antiga: só leitura' : 'Configurar a próxima rodada de variantes'}
            onClick={() => ctxZ.openPedido()}>
            <DCIcon nome="plus" tam={15} />
            Variantes
          </button>
          <div className="dc-bar-sep" />
        </>
      )}
      <button className="dc-bar-tool" title={`Diminuir zoom (${DC_MOD}−)`} aria-label="Diminuir zoom" onClick={() => dcZoom({ op: 'out' })}>{minus}</button>
      <button className="dc-zoom-pct" aria-haspopup="menu" aria-expanded={open} aria-label={`Zoom ${Math.round(scale * 100)}%, abrir opções de visualização`} onClick={() => setOpen((o) => !o)}>
        {Math.round(scale * 100)}%
        <DCIcon nome="chevron-up" tam={13} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--dc-dur-snappy) var(--dc-spring-snappy)' }} />
      </button>
      <button className="dc-bar-tool" title={`Aumentar zoom (${DC_MOD}+)`} aria-label="Aumentar zoom" onClick={() => dcZoom({ op: 'in' })}>{plus}</button>
      {open && (
        <div className="dc-menu dc-zoom-menu" role="menu" onPointerDown={(e) => e.stopPropagation()}>
          <Item label="Aumentar zoom" kbd={`${DC_MOD}+`} onClick={act(() => dcZoom({ op: 'in' }))} />
          <Item label="Diminuir zoom" kbd={`${DC_MOD}−`} onClick={act(() => dcZoom({ op: 'out' }))} />
          <Item label="Zoom no frame" kbd="Shift+2" onClick={act(() => dcZoom({ op: 'frame' }))} />
          <hr />
          <Item label="50%" onClick={act(() => dcZoom({ op: 'set', scale: 0.5 }))} />
          <Item label="100%" kbd="Shift+0" onClick={act(() => dcZoom({ op: 'set', scale: 1 }))} />
          <Item label="200%" onClick={act(() => dcZoom({ op: 'set', scale: 2 }))} />
          {ctxZ && ctxZ.setFormatoTodas && Object.values((ctxZ.meta && ctxZ.meta.variantes) || {}).some((v) => v.formatos.length > 1) && (
            <>
              <hr />
              <div className="dc-menu-label">Formato de todas as seções</div>
              {(() => {
                const secs = Object.entries((ctxZ.meta && ctxZ.meta.variantes) || {}).filter(([, v]) => v.formatos.length > 1);
                const uniao = Object.keys(DC_FMT_NOMES).filter((f) => secs.some(([, v]) => v.formatos.includes(f)));
                const atuais = secs.map(([sid]) => ctxZ.formatoDe(sid));
                const todos = atuais.length && atuais.every((x) => x === atuais[0]) ? atuais[0] : null;
                return uniao.map((f) => (
                  <Item key={f} label={DC_FMT_NOMES[f]} check={todos === f} onClick={act(() => { ctxZ.setFormatoTodas(f); setTimeout(() => dcZoom({ op: 'fit' }), 80); })} />
                ));
              })()}
            </>
          )}
          <hr />
          <div className="dc-menu-label">Tema da moldura</div>
          <Item label="Sistema" icon="monitor" check={theme === 'system'} onClick={act(() => setTheme('system'))} />
          <Item label="Claro" icon="sun" check={theme === 'light'} onClick={act(() => setTheme('light'))} />
          <Item label="Escuro" icon="moon" check={theme === 'dark'} onClick={act(() => setTheme('dark'))} />
        </div>
      )}
    </div>
  );
}

function DCComposeTray({ picks, intent, active, onIntent, onRemove, onClear, onHover, onGenerate }) {
  if (!active && picks.length === 0) return null;
  const groups = [];
  const seen = {};
  picks.forEach((p) => {
    if (!(p.label in seen)) { seen[p.label] = groups.length; groups.push({ label: p.label, color: p.color, items: [] }); }
    groups[seen[p.label]].items.push(p);
  });
  const X = (
    <DCIcon nome="x" tam={14} />
  );
  return (
    <div className="dc-compose-tray" onPointerDown={(e) => e.stopPropagation()}>
      <div className="dc-ct-head">
        <DCIcon nome="layers" tam={16} />
        <span className="dc-ct-title">Compor variante</span>
        <span className="dc-ct-count">{picks.length} {picks.length === 1 ? 'elemento' : 'elementos'}</span>
        {picks.length > 0 && <button className="dc-ct-x dc-tip dc-tip-left dc-tip-light" data-dc-tip="Limpar seleção" aria-label="Limpar seleção" onClick={onClear}>{X}</button>}
      </div>

      {picks.length === 0 ? (
        <div className="dc-ct-empty">Clique em elementos de <b>qualquer variante</b> pra adicioná-los. Cada um fica marcado com a cor da variante de origem.</div>
      ) : (
        <div className="dc-ct-list">
          {groups.map((g) => (
            <div className="dc-ct-group" key={g.label}>
              <div className="dc-ct-group-h"><span className="dc-ct-dot" style={{ background: g.color }} />{g.label}</div>
              {g.items.map((p) => (
                <div className="dc-ct-chip" key={p.key} onMouseEnter={() => onHover(p.key)}>
                  <div className="dc-ct-chip-main">
                    <div className="dc-ct-chip-tag">&lt;{p.tag}&gt;</div>
                    {p.text && <div className="dc-ct-chip-text">{p.text.slice(0, 70)}</div>}
                  </div>
                  <button className="dc-ct-chip-rm dc-tip dc-tip-left dc-tip-light" data-dc-tip="Remover" aria-label="Remover elemento" onClick={() => onRemove(p.key)}>{X}</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="dc-ct-foot">
        <textarea value={intent} onChange={(e) => onIntent(e.target.value)}
          placeholder="Intenção da combinação (ex.: header da 1 + tabela densa da 2)…" />
        <div className="dc-ct-actions">
          <button className="dc-ct-gen" disabled={picks.length === 0} onClick={onGenerate}>
            Gerar variante combinada
          </button>
        </div>
      </div>
    </div>
  );
}

function DCCommentPopup({ titulo, pos, onCancel, onSave }) {
  const [value, setValue] = React.useState('');
  const ref = React.useRef(null);
  React.useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  const submit = () => {
    if (!value.trim()) return;
    onSave(value.trim());
  };
  return (
    <div className="dc-comment-popup" style={pos || { left: 20, top: 20 }}
      onClick={(e) => e.stopPropagation()}>
      <div className="dc-cp-ref"><b>Comentário em</b> {titulo}</div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Comentário sobre a região"
        placeholder="O que você mudaria aqui, e por quê?"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); }
          if (e.key === 'Escape') { e.preventDefault(); onCancel(); }
        }}
      />
      <div className="dc-cp-actions">
        <span className="dc-cp-hint">⌘/Ctrl + Enter salva</span>
        <button className="dc-cp-cancel" onClick={onCancel}>Cancelar</button>
        <button className="dc-cp-copy" onClick={submit} disabled={!value.trim()}>Salvar</button>
      </div>
    </div>
  );
}

// Monta prompt pronto pra colar no agente: ref + comentario formatados.
function dcBuildPrompt(refText, comment) {
  return refText + '\n\nComentario:\n' + comment;
}

// Nome de região legível pra designer (no lugar da tag HTML na barra).
const DC_REGION_NAMES = {
  main: 'área principal', header: 'cabeçalho', footer: 'rodapé', nav: 'navegação', aside: 'barra lateral',
  section: 'seção', article: 'bloco', form: 'formulário', table: 'tabela', thead: 'cabeçalho da tabela',
  tbody: 'linhas da tabela', tr: 'linha', ul: 'lista', ol: 'lista', li: 'item', button: 'botão', a: 'link',
  input: 'campo', select: 'seletor', textarea: 'campo de texto', img: 'imagem', svg: 'ícone',
  h1: 'título', h2: 'título', h3: 'subtítulo', h4: 'subtítulo', p: 'texto', label: 'rótulo',
};
function dcRegionName(sel) {
  const base = DC_REGION_NAMES[sel.tag] || 'bloco';
  const t = (sel.text || '').trim();
  if (!t || /^(main|header|nav|aside|footer)$/.test(sel.tag)) return base;
  return `${base} “${t.length > 22 ? t.slice(0, 22) + '…' : t}”`;
}

// Texto direto (apenas text nodes do elemento, sem descer)
function dcOwnText(el) {
  let t = '';
  for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue;
  return t.replace(/\s+/g, ' ').trim();
}

// Monta referencia textual pro clipboard. Inclui artboard, tag+texto,
// sibling-anterior (label), trilha de ancestrais com texto curto.
function dcBuildRef(el) {
  const slot = el.closest('[data-dc-slot]');
  const section = el.closest('[data-dc-section]');
  const card = el.closest('.dc-card');
  const label = (slot && slot.querySelector('.dc-labeltext .dc-editable')?.textContent) || (slot && slot.dataset.dcSlot) || '';
  const sectionTitle = (section && section.querySelector('.dc-sectionhead .dc-editable')?.textContent) || (section && section.dataset.dcSection) || '';
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);

  // Sibling anterior frequentemente e o "label" do campo (Field renderiza
  // <label> antes do <input>).
  const prev = el.previousElementSibling;
  const prevText = prev ? (prev.textContent || '').replace(/\s+/g, ' ').trim() : '';

  // Trilha de ancestrais com texto-proprio curto (ate o card). Captura agrupamentos.
  const ancestors = [];
  let cur = el.parentElement;
  let depth = 0;
  while (cur && cur !== card && depth < 10) {
    const own = dcOwnText(cur);
    if (own && own.length > 1 && own.length < 60) ancestors.unshift(own);
    cur = cur.parentElement;
    depth++;
  }

  const rect = el.getBoundingClientRect();
  const attrs = [];
  if (el.id) attrs.push(`id="${el.id}"`);
  if (el.getAttribute('role')) attrs.push(`role="${el.getAttribute('role')}"`);
  if (el.getAttribute('aria-label')) attrs.push(`aria-label="${el.getAttribute('aria-label')}"`);
  if (el.getAttribute('type')) attrs.push(`type="${el.getAttribute('type')}"`);

  const lines = ['@canvas-ref'];
  if (label) lines.push(`artboard: ${label}`);
  if (sectionTitle && sectionTitle !== label) lines.push(`secao: ${sectionTitle}`);
  lines.push(`elemento: <${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>`);
  if (text) lines.push(`texto: "${text}"`);
  if (prevText && prevText !== text && prevText.length < 80) lines.push(`label-anterior: "${prevText}"`);
  if (ancestors.length) lines.push(`trilha: ${ancestors.slice(-4).join(' › ')}`);
  lines.push(`bbox: ${Math.round(rect.width)}×${Math.round(rect.height)}`);
  return lines.join('\n');
}

// Compose: stable color per source-variant label (hashed into a fixed
// palette so a label keeps its color regardless of pick order).
const DC_PICK_COLORS = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#a855f7', '#06b6d4'];
function dcPickColor(label) {
  let h = 0;
  for (let i = 0; i < (label || '').length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
  return DC_PICK_COLORS[h % DC_PICK_COLORS.length];
}

// "Região inteligente": dado o elemento sob o cursor, sobe pra um container
// "significativo" (card / seção / barra) em vez de devolver o leaf ou o wrapper
// gigante. Heuristica: aparencia card-like (fundo+borda/raio/sombra) E ser um
// agrupamento (>=2 filhos) ou grande. Limitado ao .dc-card (artboard).
function dcIsRegion(el) {
  const cs = getComputedStyle(el);
  const bg = cs.backgroundColor;
  const hasBg = !!bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)';
  const radius = parseFloat(cs.borderTopLeftRadius) || 0;
  const hasBorder = parseFloat(cs.borderTopWidth) > 0;
  const hasShadow = !!cs.boxShadow && cs.boxShadow !== 'none';
  const cardLike = (hasBg && (hasBorder || hasShadow || radius >= 6)) || hasShadow || radius >= 10;
  if (!cardLike) return false;
  const r = el.getBoundingClientRect();
  return el.childElementCount >= 2 || r.width >= 200 || r.height >= 80;
}
function dcSmartRegion(el) {
  const card = el.closest('.dc-card');
  if (!card || el === card) return el;
  let cur = el;
  while (cur && cur !== card) {
    if (dcIsRegion(cur)) return cur;
    cur = cur.parentElement;
  }
  return el; // nada card-like no caminho — fica no elemento clicado
}

// Lightweight metadata for a picked element: which variant it came from, its
// tag/text, and the full textual ref (reused from the copy/comment flow).
function dcPickMeta(el) {
  const slot = el.closest('[data-dc-slot]');
  const section = el.closest('[data-dc-section]');
  const label = (slot && slot.querySelector('.dc-labeltext .dc-editable')?.textContent) || (slot && slot.dataset.dcSlot) || '—';
  const sectionTitle = (section && section.querySelector('.dc-sectionhead .dc-editable')?.textContent) || (section && section.dataset.dcSection) || '';
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
  return { ref: dcBuildRef(el), label, sectionTitle, tag, text };
}

// Builds the prompt the agent reads to assemble a new combined variant:
// intent + the picked regions grouped by source variant + full refs.
function dcBuildComposePrompt(picks, intent) {
  const groups = [];
  const seen = {};
  picks.forEach((p) => {
    if (!(p.label in seen)) { seen[p.label] = groups.length; groups.push({ label: p.label, items: [] }); }
    groups[seen[p.label]].items.push(p);
  });
  const lines = ['@compor-variante', ''];
  lines.push('Monte uma NOVA variante combinando os elementos selecionados abaixo,');
  lines.push('vindos de variantes diferentes do canvas.');
  lines.push('');
  lines.push('Intenção: ' + (intent.trim() || '(não informada — proponha a melhor combinação)'));
  lines.push('');
  lines.push('Regiões selecionadas:');
  let n = 1;
  groups.forEach((g) => {
    lines.push('');
    lines.push('— de "' + g.label + '":');
    g.items.forEach((p) => {
      const t = p.text ? ' "' + p.text.slice(0, 70) + (p.text.length > 70 ? '…' : '') + '"' : '';
      lines.push('  ' + (n++) + '. <' + p.tag + '>' + t);
    });
  });
  lines.push('');
  lines.push('Refs completas (pra você localizar cada região no código das variantes):');
  picks.forEach((p, i) => { lines.push(''); lines.push('[' + (i + 1) + ']'); lines.push(p.ref); });
  lines.push('');
  lines.push('Gere a nova variante como um novo artboard, no mesmo padrão do projeto');
  lines.push('(Shell + tokens + Ico, sem imports ES, Object.assign(window, …) no fim),');
  lines.push('compondo essas regiões de forma coerente — não cole pixel a pixel, reconcilie.');
  return lines.join('\n');
}

// Cor de fundo do primeiro ancestral nao-transparente (pra herdar no rascunho).
function dcNearestBgColor(el) {
  let cur = el;
  while (cur && cur.nodeType === 1) {
    const bg = getComputedStyle(cur).backgroundColor;
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') return bg;
    cur = cur.parentElement;
  }
  return '#ffffff';
}

// Clona um no com TODOS os estilos computados embutidos inline — vira
// autossuficiente (nao depende das classes/contexto do original). Mesmo
// documento, entao fontes/cores resolvem sem inlinar nada.
function dcCloneInline(src) {
  if (src.nodeType === 8 || (src.nodeType === 1 && src.tagName === 'SCRIPT')) return document.createTextNode('');
  const dst = src.cloneNode(false);
  if (src.nodeType === 1) {
    const cs = getComputedStyle(src);
    let txt = '';
    for (let i = 0; i < cs.length; i++) txt += cs[i] + ':' + cs.getPropertyValue(cs[i]) + ';';
    dst.setAttribute('style', txt + 'animation:none;transition:none;outline:none;');
  }
  for (let c = src.firstChild; c; c = c.nextSibling) dst.appendChild(dcCloneInline(c));
  return dst;
}

// Costura (browser, instantaneo): clona as regioes escolhidas e empilha num
// rascunho. Heuristicas pra ficar menos "colagem crua": (1) deduplica picks
// contidos noutro pick (mata header repetido quando se pega container+filho);
// (2) ordena pela posicao vertical na origem (header em cima, conteudo no
// meio); (3) fixa chrome — status bar no topo, tab-bar/nav no rodape; (4) zera
// margens entre fatias. NAO reconcilia conteudo cross-variante (dois headers
// "parecidos" de telas diferentes o browser nao funde — isso e o agente via
// @compor-variante). Retorna { sectionId, width, height, bg, html }.
function dcStitchPicks(picks) {
  let valid = picks.filter((p) => p.el && p.el.isConnected);
  if (!valid.length) return null;
  const sectionEl = valid[0].el.closest('[data-dc-section]');
  const sectionId = sectionEl ? sectionEl.dataset.dcSection : null;
  if (!sectionId) return null;

  // (1) dedup: descarta pick cujo elemento esta contido em outro pick
  valid = valid.filter((p, i) => !valid.some((q, j) => j !== i && q.el !== p.el && q.el.contains(p.el)));

  // (2)+(3) classifica cada pick na sua tela de origem e ordena
  const items = valid.map((p) => {
    const card = p.el.closest('.dc-card');
    const cr = card.getBoundingClientRect();
    const r = p.el.getBoundingClientRect();
    const topRel = cr.height ? (r.top - cr.top) / cr.height : 0;
    const botRel = cr.height ? (cr.bottom - r.bottom) / cr.height : 1;
    const wide = r.width > cr.width * 0.6;
    const isStatus = topRel < 0.04 && r.height < 48 && wide;
    const isNav = botRel < 0.05 && r.height < cr.height * 0.2 && wide;
    return { p, topRel, isStatus, isNav, w: p.el.offsetWidth, h: p.el.offsetHeight };
  });
  const rank = (it) => it.isStatus ? 0 : it.isNav ? 2 : 1;
  items.sort((a, b) => rank(a) - rank(b) || a.topRel - b.topRel);

  // (4) stitch
  const bg = dcNearestBgColor(valid[0].el);
  let width = 0, height = 0;
  const parts = items.map((it) => {
    width = Math.max(width, it.w); height += it.h;
    const clone = dcCloneInline(it.p.el);
    clone.style.flex = '0 0 auto';
    clone.style.margin = '0';
    clone.style.outline = 'none';
    return clone.outerHTML;
  });
  const wrap = document.createElement('div');
  wrap.setAttribute('style', `display:flex;flex-direction:column;align-items:stretch;width:100%;min-height:100%;background:${bg};`);
  wrap.innerHTML = parts.join('');
  return { sectionId, width: Math.max(width, 240), height: Math.max(height, 200), bg, html: wrap.outerHTML };
}

// ─────────────────────────────────────────────────────────────
// DCViewport — transform-based pan/zoom (internal)
//
// Input mapping (Figma-style):
//   • Cmd/Ctrl + wheel → zoom  (also trackpad pinch — browser reports ctrlKey;
//                               Safari gesture* events)
//   • plain wheel / trackpad scroll → pan
//   • middle-drag / primary-drag-on-bg → pan
//   • Shift+1 fit-to-content · Shift+0 reset 100%
//
// Transform state lives in a ref and is written straight to the DOM
// (translate3d + will-change) so wheel ticks don't go through React —
// keeps pans at 60fps on dense canvases.
// ─────────────────────────────────────────────────────────────
// Escreve --dc-iz direto nos consumidores (cabeçalhos de artboard, cabeçalhos de
// seção e tudo com .dc-iz). A lista fica em cache e é refeita quando o DOM do
// mundo muda; elemento novo recebe o valor atual na hora.
const dcIz = { nos: null, valor: '1', obs: null, mundo: null };
function dcIzAplicar(mundo, valor) {
  dcIz.valor = valor;
  if (dcIz.mundo !== mundo) {
    if (dcIz.obs) dcIz.obs.disconnect();
    dcIz.mundo = mundo; dcIz.nos = null;
    dcIz.obs = new MutationObserver(() => {
      dcIz.nos = null;
      // microtask: elementos montados depois do último zoom pegam o valor atual
      Promise.resolve().then(() => dcIzAplicar(dcIz.mundo, dcIz.valor));
    });
    dcIz.obs.observe(mundo, { childList: true, subtree: true });
  }
  if (!dcIz.nos) dcIz.nos = [...mundo.querySelectorAll('.dc-header, .dc-sectionhead, .dc-iz')];
  for (const n of dcIz.nos) if (n.style.getPropertyValue('--dc-iz') !== valor) n.style.setProperty('--dc-iz', valor);
}

function DCViewport({ children, minScale = 0.1, maxScale = 8, style = {} }) {
  const vpRef = React.useRef(null);
  const worldRef = React.useRef(null);
  const tf = React.useRef({ x: 0, y: 0, scale: 1 });
  // Persist viewport across reloads so the user lands back where they were
  // after an agent edit or browser refresh. The sandbox origin is already
  // per-project; pathname keeps multiple canvas files in one project apart.
  const tfKey = 'dc-viewport:' + location.pathname;
  const saveT = React.useRef(0);
  const invT = React.useRef(0);
  const assentarT = React.useRef(0);
  const assentarRef = React.useRef(null);
  const ultimoGesto = React.useRef({ cx: 0, cy: 0 });

  const lastPostedScale = React.useRef();
  // fase 'gesto' (wheel/pinça): só o transform se move. A compensação de layout
  // (cabeçalho e margem das seções) assenta uma vez, quando o gesto para; mudar
  // a cada tick desloca tudo abaixo e custava ~50 ms por quadro com 96 folhas.
  const apply = React.useCallback((fase) => {
    const { x, y, scale } = tf.current;
    const el = worldRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    clearTimeout(assentarT.current);
    if (fase === 'gesto') {
      assentarT.current = setTimeout(() => assentarRef.current && assentarRef.current(), 140);
    } else {
      // Consumidores internos: valor direto, sem herança (ver comentário do CSS).
      dcIzAplicar(el, String(1 / scale));
    }
    // Exposed for zoom-invariant chrome (labels, buttons, TweaksPanel): herdada
    // por todo o mundo, então só assenta depois que o gesto de zoom para.
    if (!el.style.getPropertyValue('--dc-inv-zoom')) el.style.setProperty('--dc-inv-zoom', String(1 / scale));
    clearTimeout(invT.current);
    invT.current = setTimeout(() => { el.style.setProperty('--dc-inv-zoom', String(1 / tf.current.scale)); }, 400);
    // Keep the host toolbar's % readout in sync with the canvas scale. Pan
    // ticks leave scale unchanged — skip the cross-frame post for those.
    if (lastPostedScale.current !== scale) {
      lastPostedScale.current = scale;
      window.parent.postMessage({ type: '__dc_zoom', scale }, '*');
      window.__dcScale = scale;
      window.dispatchEvent(new CustomEvent('dc-scale', { detail: scale }));
      if (fase !== 'gesto') window.dispatchEvent(new CustomEvent('dc-layout-settled'));
    }
    clearTimeout(saveT.current);
    saveT.current = setTimeout(() => {
      try { localStorage.setItem(tfKey, JSON.stringify(tf.current)); } catch {}
    }, 200);
  }, [tfKey]);

  // O gesto de zoom parou: aplica a compensação de layout de uma vez e mantém o
  // elemento sob o cursor no lugar (o reflow desloca o que está abaixo das seções).
  const assentar = React.useCallback(() => {
    const el = worldRef.current;
    if (!el) return;
    const { cx, cy } = ultimoGesto.current;
    const hit = document.elementFromPoint(cx, cy);
    const marker = hit && hit.closest ? hit.closest('[data-dc-slot],[data-dc-section]') : null;
    const y0 = marker ? marker.getBoundingClientRect().top : 0;
    dcIzAplicar(el, String(1 / tf.current.scale));
    if (marker) {
      const drift = marker.getBoundingClientRect().top - y0;
      if (Math.abs(drift) > 0.1) tf.current.y -= drift;
    }
    apply();
    window.dispatchEvent(new CustomEvent('dc-layout-settled'));
  }, [apply]);
  assentarRef.current = assentar;

  // Frame all artboards in view (Figma's Shift+1). Computes their combined
  // bounding box in world space from the current transform, then picks the
  // scale/offset that centers it with padding. Also the recovery path when a
  // restored transform would leave the canvas blank.
  const fitToContent = React.useCallback(() => {
    const vp = vpRef.current;
    if (!vp) return;
    const cards = [...vp.querySelectorAll('[data-dc-slot]')];
    if (!cards.length) return;
    cards.push(...vp.querySelectorAll('.dc-flow-edge, .dc-flow-label'));
    const t = tf.current;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    cards.forEach((c) => {
      const r = c.getBoundingClientRect();
      const wx = (r.left - t.x) / t.scale, wy = (r.top - t.y) / t.scale;
      minX = Math.min(minX, wx); minY = Math.min(minY, wy);
      maxX = Math.max(maxX, wx + r.width / t.scale); maxY = Math.max(maxY, wy + r.height / t.scale);
    });
    const bw = maxX - minX, bh = maxY - minY;
    if (!(bw > 0 && bh > 0)) return;
    const vr = vp.getBoundingClientRect();
    // Asymmetric padding: extra up top for the section title + artboard labels
    // that sit above each card (outside the measured card rects).
    // O painel de rodadas (topo à esquerda) não pode cobrir o título da 1ª seção.
    const padX = 80, padTop = 132 + (document.querySelector('.dc-timeline') ? 40 : 0), padBottom = 80;
    const scale = Math.min(maxScale, Math.max(minScale,
      Math.min((vr.width - padX * 2) / bw, (vr.height - padTop - padBottom) / bh)));
    t.scale = scale;
    t.x = (vr.width - bw * scale) / 2 - minX * scale;
    t.y = padTop - minY * scale;
    apply();
  }, [apply, minScale, maxScale]);

  // Zoom no frame (Shift+2): enquadra um artboard. Depois do apply, o reflow do
  // --dc-inv-zoom desloca o layout; uma segunda passada corrige a posição
  // medindo onde o card caiu de fato.
  const zoomToEl = React.useCallback((el) => {
    const vp = vpRef.current;
    if (!vp || !el) return;
    const t = tf.current;
    const r = el.getBoundingClientRect();
    const bw = r.width / t.scale, bh = r.height / t.scale;
    if (!(bw > 0 && bh > 0)) return;
    const wx = (r.left - t.x) / t.scale, wy = (r.top - t.y) / t.scale;
    const vr = vp.getBoundingClientRect();
    const padX = 64, padTop = 88, padBottom = 88;
    const availH = vr.height - padTop - padBottom;
    const scale = Math.min(maxScale, Math.max(minScale, Math.min((vr.width - padX * 2) / bw, availH / bh)));
    const tx = (vr.width - bw * scale) / 2, ty = padTop + (availH - bh * scale) / 2;
    t.scale = scale;
    t.x = tx - wx * scale;
    t.y = ty - wy * scale;
    apply();
    const r2 = el.getBoundingClientRect();
    t.x += tx - r2.left;
    t.y += ty - r2.top;
    apply();
  }, [apply, minScale, maxScale]);

  // Alvo do zoom no frame: artboard da seleção atual; sem seleção, o artboard
  // mais perto do centro da tela.
  const frameTarget = React.useCallback(() => {
    const vp = vpRef.current;
    if (!vp) return null;
    const sel = window.__dcSelectedEl;
    const slot = sel && sel.isConnected && sel.closest && sel.closest('[data-dc-slot]');
    if (slot) return slot.querySelector('.dc-card') || slot;
    const vr = vp.getBoundingClientRect();
    const cx = vr.left + vr.width / 2, cy = vr.top + vr.height / 2;
    let best = null, bd = Infinity;
    vp.querySelectorAll('[data-dc-slot] .dc-card').forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
      if (d < bd) { bd = d; best = c; }
    });
    return best;
  }, []);

  // Auto-frame on first open, and recover if a restored transform left no
  // artboard on screen (the blank-canvas trap). Runs once after content +
  // sidecar settle.
  React.useEffect(() => {
    const id = setTimeout(() => {
      const vp = vpRef.current;
      if (!vp) return;
      const cards = vp.querySelectorAll('[data-dc-slot]');
      if (!cards.length) return;
      const vr = vp.getBoundingClientRect();
      const visible = [...cards].some((c) => {
        const r = c.getBoundingClientRect();
        return r.right > vr.left + 24 && r.left < vr.right - 24 && r.bottom > vr.top + 24 && r.top < vr.bottom - 24;
      });
      let hadSaved = false;
      try { hadSaved = !!localStorage.getItem(tfKey); } catch {}
      if (!visible || !hadSaved) fitToContent();
    }, 320);
    return () => clearTimeout(id);
  }, [fitToContent, tfKey]);

  React.useLayoutEffect(() => {
    const flush = () => {
      clearTimeout(saveT.current);
      try { localStorage.setItem(tfKey, JSON.stringify(tf.current)); } catch {}
    };
    try {
      const s = JSON.parse(localStorage.getItem(tfKey) || 'null');
      if (s && Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.scale)) {
        tf.current = { x: s.x, y: s.y, scale: Math.min(maxScale, Math.max(minScale, s.scale)) };
        apply();
      }
    } catch {}
    // Flush on pagehide and unmount so a reload within the 200ms debounce
    // window doesn't drop the last pan/zoom.
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); flush(); };
  }, []);

  React.useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;

    const zoomAt = (cx, cy, factor, gesto = false) => {
      const r = vp.getBoundingClientRect();
      const px = cx - r.left, py = cy - r.top;
      const t = tf.current;
      const next = Math.min(maxScale, Math.max(minScale, t.scale * factor));
      const k = next / t.scale;
      if (gesto) {
        // wheel/pinça: só o transform; a compensação de layout assenta em assentar().
        ultimoGesto.current = { cx, cy };
        t.x = px - (px - t.x) * k;
        t.y = py - (py - t.y) * k;
        t.scale = next;
        apply('gesto');
        return;
      }
      // --dc-inv-zoom consumers (.dc-sectionhead's CSS zoom, each section's
      // marginBottom) reflow on every scale change, vertically shifting the
      // world layout — so a world point mathematically pinned under the cursor
      // drifts as you zoom (content creeps up on zoom-in, down on zoom-out).
      // Anchor the DOM element under the cursor instead: record its screen Y,
      // apply the transform + --dc-inv-zoom, then cancel whatever vertical
      // drift the reflow introduced so it stays put on screen.
      let marker = null, markerY0 = 0;
      if (k !== 1) {
        const hit = document.elementFromPoint(cx, cy);
        marker = hit && hit.closest ? hit.closest('[data-dc-slot],[data-dc-section]') : null;
        if (marker) markerY0 = marker.getBoundingClientRect().top;
      }
      // keep the world point under the cursor fixed
      t.x = px - (px - t.x) * k;
      t.y = py - (py - t.y) * k;
      t.scale = next;
      apply();
      if (marker) {
        // A pure zoom around (cx, cy) maps screen Y → cy + (Y - cy) * k. Any
        // departure after the --dc-inv-zoom reflow is the layout drift.
        const drift = marker.getBoundingClientRect().top - (cy + (markerY0 - cy) * k);
        if (Math.abs(drift) > 0.1) { t.y -= drift; apply(); }
      }
    };

    // Mouse-wheel vs trackpad-scroll heuristic. A physical wheel sends
    // line-mode deltas (Firefox) or large integer pixel deltas with no X
    // component (Chrome/Safari, typically multiples of 100/120). Trackpad
    // two-finger scroll sends small/fractional pixel deltas, often with
    // non-zero deltaX. ctrlKey is set by the browser for trackpad pinch.
    const isMouseWheel = (e) =>
      e.deltaMode !== 0 ||
      (e.deltaX === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 40);

    const onWheel = (e) => {
      e.preventDefault();
      if (isGesturing) return; // Safari: gesture* owns the pinch — discard concurrent wheels
      // Zoom requires Cmd/Ctrl (or trackpad pinch, which the browser reports as
      // ctrlKey). Everything else — plain mouse wheel or trackpad scroll — pans.
      if (e.ctrlKey || e.metaKey) {
        // Notched wheel → fixed step per click; smooth (trackpad pinch / mouse
        // smooth-scroll) → continuous factor.
        const factor = isMouseWheel(e)
          ? Math.exp(-Math.sign(e.deltaY) * 0.18)
          : Math.exp(-e.deltaY * 0.01);
        zoomAt(e.clientX, e.clientY, factor, true);
      } else {
        tf.current.x -= e.deltaX;
        tf.current.y -= e.deltaY;
        apply();
      }
    };

    // Safari sends native gesture* events for trackpad pinch with a smooth
    // e.scale; preferring these over the ctrl+wheel fallback gives a much
    // better feel there. No-ops on other browsers. Safari also fires
    // ctrlKey wheel events during the same pinch — isGesturing makes
    // onWheel drop those entirely so they neither zoom nor pan.
    let gsBase = 1;
    let isGesturing = false;
    const onGestureStart = (e) => { e.preventDefault(); isGesturing = true; gsBase = tf.current.scale; };
    const onGestureChange = (e) => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, (gsBase * e.scale) / tf.current.scale, true);
    };
    const onGestureEnd = (e) => { e.preventDefault(); isGesturing = false; };

    // Drag-pan: middle button anywhere, or primary button on canvas
    // background (anything that isn't an artboard or an inline editor).
    // Com a ferramenta Mão (body.dc-hand), arrastar em cima de artboard também move.
    let drag = null;
    const onPointerDown = (e) => {
      const hand = document.body.classList.contains('dc-hand');
      // Controles da chrome dentro do mundo (selos, botões) nunca iniciam pan.
      const onBg = !e.target.closest('[data-dc-slot], .dc-editable, button, a, input, textarea');
      if (!(e.button === 1 || (e.button === 0 && (onBg || hand)))) return;
      e.preventDefault();
      vp.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, lx: e.clientX, ly: e.clientY };
      vp.style.cursor = 'grabbing';
      document.body.classList.add('dc-panning');
    };
    // Mão ativa: clique não chega à tela mockada.
    const onClickHand = (e) => {
      if (document.body.classList.contains('dc-hand')) { e.preventDefault(); e.stopPropagation(); }
    };
    const onPointerMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      tf.current.x += e.clientX - drag.lx;
      tf.current.y += e.clientY - drag.ly;
      drag.lx = e.clientX; drag.ly = e.clientY;
      apply();
    };
    const onPointerUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      vp.releasePointerCapture(e.pointerId);
      drag = null;
      vp.style.cursor = '';
      document.body.classList.remove('dc-panning');
    };

    // Host-driven zoom (toolbar % menu). Zooms around viewport centre so the
    // visible midpoint stays fixed — matching the host's iframe-zoom feel.
    const onHostMsg = (e) => {
      const d = e.data;
      if (d && d.type === '__dc_set_zoom' && typeof d.scale === 'number') {
        const r = vp.getBoundingClientRect();
        zoomAt(r.left + r.width / 2, r.top + r.height / 2, d.scale / tf.current.scale);
      } else if (d && d.type === '__dc_probe') {
        // Host's [readyGen] reset asks whether a canvas is present; it
        // fires on the iframe's native 'load', which for canvases with
        // images/fonts is after our mount-time announce, so re-announce.
        // Clear the pan-tick guard so apply() re-posts the current scale
        // even if it's unchanged — the host just reset dcScale to 1.
        window.parent.postMessage({ type: '__dc_present' }, '*');
        lastPostedScale.current = undefined;
        apply();
      }
    };
    // Keyboard zoom shortcuts (Figma-style), ignored while typing/renaming.
    const onKeyVp = (e) => {
      if (document.querySelector('.dc-modal')) return; // modal aberto: sem zoom/pan por teclado
      const ae = e.target;
      if (ae && (ae.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) return;
      const r0 = vp.getBoundingClientRect();
      const ccx = r0.left + r0.width / 2, ccy = r0.top + r0.height / 2;
      if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) { e.preventDefault(); zoomAt(ccx, ccy, 1.25); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === '-' || e.key === '_')) { e.preventDefault(); zoomAt(ccx, ccy, 1 / 1.25); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.shiftKey && (e.key === '2' || e.key === '@')) { e.preventDefault(); zoomToEl(frameTarget()); return; }
      if (e.shiftKey && (e.key === '1' || e.key === '!')) { e.preventDefault(); fitToContent(); }
      else if (e.shiftKey && (e.key === '0' || e.key === ')')) {
        e.preventDefault();
        const r = vp.getBoundingClientRect();
        zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / tf.current.scale);
      }
    };
    // Pedidos de zoom da chrome (DCZoomBar, botão do artboard).
    const onZoomReq = (e) => {
      const d = e.detail || {};
      const r = vp.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (d.op === 'in') zoomAt(cx, cy, 1.25);
      else if (d.op === 'out') zoomAt(cx, cy, 1 / 1.25);
      else if (d.op === 'set' && d.scale > 0) zoomAt(cx, cy, d.scale / tf.current.scale);
      else if (d.op === 'fit') fitToContent();
      else if (d.op === 'frame') {
        const slot = d.el && d.el.closest ? d.el.closest('[data-dc-slot]') : null;
        zoomToEl(slot ? (slot.querySelector('.dc-card') || slot) : frameTarget());
      }
    };
    window.addEventListener('dc-zoom', onZoomReq);
    vp.addEventListener('click', onClickHand, true);
    window.addEventListener('keydown', onKeyVp);
    window.addEventListener('message', onHostMsg);
    // Announce canvas mode so the host toolbar proxies its % control here
    // instead of scaling the iframe element (which would just shrink the
    // viewport window of an infinite canvas). The apply() that follows emits
    // the initial __dc_zoom so the toolbar % is correct before first pinch.
    // lastPostedScale reset mirrors the __dc_probe handler: the layout
    // effect's restore-path apply() may already have posted the restored
    // scale (before __dc_present), so clear the guard to re-post it in order.
    window.parent.postMessage({ type: '__dc_present' }, '*');
    lastPostedScale.current = undefined;
    apply();

    vp.addEventListener('wheel', onWheel, { passive: false });
    vp.addEventListener('gesturestart', onGestureStart, { passive: false });
    vp.addEventListener('gesturechange', onGestureChange, { passive: false });
    vp.addEventListener('gestureend', onGestureEnd, { passive: false });
    vp.addEventListener('pointerdown', onPointerDown);
    vp.addEventListener('pointermove', onPointerMove);
    vp.addEventListener('pointerup', onPointerUp);
    vp.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('dc-zoom', onZoomReq);
      vp.removeEventListener('click', onClickHand, true);
      window.removeEventListener('keydown', onKeyVp);
      window.removeEventListener('message', onHostMsg);
      vp.removeEventListener('wheel', onWheel);
      vp.removeEventListener('gesturestart', onGestureStart);
      vp.removeEventListener('gesturechange', onGestureChange);
      vp.removeEventListener('gestureend', onGestureEnd);
      vp.removeEventListener('pointerdown', onPointerDown);
      vp.removeEventListener('pointermove', onPointerMove);
      vp.removeEventListener('pointerup', onPointerUp);
      vp.removeEventListener('pointercancel', onPointerUp);
    };
  }, [apply, minScale, maxScale, fitToContent, zoomToEl, frameTarget]);

  // Dot grid (blueprint / FigJam): um ponto por celula de 24px.
  // Gradiente (não data-URI) pra cor do ponto vir da variável do tema.
  const gridSvg = 'radial-gradient(circle at 1px 1px, var(--dc-dot) 1px, transparent 1.2px)';
  return (
    <div
      ref={vpRef}
      onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }}
      className="design-canvas"
      style={{
        height: '100vh', width: '100vw',
        background: DC.bg,
        overflow: 'hidden',
        overscrollBehavior: 'none',
        touchAction: 'none',
        position: 'relative',
        fontFamily: DC.font,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div
        ref={worldRef}
        style={{
          position: 'absolute', top: 0, left: 0,
          transformOrigin: '0 0',
          willChange: 'transform',
          width: 'max-content', minWidth: '100%',
          minHeight: '100%',
          padding: '60px 0 80px',
        }}
      >
        <div style={{ position: 'absolute', inset: -6000, backgroundImage: gridSvg, backgroundSize: '24px 24px', pointerEvents: 'none', zIndex: -1 }} />
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DCSection — editable title + h-row of artboards in persisted order
// ─────────────────────────────────────────────────────────────
function DCSection({ id, title, subtitle, children, gap = 48 }) {
  const ctx = React.useContext(DCCtx);
  const sid = id ?? title;
  const all = React.Children.toArray(dcFlatten(children));
  const artboards = all.filter((c) => c && c.type === DCArtboard);
  const rest = all.filter((c) => !(c && c.type === DCArtboard));
  const sec = (ctx && sid && ctx.section(sid)) || {};
  // Must match DesignCanvas's srcKey computation exactly (it filters falsy
  // IDs), or onDelete persists a srcKey that DesignCanvas never recognizes.
  const allIds = artboards.map((a) => a.props.id ?? a.props.label).filter(Boolean);
  const srcKey = allIds.join('\x1f');
  const hidden = sec.srcKey === srcKey ? (sec.hidden || []) : [];
  const srcOrder = allIds.filter((k) => !hidden.includes(k));

  const order = React.useMemo(() => {
    const kept = (sec.order || []).filter((k) => srcOrder.includes(k));
    return [...kept, ...srcOrder.filter((k) => !kept.includes(k))];
  }, [sec.order, srcOrder.join('|')]);

  const byId = Object.fromEntries(artboards.map((a) => [a.props.id ?? a.props.label, a]));
  // Organização: 'rows' (uma linha por seção) ou 'grid' (quebra a cada 3).
  const [layout] = useDcPref('layout', 'rows');
  const COLS = 3;
  const fmtSec = ctx && ctx.formatoDe ? ctx.formatoDe(sid) : null;
  const maxW = fmtSec ? DC_FORMATOS[fmtSec][0] : Math.max(260, ...order.map((k) => (byId[k] && byId[k].props.width) || 260));
  const rowStyle = layout === 'grid'
    ? { display: 'flex', flexWrap: 'wrap', columnGap: gap, rowGap: `calc(${gap}px + 36px * var(--dc-iz, 1))`,
        padding: '0 60px', alignItems: 'flex-start', boxSizing: 'border-box',
        width: COLS * maxW + (COLS - 1) * gap + 120 }
    : { display: 'flex', gap, padding: '0 60px', alignItems: 'flex-start', width: 'max-content' };

  // marginBottom counter-scales so the on-screen gap between sections stays
  // constant — otherwise at low zoom the (world-space) gap collapses while
  // the screen-constant sectionhead below it doesn't, and the title reads as
  // belonging to the section above. paddingBottom below is just enough for
  // the 24px artboard-header (abs-positioned above each card) plus ~8px, so
  // the title sits tight against its own row at every zoom.
  return (
    <div data-dc-section={sid}
      className="dc-iz" style={{ marginBottom: 'calc(80px * var(--dc-iz, 1))', position: 'relative' }}>
      <div style={{ padding: '0 60px' }}>
        <div className="dc-sectionhead" style={{ paddingBottom: 36 }}>
          <DCEditable tag="div" value={sec.title ?? title}
            onChange={(v) => ctx && sid && ctx.patchSection(sid, { title: v })}
            style={{ fontSize: 28, fontWeight: 600, color: DC.title, letterSpacing: -0.4, marginBottom: 6, display: 'inline-block' }} />
          <DCSectionBadges sid={sid} ctx={ctx} />
          {ctx && ctx.formatosDe && ctx.formatosDe(sid).length > 1 && (
            <DCPills className="dc-fmt" papel="radio" rotulo={'Formato de ' + (sec.title ?? title ?? sid)}
              itens={ctx.formatosDe(sid).map((f) => ({ id: f, label: DC_FMT_NOMES[f] }))}
              valor={ctx.formatoDe(sid)} onChange={(f) => ctx.patchSection(sid, { formato: f })} />
          )}
          {subtitle && <div style={{ fontSize: 16, color: DC.subtitle }}>{subtitle}</div>}
        </div>
      </div>
      <div style={rowStyle}>
        {order.map((k) => (
          <DCArtboardFrame key={k} sectionId={sid} artboard={byId[k]} order={order} formato={ctx && ctx.formatoDe ? ctx.formatoDe(sid) : null}
            label={(sec.labels || {})[k] ?? byId[k].props.label}
            onRename={(v) => ctx && ctx.patchSection(sid, (x) => ({ labels: { ...x.labels, [k]: v } }))}
            onReorder={(next) => ctx && ctx.patchSection(sid, { order: next })}
            onDelete={() => ctx && ctx.patchSection(sid, (x) => ({
              hidden: [...(x.srcKey === srcKey ? (x.hidden || []) : []), k],
              srcKey,
            }))}
            onFocus={() => ctx && ctx.setFocus(`${sid}/${k}`)} />
        ))}
      </div>
      {rest}
    </div>
  );
}

// DCArtboard — marker; rendered by DCArtboardFrame via DCSection.
function DCArtboard() { return null; }

// Per-artboard export (kind: 'png' | 'html'). Both paths share the same
// self-contained clone: computed styles baked in, @font-face / <img> /
// inline-style background-image urls inlined as data URIs. PNG wraps the
// clone in foreignObject→canvas at 3× the artboard's natural width×height
// (same pipeline the host uses for page captures); HTML wraps it in a
// minimal standalone document. Both are independent of viewport zoom.
async function dcExport(node, w, h, name, kind) {
  try { await document.fonts.ready; } catch {}
  const toDataURL = (url) => fetch(url).then((r) => r.blob()).then((b) => new Promise((res) => {
    const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(url); fr.readAsDataURL(b);
  })).catch(() => url);

  // Collect @font-face rules. ss.cssRules throws SecurityError on
  // cross-origin sheets (e.g. fonts.googleapis.com) — in that case fetch
  // the CSS text directly (those endpoints send ACAO:*) and regex-extract
  // the blocks. @import and @media/@supports are walked so nested
  // @font-face rules aren't missed.
  const fontRules = [], pending = [], seen = new Set();
  const scrapeCss = (href) => {
    if (seen.has(href)) return; seen.add(href);
    pending.push(fetch(href).then((r) => r.text()).then((css) => {
      for (const m of css.match(/@font-face\s*{[^}]*}/g) || []) fontRules.push({ css: m, base: href });
      for (const m of css.matchAll(/@import\s+(?:url\()?['"]?([^'")\s;]+)/g))
        scrapeCss(new URL(m[1], href).href);
    }).catch(() => {}));
  };
  const walk = (rules, base) => {
    for (const r of rules) {
      if (r.type === CSSRule.FONT_FACE_RULE) fontRules.push({ css: r.cssText, base });
      else if (r.type === CSSRule.IMPORT_RULE && r.styleSheet) {
        const ibase = r.styleSheet.href || base;
        try { walk(r.styleSheet.cssRules, ibase); } catch { scrapeCss(ibase); }
      } else if (r.cssRules) walk(r.cssRules, base);
    }
  };
  for (const ss of document.styleSheets) {
    const base = ss.href || location.href;
    try { walk(ss.cssRules, base); } catch { if (ss.href) scrapeCss(ss.href); }
  }
  while (pending.length) await pending.shift();
  const fontCss = (await Promise.all(fontRules.map(async (rule) => {
    let out = rule.css, m; const re = /url\((['"]?)([^'")]+)\1\)/g;
    while ((m = re.exec(rule.css))) {
      if (m[2].indexOf('data:') === 0) continue;
      let abs; try { abs = new URL(m[2], rule.base).href; } catch { continue; }
      out = out.split(m[0]).join('url("' + await toDataURL(abs) + '")');
    }
    return out;
  }))).join('\n');

  const cloneStyled = (src) => {
    if (src.nodeType === 8 || (src.nodeType === 1 && src.tagName === 'SCRIPT')) return document.createTextNode('');
    const dst = src.cloneNode(false);
    if (src.nodeType === 1) {
      const cs = getComputedStyle(src); let txt = '';
      for (let i = 0; i < cs.length; i++) txt += cs[i] + ':' + cs.getPropertyValue(cs[i]) + ';';
      dst.setAttribute('style', txt + 'animation:none;transition:none;');
      if (src.tagName === 'CANVAS') try { const im = document.createElement('img'); im.src = src.toDataURL(); im.setAttribute('style', txt); return im; } catch {}
    }
    for (let c = src.firstChild; c; c = c.nextSibling) dst.appendChild(cloneStyled(c));
    return dst;
  };
  const clone = cloneStyled(node);
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  // Drop the card's own shadow/radius so the export is a flush w×h rect;
  // the artboard's own background (if any) is already in the computed style.
  clone.style.boxShadow = 'none'; clone.style.borderRadius = '0';

  const jobs = [];
  clone.querySelectorAll('img').forEach((el) => {
    const s = el.getAttribute('src');
    if (s && s.indexOf('data:') !== 0) jobs.push(toDataURL(el.src).then((d) => el.setAttribute('src', d)));
  });
  [clone, ...clone.querySelectorAll('*')].forEach((el) => {
    const bg = el.style.backgroundImage; if (!bg) return;
    let m; const re = /url\(["']?([^"')]+)["']?\)/g;
    while ((m = re.exec(bg))) {
      const tok = m[0], url = m[1];
      if (url.indexOf('data:') === 0) continue;
      jobs.push(toDataURL(url).then((d) => { el.style.backgroundImage = el.style.backgroundImage.split(tok).join('url("' + d + '")'); }));
    }
  });
  await Promise.all(jobs);

  const xml = new XMLSerializer().serializeToString(clone);
  const save = (blob, ext) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name + '.' + ext; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  if (kind === 'html') {
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>' + name + '</title>' +
      (fontCss ? '<style>' + fontCss + '</style>' : '') +
      '</head><body style="margin:0">' + xml + '</body></html>';
    return save(new Blob([html], { type: 'text/html' }), 'html');
  }

  // PNG: the SVG's own width/height must be the output resolution — an
  // <img>-loaded SVG rasterizes at its intrinsic size, so sizing it at 1×
  // and ctx.scale()-ing up would just upscale a 1× bitmap. viewBox maps the
  // w×h foreignObject onto the px·w × px·h SVG canvas so the browser renders
  // the HTML at full resolution.
  const px = 3;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w * px + '" height="' + h * px +
    '" viewBox="0 0 ' + w + ' ' + h + '"><foreignObject width="' + w + '" height="' + h + '">' +
    (fontCss ? '<style><![CDATA[' + fontCss + ']]></style>' : '') + xml + '</foreignObject></svg>';
  const img = new Image();
  await new Promise((res, rej) => {
    img.onload = res; img.onerror = () => rej(new Error('svg load failed'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  const cv = document.createElement('canvas');
  cv.width = w * px; cv.height = h * px;
  cv.getContext('2d').drawImage(img, 0, 0);
  cv.toBlob((blob) => save(blob, 'png'), 'image/png');
}

function DCArtboardFrame({ sectionId, artboard, label, order, onRename, onReorder, onFocus, onDelete, formato }) {
  const { id: rawId, label: rawLabel, style = {} } = artboard.props;
  const { width, height, children } = dcComFormato(artboard.props, formato);
  const id = rawId ?? rawLabel;
  const ref = React.useRef(null);
  const cardRef = React.useRef(null);
  const menuRef = React.useRef(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const avalCtx = React.useContext(DCAvalCtx);

  // ⋯ menu: close on any outside pointerdown. Two-click delete lives inside
  // the menu — first click arms the row, second commits; closing disarms.
  React.useEffect(() => {
    if (!menuOpen) { setConfirming(false); return; }
    const off = (e) => { if (!menuRef.current || !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('pointerdown', off, true);
    return () => document.removeEventListener('pointerdown', off, true);
  }, [menuOpen]);

  const doExport = (kind) => {
    setMenuOpen(false);
    if (!cardRef.current) return;
    const name = String(label || id || 'artboard').replace(/[^\w\s.-]+/g, '_');
    dcExport(cardRef.current, width, height, name, kind)
      .catch((e) => console.error('[design-canvas] export failed:', e));
  };

  // Live drag-reorder: dragged card sticks to cursor; siblings slide into
  // their would-be slots in real time via transforms. DOM order only
  // changes on drop.
  const onGripDown = (e) => {
    e.preventDefault(); e.stopPropagation();
    const me = ref.current;
    // translateX is applied in local (pre-scale) space but pointer deltas and
    // getBoundingClientRect().left are screen-space — divide by the viewport's
    // current scale so the dragged card tracks the cursor at any zoom level.
    const scale = me.getBoundingClientRect().width / me.offsetWidth || 1;
    const peers = Array.from(document.querySelectorAll(`[data-dc-section="${sectionId}"] [data-dc-slot]`));
    const homes = peers.map((el) => ({ el, id: el.dataset.dcSlot, x: el.getBoundingClientRect().left }));
    const slotXs = homes.map((h) => h.x);
    const startIdx = order.indexOf(id);
    const startX = e.clientX;
    let liveOrder = order.slice();
    me.classList.add('dc-dragging');

    const layout = () => {
      for (const h of homes) {
        if (h.id === id) continue;
        const slot = liveOrder.indexOf(h.id);
        h.el.style.transform = `translateX(${(slotXs[slot] - h.x) / scale}px)`;
      }
    };

    const move = (ev) => {
      const dx = ev.clientX - startX;
      me.style.transform = `translateX(${dx / scale}px)`;
      const cur = homes[startIdx].x + dx;
      let nearest = 0, best = Infinity;
      for (let i = 0; i < slotXs.length; i++) {
        const d = Math.abs(slotXs[i] - cur);
        if (d < best) { best = d; nearest = i; }
      }
      if (liveOrder.indexOf(id) !== nearest) {
        liveOrder = order.filter((k) => k !== id);
        liveOrder.splice(nearest, 0, id);
        layout();
      }
    };

    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      const finalSlot = liveOrder.indexOf(id);
      me.classList.remove('dc-dragging');
      me.style.transform = `translateX(${(slotXs[finalSlot] - homes[startIdx].x) / scale}px)`;
      // After the settle transition, kill transitions + clear transforms +
      // commit the reorder in the same frame so there's no visual snap-back.
      setTimeout(() => {
        for (const h of homes) { h.el.style.transition = 'none'; h.el.style.transform = ''; }
        if (liveOrder.join('|') !== order.join('|')) onReorder(liveOrder);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          for (const h of homes) h.el.style.transition = '';
        }));
      }, dcDuracao('snappy'));
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  };

  return (
    <div ref={ref} data-dc-slot={id} style={{ position: 'relative', flexShrink: 0 }}>
      <div className="dc-header" data-noncommentable="" style={{ color: DC.label }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="dc-labelrow">
          <div className="dc-grip" onPointerDown={onGripDown} title="Drag to reorder">
            <DCIcon nome="grip" tam={14} />
          </div>
          <div className="dc-labeltext" onClick={onFocus} title="Click to focus">
            <DCEditable value={label} onChange={onRename} onClick={(e) => e.stopPropagation()}
              style={{ fontSize: 15, fontWeight: 500, color: DC.label, lineHeight: 1 }} />
          </div>
        </div>
        {avalCtx && <DCVote abKey={sectionId + '/' + id} ctx={avalCtx} />}
        <div className="dc-btns">
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button className="dc-kebab" title="More" onClick={() => setMenuOpen((o) => !o)}>
              <DCIcon nome="dots" tam={15} />
            </button>
            {menuOpen && (
              <div className="dc-menu" onPointerDown={(e) => e.stopPropagation()}>
                <button onClick={() => doExport('png')}><DCIcon nome="download" tam={15} />Download PNG</button>
                <button onClick={() => doExport('html')}><DCIcon nome="download" tam={15} />Download HTML</button>
                <hr />
                <button className="dc-danger"
                  onClick={() => { if (confirming) { setMenuOpen(false); onDelete(); } else setConfirming(true); }}>
                  <DCIcon nome="trash" tam={15} />{confirming ? 'Click again to delete' : 'Delete'}
                </button>
              </div>
            )}
          </div>
          <button className="dc-expand" title="Zoom no frame (Shift+2)" aria-label="Zoom no frame"
            onClick={(e) => dcZoom({ op: 'frame', el: e.currentTarget })}>
            <DCIcon nome="zoom-in" tam={13} />
          </button>
          <button className="dc-expand" onClick={onFocus} title="Focus">
            <DCIcon nome="maximize" tam={13} />
          </button>
        </div>
      </div>
      <div ref={cardRef} className="dc-card"
        style={{ borderRadius: 2, boxShadow: 'var(--dc-card-shadow)', overflow: 'hidden', width, height, background: '#fff', ...style }}>
        {children || <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb', fontSize: 13, fontFamily: DC.font }}>{id}</div>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DCVote — 👍 / 👎 / comentário no cabeçalho do artboard. Grava em
// avaliacoes.json via DCAvalCtx. Voto ou comentário existente fica sempre
// visível; sem nada, aparece no hover. Rodada antiga: desabilitado.
// ─────────────────────────────────────────────────────────────
function DCVote({ abKey, ctx }) {
  const reg = ctx.aval.artboards[abKey] || {};
  const nRegioes = ctx.aval.comentarios.filter((c) => c.artboard === abKey).length;
  const nComent = nRegioes + (reg.comentario ? 1 : 0);
  const [open, setOpen] = React.useState(false);
  const [txt, setTxt] = React.useState(reg.comentario || '');
  const boxRef = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    setTxt(reg.comentario || '');
    const off = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', off, true);
    return () => document.removeEventListener('pointerdown', off, true);
  }, [open]);
  const ro = ctx.somenteLeitura;
  const tip = ro ? 'Rodada antiga: só leitura' : undefined;
  const vote = (v) => ctx.votar(abKey, reg.voto === v ? null : v);
  const thumb = (up) => <DCIcon nome={up ? 'thumbs-up' : 'thumbs-down'} tam={13} />;
  return (
    <div className={'dc-vote' + (reg.voto || nComent ? ' dc-has' : '')} ref={boxRef}>
      <button className={'dc-expand' + (reg.voto === 'up' ? ' dc-on' : '')} aria-label="Gostei" aria-pressed={reg.voto === 'up'}
        title={tip || 'Gostei'} aria-disabled={ro || undefined} onClick={() => !ro && vote('up')}>{thumb(true)}</button>
      <button className={'dc-expand' + (reg.voto === 'down' ? ' dc-on' : '')} aria-label="Não gostei" aria-pressed={reg.voto === 'down'}
        title={tip || 'Não gostei'} aria-disabled={ro || undefined} onClick={() => !ro && vote('down')}>{thumb(false)}</button>
      <button className={'dc-expand dc-vote-c' + (nComent ? ' dc-on' : '')} aria-label={`Comentar o artboard (${nComent} comentário${nComent === 1 ? '' : 's'})`}
        title={tip || 'Comentar o artboard'} aria-disabled={ro || undefined} onClick={() => !ro && setOpen((o) => !o)}>
        <DCIcon nome="message" tam={13} />
        {nComent > 0 && <span className="dc-vote-n">{nComent}</span>}
      </button>
      {open && (
        <div className="dc-menu dc-vote-pop" onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }}>
          <textarea autoFocus aria-label="Comentário sobre o artboard" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="O que funciona ou não neste artboard?"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ctx.comentarArtboard(abKey, txt.trim()); setOpen(false); }
              if (e.key === 'Escape') setOpen(false);
            }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
            {nRegioes > 0 && <span className="dc-mi-kbd" style={{ margin: 0, padding: 0 }}>+ {nRegioes} em regiões</span>}
            <button style={{ marginLeft: 'auto', width: 'auto' }} onClick={() => { ctx.comentarArtboard(abKey, txt.trim()); setOpen(false); }}>Salvar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Selos da seção (tipo da variante + veredito do crítico) e o painel do
// crítico. Dados de meta.json / criticas.json; sem eles, nada aparece.
// ─────────────────────────────────────────────────────────────
function DCSectionBadges({ sid, ctx }) {
  if (!ctx) return null;
  const v = ctx.meta && ctx.meta.variantes && ctx.meta.variantes[sid];
  const c = ctx.criticas && ctx.criticas[sid];
  const refs = (ctx.referencias && ctx.referencias.itens[sid]) || [];
  if (!v && !c && !refs.length) return null;
  const passa = c && c.veredito === 'PASSA';
  return (
    <span className="dc-badges" onPointerDown={(e) => e.stopPropagation()}>
      {v && v.tipo && <span className="dc-badge">{v.tipo}</span>}
      {c && (
        <button className={'dc-badge dc-verdict ' + (passa ? 'dc-ok' : 'dc-warn')} onClick={() => ctx.openCritic(sid)}
          aria-label={`Crítica: ${c.veredito}, rodada ${c.rodada}. Abrir painel do crítico`}>
          <span className="dc-dot" aria-hidden="true" />{c.veredito} · rodada <DCRoll valor={c.rodada} /> · {DC_PAPEL[c.papel] || c.papel}
        </button>
      )}
      {refs.length > 0 && (
        <button className="dc-badge dc-refs-badge" onClick={() => ctx.openCritic(sid, 'refs')}
          aria-label={`Referências de mercado: ${refs.length}. Abrir`}>
          Referências ({refs.length})
        </button>
      )}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// DCTimeline — painel de rodadas no topo à esquerda, como o de páginas do
// FigJam. Fechado: nome da tela | nº de rodadas + a rodada aberta. Aberto:
// tela, pergunta e a lista (Atual primeiro), com o veredito de cada rodada.
// Cada rodada é servida pelo serve.py com os .jsx de rodadas/rN/
// (?rodada=rN); na rodada antiga, uma faixa avisa que é só leitura.
// ─────────────────────────────────────────────────────────────
// Resumo dos vereditos de um criticas.json normalizado: "1 ajustar · 1 passa".
function dcResumoCriticas(c) {
  const vs = Object.values(c || {}).map((x) => x.veredito).filter(Boolean);
  if (!vs.length) return null;
  const n = {};
  vs.forEach((v) => { n[v] = (n[v] || 0) + 1; });
  return {
    tom: vs.every((v) => v === 'PASSA') ? 'ok' : 'warn',
    texto: Object.entries(n).map(([v, k]) => k + ' ' + v.toLowerCase()).join(' · '),
  };
}

function DCTimeline({ rodadas: rodadasDoMeta, meta }) {
  const atual = window.__dcRodada || '';
  const pid = dcPaginaId();
  // O servidor diz quais páginas e rodadas existem em disco (o meta.json pode citar
  // rodada que nunca foi arquivada). Sem servidor, vale o meta.json.
  const [info, setInfo] = React.useState(null);
  React.useEffect(() => {
    let off = false;
    fetch('/__canvas', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (!off && j && j.paginas) setInfo(j); }).catch(() => {});
    return () => { off = true; };
  }, []);
  const paginas = info ? info.paginas : [];
  const rodadas = info ? ((info.rodadas && info.rodadas[pid]) || []) : rodadasDoMeta;
  const [aberto, setAberto] = React.useState(false);
  const [resumos, setResumos] = React.useState({});
  // A faixa pode ser fechada; o cadeado no cartão continua marcando a rodada antiga.
  const [faixaFechada, setFaixaFechada] = React.useState(false);
  const boxRef = React.useRef(null);
  const ir = (r) => { location.href = location.pathname + (r ? '?rodada=' + encodeURIComponent(r) : ''); };
  const nome = (r) => r ? 'Rodada ' + String(r).replace(/^r/, '') : 'Atual';
  const itens = ['', ...rodadas.slice().reverse()];

  React.useEffect(() => {
    if (!aberto) return;
    itens.forEach((r) => {
      if (resumos[r] !== undefined) return;
      dcRead((r ? 'rodadas/' + r + '/' : '') + 'criticas.json')
        .then((c) => setResumos((s) => ({ ...s, [r]: c && typeof c === 'object' ? dcResumoCriticas(dcNormCriticas(c)) : null })));
    });
    const fora = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setAberto(false); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setAberto(false); } };
    document.addEventListener('pointerdown', fora, true);
    document.addEventListener('keydown', tecla, true);
    const foco = boxRef.current && boxRef.current.querySelector('.dc-rp-it[aria-current="page"]');
    if (foco) foco.focus({ preventScroll: true });
    return () => { document.removeEventListener('pointerdown', fora, true); document.removeEventListener('keydown', tecla, true); };
  }, [aberto]);

  const setas = (e) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const bs = [...boxRef.current.querySelectorAll('.dc-rp-it')];
    const k = bs.indexOf(document.activeElement);
    bs[(k + d + bs.length) % bs.length].focus({ preventScroll: true });
  };

  const tela = meta.pagina || meta.tela || 'Tela';
  const temRodadas = rodadas.length > 0 || !!atual;
  // Uma página só e sem rodadas arquivadas: nada para navegar.
  if (!temRodadas && paginas.length <= 1) return null;
  return (
    <>
      <nav className="dc-timeline" ref={boxRef} aria-label="Rodadas da crítica" onPointerDown={(e) => e.stopPropagation()}>
        {!aberto ? (
          <div className="dc-rp-cab">
            <button onClick={() => setAberto(true)} aria-expanded="false" aria-label={tela + ': abrir rodadas'}>
              {tela}<DCIcon nome="chevron-down" tam={14} style={{ color: 'var(--dc-text-2)' }} />
            </button>
            {temRodadas && <span className="dc-rp-div" aria-hidden="true" />}
            {temRodadas && (
              <button onClick={() => setAberto(true)} aria-expanded="false"
                aria-label={(atual ? nome(atual) + ', só leitura' : 'Atual') + ' · ' + itens.length + ' rodadas'}>
                {atual ? <DCIcon nome="lock" tam={15} style={{ color: 'var(--dc-text-2)' }} />
                  : <span className="dc-rp-n" aria-hidden="true">{itens.length}</span>}
                {nome(atual)}
              </button>
            )}
          </div>
        ) : (
          <div className="dc-rp" role="dialog" aria-label="Rodadas da crítica" onKeyDown={setas}>
            <div className="dc-rp-topo">
              <div>
                <div className="dc-rp-t">{tela}</div>
                {meta.pergunta && <div className="dc-rp-s" title={meta.pergunta}>{meta.pergunta}</div>}
              </div>
              <button className="dc-rp-x" onClick={() => setAberto(false)} aria-expanded="true" aria-label="Fechar rodadas">
                <DCIcon nome="chevron-up" tam={16} />
              </button>
            </div>
            {paginas.length > 1 && (
              <>
                <div className="dc-rp-sec">Páginas</div>
                <ul className="dc-rp-lista">
                  {paginas.map((pg) => (
                    <li key={pg.id || 'inicio'}>
                      <button className="dc-rp-it" aria-current={pg.id === pid ? 'page' : undefined}
                        onClick={() => { if (pg.id === pid && !atual) setAberto(false); else location.href = pg.url; }}>
                        <span className="dc-rp-pg" title={pg.nome}>{pg.nome}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {temRodadas && <div className="dc-rp-sec">Rodadas da crítica</div>}
            {temRodadas && <ul className="dc-rp-lista">
              {itens.map((r) => {
                const res = resumos[r];
                return (
                  <li key={r || 'atual'}>
                    <button className="dc-rp-it" aria-current={r === atual ? 'page' : undefined}
                      onClick={() => { if (r === atual) setAberto(false); else ir(r); }}>
                      <span className={'dc-rp-dot' + (res ? ' dc-' + res.tom : '')} aria-hidden="true" />
                      <span className="dc-rp-rot">
                        {nome(r)}
                        {r && meta.rodadaNomes && meta.rodadaNomes[r] && <span className="dc-rp-nome" title={meta.rodadaNomes[r]}>{meta.rodadaNomes[r]}</span>}
                      </span>
                      <span className="dc-rp-meta">
                        {r ? <><DCIcon nome="lock" tam={13} />só leitura</> : res ? res.texto : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>}
          </div>
        )}
      </nav>
      {atual && !faixaFechada && (
        <div className="dc-tl-banner" role="status">
          Vendo a {nome(atual).toLowerCase()}, antes das correções · só leitura
          <button onClick={() => ir(null)}>Voltar ao atual</button>
          <button className="dc-aviso-x" aria-label="Fechar aviso" onClick={() => setFaixaFechada(true)}><DCIcon nome="x" tam={15} /></button>
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// DCPedidoDialog — configura a próxima rodada (2 a 5 variantes, tipo, frase,
// formatos) e grava pedido.json. O agente lê quando o usuário diz "gera".
// ─────────────────────────────────────────────────────────────
// Formatos de artboard (Esteira/regras/dispositivos.md).
const DC_FORMATOS = { desktop: [1440, 900], tablet: [768, 1024], mobile: [390, 844], ultrawide: [2560, 1080] };
// Aplica o formato da seção a um <DCArtboard>: tamanho do formato e a prop
// `formato` repassada ao componente filho. Só vale pra artboard sem tamanho
// ou com tamanho igual a um dos formatos; artboard com tamanho próprio (ex.:
// estado "excesso" 1440×1600, rascunho de composição) fica como o autor fez.
function dcComFormato(props, formato) {
  const { width = 260, height = 480, children } = props;
  if (!formato || !DC_FORMATOS[formato]) return { width, height, children };
  const semTamanho = props.width == null && props.height == null;
  const ehFormato = Object.values(DC_FORMATOS).some(([fw, fh]) => fw === width && fh === height);
  if (!semTamanho && !ehFormato) return { width, height, children };
  const [w, h] = DC_FORMATOS[formato];
  const passa = (c) => {
    if (!React.isValidElement(c) || typeof c.type === 'string') return c;
    // Fragmento: desce até os componentes de dentro (div e afins não — o
    // componente da variante deve ser filho direto ou estar num fragmento).
    if (c.type === React.Fragment) return React.cloneElement(c, {}, React.Children.map(c.props.children, passa));
    return React.cloneElement(c, { formato });
  };
  // Filho único: clone direto (sem Children.map, que trocaria a key e remontaria).
  return { width: w, height: h, children: Array.isArray(children) ? React.Children.map(children, passa) : passa(children) };
}

const DC_TIPOS = ['Criativa', 'Padrão de indústria', 'Melhoria da atual', 'Personalizada'];
const DC_FMT_NOMES = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile', ultrawide: 'Ultrawide' };
const dcSemAcento = (x) => dcStr(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Casa o tipo gravado com um dos tipos do diálogo, ignorando acento e
// maiúscula ("Padrao de industria" → "Padrão de indústria"). Sem casamento → null.
function dcTipoCanon(t) {
  const n = dcSemAcento(t);
  if (!n) return null;
  return DC_TIPOS.find((x) => dcSemAcento(x) === n) || DC_TIPOS.find((x) => n.startsWith(dcSemAcento(x).split(' ')[0])) || null;
}
function dcPedidoInicial(meta, pedido) {
  const P = dcObj(pedido);
  const M = dcObj(meta);
  const doPedido = dcArr(P.variantes).filter((v) => v && typeof v === 'object');
  if (doPedido.length >= 2) {
    // Pedido editado à mão pode vir fora do que o diálogo aceita: ajusta e avisa.
    const ajustes = [];
    if (doPedido.length > 5) ajustes.push(`O pedido tinha ${doPedido.length} variantes; ficaram as 5 primeiras.`);
    const variantes = doPedido.slice(0, 5).map((v, i) => {
      const tipo = dcTipoCanon(v.tipo);
      if (!tipo && dcStr(v.tipo)) ajustes.push(`Variante ${i + 1}: tipo “${dcStr(v.tipo)}” virou Personalizada.`);
      const formatos = dcArr(v.formatos).filter((f, j, a) => dcEhFormato(f) && a.indexOf(f) === j);
      return { tipo: tipo || 'Personalizada', frase: dcStr(v.frase), formatos: formatos.length ? formatos : ['desktop'] };
    });
    return { pergunta: dcStr(P.pergunta) || dcStr(M.pergunta), eixo: dcStr(P.eixo) || dcStr(M.eixo), observacoes: dcStr(P.observacoes),
      variantes, ajustes };
  }
  const daMeta = Object.values(dcObj(M.variantes)).map((v) => ({
    tipo: dcTipoCanon(v.tipo) || 'Personalizada',
    frase: dcStr(v.frase), formatos: dcArr(v.formatos).filter((f, i, a) => dcEhFormato(f) && a.indexOf(f) === i) }));
  const base = daMeta.length >= 2 ? daMeta.slice(0, 5) : [
    { tipo: 'Criativa', frase: '', formatos: [] }, { tipo: 'Padrão de indústria', frase: '', formatos: [] }, { tipo: 'Melhoria da atual', frase: '', formatos: [] }];
  return { pergunta: dcStr(M.pergunta), eixo: dcStr(M.eixo), observacoes: '',
    variantes: base.map((v) => ({ ...v, formatos: v.formatos.length ? v.formatos : ['desktop'] })), ajustes: [] };
}
function DCPedidoDialog({ meta, pedido, onClose, onSave }) {
  const [f, setF] = React.useState(() => dcPedidoInicial(meta, pedido));
  const boxRef = React.useRef(null);
  const opener = React.useRef(document.activeElement);
  React.useEffect(() => {
    const first = boxRef.current && boxRef.current.querySelector('textarea, input, select');
    if (first) first.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); fechar(); return; }
      if (e.key !== 'Tab' || !boxRef.current) return;
      // Foco preso no diálogo (aria-modal): Tab/Shift+Tab dão a volta.
      const f = [...boxRef.current.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.disabled && el.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus({ preventScroll: true }); }
      else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus({ preventScroll: true }); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);
  const fechar = () => {
    onClose();
    setTimeout(() => {
      const alvo = opener.current && opener.current !== document.body && opener.current.isConnected
        ? opener.current : document.querySelector('[aria-label="Pedir variantes"]');
      if (alvo && alvo.focus) alvo.focus({ preventScroll: true });
    }, 0);
  };
  const setV = (i, p) => setF((x) => ({ ...x, variantes: x.variantes.map((v, j) => (j === i ? { ...v, ...p } : v)) }));
  const qtd = f.variantes.length;
  const mudarQtd = (d) => setF((x) => {
    const n = Math.max(2, Math.min(5, x.variantes.length + d));
    const vs = x.variantes.slice(0, n);
    while (vs.length < n) vs.push({ tipo: DC_TIPOS[vs.length % 3], frase: '', formatos: ['desktop'] });
    return { ...x, variantes: vs };
  });
  const erros = [];
  if (qtd < 2 || qtd > 5) erros.push('De 2 a 5 variantes.');
  f.variantes.forEach((v, i) => {
    if (!v.tipo) erros.push(`Variante ${i + 1}: escolha o tipo.`);
    if (v.tipo === 'Personalizada' && !v.frase.trim()) erros.push(`Variante ${i + 1}: descreva a variante personalizada.`);
    if (!v.formatos.length) erros.push(`Variante ${i + 1}: marque ao menos um formato.`);
  });
  const salvar = () => {
    if (erros.length) return;
    const obj = { versao: 1, em: new Date().toISOString(), pergunta: f.pergunta.trim(), eixo: f.eixo.trim(),
      variantes: f.variantes.map((v) => ({ tipo: v.tipo, frase: v.frase.trim(), formatos: v.formatos })), observacoes: f.observacoes.trim() };
    onSave(obj).then((ok) => {
      const toast = (title, txt) => window.dispatchEvent(new CustomEvent('dc-toast', { detail: { title, txt } }));
      if (ok) toast('✓ Pedido salvo em pedido.json', 'Diga “gera” no chat pra eu montar a rodada.');
      else {
        dcCopiar('@pedido-variantes\n' + JSON.stringify(obj, null, 2)).then((copiou) => toast('Não consegui salvar pedido.json',
          copiou ? 'Copiei o pedido: cole no chat.' : 'Também não consegui copiar. Abra o diálogo de novo: o pedido continua lá.'));
      }
    });
    fechar();
  };
  return (
    <div className="dc-modal-bg" onPointerDown={(e) => { if (e.target === e.currentTarget) fechar(); }}>
      <div className="dc-modal" role="dialog" aria-modal="true" aria-labelledby="dc-pedido-t" ref={boxRef}>
        <header className="dc-critic-h">
          <div style={{ flex: 1 }}>
            <div className="dc-critic-t" id="dc-pedido-t">Pedir variantes</div>
            <div className="dc-critic-sub">Configura a próxima rodada; o agente lê quando você disser “gera”.</div>
          </div>
          <button className="dc-ct-x" aria-label="Fechar" onClick={fechar}><DCIcon nome="x" /></button>
        </header>
        <div className="dc-modal-body">
          {f.ajustes && f.ajustes.length > 0 && (
            <div className="dc-critic-q" role="note"><b>Ajustei o pedido salvo</b>{f.ajustes.join(' ')}</div>
          )}
          <label className="dc-field"><span>Pergunta de design</span>
            <textarea rows={2} value={f.pergunta} onChange={(e) => setF({ ...f, pergunta: e.target.value })} placeholder="Que decisão precisa sair desta rodada?" /></label>
          <label className="dc-field"><span>Eixo de divergência</span>
            <input value={f.eixo} onChange={(e) => setF({ ...f, eixo: e.target.value })} placeholder="Ex.: escopo exposto, densidade, navegação" /></label>
          <div className="dc-field-row">
            <span className="dc-field-lbl" id="dc-qtd-l">Variantes</span>
            <div className="dc-stepper" role="group" aria-labelledby="dc-qtd-l">
              <button aria-label="Menos uma variante" disabled={qtd <= 2} onClick={() => mudarQtd(-1)}>−</button>
              <output aria-live="polite">{qtd}</output>
              <button aria-label="Mais uma variante" disabled={qtd >= 5} onClick={() => mudarQtd(1)}>+</button>
            </div>
          </div>
          {f.variantes.map((v, i) => (
            <fieldset key={i} className="dc-var">
              <legend>Variante {i + 1}</legend>
              <DCPills className="dc-var-tipo" papel="radio" rotulo={`Tipo da variante ${i + 1}`}
                itens={DC_TIPOS.map((t) => ({ id: t, label: t }))} valor={v.tipo} onChange={(t) => setV(i, { tipo: t })} />
              <div className="dc-var-row">
                <input aria-label={`Frase da variante ${i + 1}`} value={v.frase} onChange={(e) => setV(i, { frase: e.target.value })}
                  aria-required={v.tipo === 'Personalizada' || undefined}
                  placeholder={v.tipo === 'Personalizada' ? 'Descreva a variante (obrigatório)' : 'Frase opcional: o que ela aposta'} />
              </div>
              <div className="dc-var-fmt" role="group" aria-label={`Formatos da variante ${i + 1}`}>
                {Object.keys(DC_FMT_NOMES).map((k) => (
                  <label key={k}><input type="checkbox" checked={v.formatos.includes(k)}
                    onChange={(e) => setV(i, { formatos: e.target.checked ? [...v.formatos, k].filter((x, j, a) => a.indexOf(x) === j) : v.formatos.filter((x) => x !== k) })} /> {DC_FMT_NOMES[k]}</label>
                ))}
              </div>
            </fieldset>
          ))}
          <label className="dc-field"><span>Observações</span>
            <textarea rows={2} value={f.observacoes} onChange={(e) => setF({ ...f, observacoes: e.target.value })} placeholder="Restrições, o que evitar, o que manter" /></label>
        </div>
        <footer className="dc-modal-f">
          <span className="dc-modal-err" role="status" aria-live="polite">{erros[0] || ''}</span>
          <button className="dc-ct-clear" onClick={fechar}>Cancelar</button>
          <button className="dc-ct-gen" disabled={erros.length > 0} onClick={salvar}>Salvar pedido</button>
        </footer>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DCFlowLayer — modo fluxo: conectores entre artboards de uma seção
// (meta.fluxos). Fica dentro do mundo do viewport, então acompanha pan/zoom.
// Hover ou seleção num artboard destaca o caminho dele e esmaece o resto.
// ─────────────────────────────────────────────────────────────
function DCFlowLayer({ fluxos, deps }) {
  const [geo, setGeo] = React.useState({ arestas: [], scale: 1 });
  const [foco, setFoco] = React.useState(null); // "<sid>/<slot>"
  const [, setSelTick] = React.useState(0);
  React.useEffect(() => {
    const on = () => setSelTick((t) => t + 1);
    window.addEventListener('dc-select', on);
    return () => window.removeEventListener('dc-select', on);
  }, []);
  const avisados = React.useRef(new Set());
  const medir = React.useCallback(() => {
    const world = document.querySelector('.design-canvas > div');
    if (!world) return;
    const wr = world.getBoundingClientRect();
    const scale = window.__dcScale || 1;
    // Um índice por medição (seção + slot → card, e a ordem dos slots por seção):
    // um querySelector por ponta de aresta varria a seção inteira a cada tick de zoom.
    const cards = new Map(), ordens = new Map();
    document.querySelectorAll('[data-dc-section] [data-dc-slot]').forEach((sl) => {
      const sid = sl.closest('[data-dc-section]').dataset.dcSection, slot = sl.dataset.dcSlot;
      if (!ordens.has(sid)) ordens.set(sid, []);
      ordens.get(sid).push(slot);
      const k = sid + '\u0000' + slot;
      if (!cards.has(k)) cards.set(k, sl.querySelector('.dc-card'));
    });
    const box = (sid, slot) => {
      const el = cards.get(sid + '\u0000' + slot);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { l: (r.left - wr.left) / scale, t: (r.top - wr.top) / scale, r: (r.right - wr.left) / scale, b: (r.bottom - wr.top) / scale };
    };
    const loc = (r) => ({ l: (r.left - wr.left) / scale, t: (r.top - wr.top) / scale, r: (r.right - wr.left) / scale, b: (r.bottom - wr.top) / scale });
    // Obstáculos abaixo de uma linha: cards, cabeçalhos de artboard e de seção.
    const obst = [...document.querySelectorAll('.dc-card, .dc-header, .dc-sectionhead')].map((el) => loc(el.getBoundingClientRect()));
    const livreAbaixo = (l, r, y) => {
      const tops = obst.filter((o) => o.t > y + 1 && o.r > l && o.l < r).map((o) => o.t);
      return (tops.length ? Math.min(...tops) : y + 400) - y;
    };
    const arestas = [];
    Object.entries(fluxos).forEach(([sid, lista]) => {
      const ordem = ordens.get(sid) || [];
      let k = 0; // índice dos arcos desta seção (escalona profundidade e pontas)
      lista.forEach((f, i) => {
        if (f.de === f.para) {
          const chave = sid + '|laco|' + f.de;
          if (!avisados.current.has(chave)) { avisados.current.add(chave); console.warn('[design-canvas] fluxo ignorado (artboard ligado a ele mesmo):', sid, f.de); }
          return;
        }
        const a = box(sid, f.de), b = box(sid, f.para);
        if (!a || !b) {
          const chave = sid + '|' + f.de + '|' + f.para;
          if (!avisados.current.has(chave)) { avisados.current.add(chave); console.warn('[design-canvas] fluxo ignorado (artboard inexistente ou oculto):', sid, f.de, '→', f.para); }
          return;
        }
        const mesmaFaixa = Math.min(a.b, b.b) > Math.max(a.t, b.t);
        const vizinho = mesmaFaixa && ordem.indexOf(f.para) === ordem.indexOf(f.de) + 1 && b.l >= a.r - 1;
        const e = { id: sid + ':' + i, sid, de: sid + '/' + f.de, para: sid + '/' + f.para, rotulo: f.rotulo, a, b };
        if (vizinho) e.tipo = 'vizinho';
        else if (mesmaFaixa) {
          const l = Math.min(a.l, b.l), r = Math.max(a.r, b.r), y = Math.max(a.b, b.b);
          e.tipo = 'arco'; e.k = k++;
          e.prof = Math.max(24, Math.min(livreAbaixo(l, r, y) * 0.7, 46 + 30 * e.k));
        } else e.tipo = 'linhas';
        arestas.push(e);
      });
    });
    setGeo({ arestas, scale });
  }, [fluxos]);
  React.useLayoutEffect(() => { medir(); }, [medir, ...deps]);
  React.useEffect(() => {
    const world = document.querySelector('.design-canvas > div');
    const ro = world && new ResizeObserver(() => medir());
    if (ro) ro.observe(world);
    const onScale = () => setTimeout(medir, 0); // setTimeout: rAF congela com a aba em segundo plano
    // Durante o gesto de zoom o layout não muda (só o transform): mede quando assenta.
    window.addEventListener('dc-layout-settled', onScale);
    window.addEventListener('dc-pref', onScale);
    const onOver = (e) => { const k = dcSlotKey(e.target); setFoco((cur) => (cur === k ? cur : k)); };
    const onOut = (e) => { if (!e.relatedTarget) setFoco(null); }; // saiu da janela
    document.addEventListener('pointerover', onOver);
    document.addEventListener('pointerout', onOut);
    return () => { ro && ro.disconnect(); window.removeEventListener('dc-layout-settled', onScale); window.removeEventListener('dc-pref', onScale); document.removeEventListener('pointerover', onOver); document.removeEventListener('pointerout', onOut); };
  }, [medir]);
  // Identidade das arestas (sem coordenadas): o que muda a cada tick de zoom são só as
  // posições, e os efeitos abaixo não precisam refazer consultas por causa disso.
  const chaveArestas = geo.arestas.map((e) => e.de + '>' + e.para + '|' + e.rotulo).join('\n');
  // Foco: hover vence; sem hover, o artboard da seleção atual.
  const sel = window.__dcSelectedEl && window.__dcSelectedEl.isConnected ? dcSlotKey(window.__dcSelectedEl) : null;
  const ativo = foco || sel;
  const noCaminho = new Set();
  if (ativo) geo.arestas.forEach((e) => { if (e.de === ativo || e.para === ativo) { noCaminho.add(e.de); noCaminho.add(e.para); } });
  const focando = !!ativo && noCaminho.size > 0;
  // Leitor de tela: cada artboard ligado diz pra onde leva e de onde vem.
  React.useEffect(() => {
    const nome = (k) => {
      const [sid, slot] = k.split('/');
      const el = document.querySelector(`[data-dc-section="${CSS.escape(sid)}"] [data-dc-slot="${CSS.escape(slot)}"] .dc-labeltext`);
      return (el && el.textContent.trim()) || slot;
    };
    const desc = {};
    geo.arestas.forEach((e) => {
      (desc[e.de] = desc[e.de] || { vai: [], vem: [] }).vai.push(nome(e.para) + (e.rotulo ? ` (${e.rotulo})` : ''));
      (desc[e.para] = desc[e.para] || { vai: [], vem: [] }).vem.push(nome(e.de));
    });
    const tocados = [];
    Object.entries(desc).forEach(([k, d]) => {
      const [sid, slot] = k.split('/');
      const el = document.querySelector(`[data-dc-section="${CSS.escape(sid)}"] [data-dc-slot="${CSS.escape(slot)}"]`);
      if (!el) return;
      const partes = [d.vai.length && 'Leva a: ' + d.vai.join('; '), d.vem.length && 'Vem de: ' + d.vem.join('; ')].filter(Boolean);
      el.setAttribute('aria-description', partes.join('. '));
      tocados.push(el);
    });
    return () => tocados.forEach((el) => el.removeAttribute('aria-description'));
  }, [chaveArestas]);
  // Esmaece artboards fora do caminho (classe no <html>, regra no CSS).
  React.useEffect(() => {
    const slots = document.querySelectorAll('[data-dc-slot]');
    slots.forEach((el) => el.classList.toggle('dc-flow-path', focando && noCaminho.has(dcSlotKey(el))));
    document.documentElement.classList.toggle('dc-flow-focus', focando);
    return () => { document.documentElement.classList.remove('dc-flow-focus'); slots.forEach((el) => el.classList.remove('dc-flow-path')); };
  }, [focando, ativo, chaveArestas]);
  const curva = (e) => {
    const { a, b } = e;
    if (e.tipo === 'vizinho') {
      // Card seguinte na linha: curva curta entre as bordas, rótulo acima do vão.
      const x1 = a.r, y1 = (a.t + a.b) / 2, x2 = b.l, y2 = (b.t + b.b) / 2, dx = Math.max(24, (x2 - x1) / 2);
      return { d: `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`, p1: [x1, y1], p2: [x2, y2], mx: (x1 + x2) / 2, my: (y1 + y2) / 2 - 22 / geo.scale };
    }
    if (e.tipo === 'arco') {
      // Salto ou volta na mesma linha: arco por baixo, profundidade limitada ao
      // espaço livre e escalonada; pontas deslocadas pra não coincidirem.
      const off = ((e.k % 3) - 1) * 18;
      const x1 = (a.l + a.r) / 2 + off, x2 = (b.l + b.r) / 2 - off, y1 = a.b, y2 = b.b;
      const fundo = Math.max(y1, y2) + e.prof;
      return { d: `M${x1},${y1} C${x1},${fundo} ${x2},${fundo} ${x2},${y2}`, p1: [x1, y1], p2: [x2, y2], mx: (x1 + x2) / 2, my: Math.max(y1, y2) + e.prof * 0.75 };
    }
    // Outra linha: sai por baixo e chega por cima (ou o contrário).
    const desce = b.t >= a.b;
    const x1 = (a.l + a.r) / 2, y1 = desce ? a.b : a.t, x2 = (b.l + b.r) / 2, y2 = desce ? b.t : b.b;
    const dy = Math.max(60, Math.abs(y2 - y1) / 2) * (desce ? 1 : -1);
    return { d: `M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}`, p1: [x1, y1], p2: [x2, y2], mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
  };
  const mostraRotulo = geo.scale >= 0.3;
  return (
    <div className="dc-flow" aria-hidden>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible', pointerEvents: 'none' }}>
        {geo.arestas.map((e) => {
          const c = curva(e);
          const hi = focando && (e.de === ativo || e.para === ativo);
          const cls = hi ? ' dc-hi' : focando ? ' dc-dim' : '';
          // Espessura e ponto constantes na tela (divididos pelo zoom).
          const r = (hi ? 3 : 2.5) / geo.scale;
          return (
            <g key={e.id}>
              <path d={c.d} className={'dc-flow-edge' + cls} style={{ strokeWidth: (hi ? 2 : 1.5) / geo.scale }} />
              {/* Ponto só no início: marca de onde o fluxo sai. */}
              <circle className={'dc-flow-dot' + cls} cx={c.p1[0]} cy={c.p1[1]} r={r} />
            </g>
          );
        })}
      </svg>
      {mostraRotulo && geo.arestas.filter((e) => e.rotulo).map((e) => {
        const c = curva(e);
        const hi = focando && (e.de === ativo || e.para === ativo);
        return <span key={e.id} className={'dc-iz dc-flow-label' + (hi ? ' dc-hi' : focando ? ' dc-dim' : '')} style={{ left: c.mx, top: c.my }}>{e.rotulo}</span>;
      })}
    </div>
  );
}

const DC_PAPEL = { gerador: 'gerador', critico: 'crítico', verificador: 'verificador' };
const DC_STATUS = { ok: ['check', 'ok'], falha: ['x', 'falha'], '—': ['minus', 'não avaliado'] };
// Procedência: [ícone (DCIcon), texto, ordem]. O que pede ação vem primeiro.
const DC_PROC = { faltou: ['alert', 'faltou', 0], mudou: ['alert', 'mudou', 1], veio: ['check', 'veio', 2], fora: ['minus', 'fora', 3] };

function DCCriticPanel({ sectionId, critica, meta, titulo, onClose, refs = [], aviso = '', aba = 'critica', onAba }) {
  const boxRef = React.useRef(null);
  // Foco entra no painel ao abrir e volta pra quem abriu ao fechar; classe no
  // <html> afasta a bandeja de composição.
  React.useEffect(() => {
    const opener = document.activeElement;
    const x = boxRef.current && boxRef.current.querySelector('.dc-ct-x');
    if (x) x.focus({ preventScroll: true });
    document.documentElement.classList.add('dc-panel-open');
    return () => {
      document.documentElement.classList.remove('dc-panel-open');
      if (opener && opener !== document.body && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
    };
  }, []);
  React.useEffect(() => {
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      // Popup aberto (comentário, voto, diálogo) fecha primeiro.
      if (document.querySelector('.dc-comment-popup, .dc-vote-pop, .dc-modal, .dc-zoom-menu, .dc-menu')) return;
      e.stopPropagation(); onClose();
    };
    document.addEventListener('keydown', esc, true);
    return () => document.removeEventListener('keydown', esc, true);
  }, [onClose]);
  const v = (meta && meta.variantes && meta.variantes[sectionId]) || {};
  const papeis = (meta && meta.papeis) || {};
  const abas = [critica && 'critica', refs.length > 0 && 'refs'].filter(Boolean);
  const atual = abas.includes(aba) ? aba : abas[0];
  const tabId = (a) => `dc-tab-${sectionId}-${a}`;
  const painelId = `dc-tabpanel-${sectionId}`;
  // role="tabpanel" só existe quando há abas.
  const painelProps = abas.length > 1 ? { role: 'tabpanel', id: painelId, 'aria-labelledby': tabId(atual) } : {};
  return (
    <aside className="dc-critic" ref={boxRef} role="dialog" aria-label={(atual === 'refs' ? 'Referências · ' : 'Crítica · ') + (titulo || sectionId)} onPointerDown={(e) => e.stopPropagation()}>
      <header className="dc-critic-h">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="dc-critic-t">{titulo || sectionId}</div>
          <div className="dc-critic-sub">{[v.tipo, v.frase].filter(Boolean).join(' · ')}</div>
        </div>
        <button className="dc-ct-x" aria-label="Fechar painel" onClick={onClose}><DCIcon nome="x" /></button>
      </header>
      {abas.length > 1 && (
        <div className="dc-tabs" role="tablist" aria-label="Conteúdo do painel"
          onKeyDown={(e) => {
            const i = abas.indexOf(atual);
            const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
            if (n === undefined) return;
            e.preventDefault();
            const prox = abas[(n + abas.length) % abas.length];
            onAba && onAba(prox);
            setTimeout(() => { const t = document.getElementById(tabId(prox)); if (t) t.focus({ preventScroll: true }); }, 0);
          }}>
          {abas.map((a) => (
            <button key={a} id={tabId(a)} role="tab" aria-selected={a === atual} aria-controls={painelId} tabIndex={a === atual ? 0 : -1}
              className={'dc-tab' + (a === atual ? ' dc-on' : '')} onClick={() => onAba && onAba(a)}>
              {a === 'critica' ? 'Crítica' : `Referências (${refs.length})`}
            </button>
          ))}
        </div>
      )}
      {atual === 'critica' ? <DCCriticaBody critica={critica} v={v} papeis={papeis} painel={painelProps} /> : <DCRefsBody refs={refs} aviso={aviso} painel={painelProps} />}
    </aside>
  );
}

// Aviso do Mobbin vem em markdown: só links [texto](https://…) viram <a>.
function dcLinkify(txt) {
  const out = [];
  const re = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  let last = 0, m;
  while ((m = re.exec(txt))) {
    if (m.index > last) out.push(txt.slice(last, m.index));
    out.push(<a key={m.index} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>);
    last = m.index + m[0].length;
  }
  out.push(txt.slice(last));
  return out;
}

function DCRefsBody({ refs, aviso, painel = {} }) {
  return (
    <div className="dc-critic-body" {...painel}>
      <div className="dc-refs">
        {refs.map((r, i) => <DCRefCard key={r.id || i} r={r} />)}
      </div>
      {aviso && <div className="dc-refs-aviso">{dcLinkify(aviso)}</div>}
    </div>
  );
}

function DCRefCard({ r }) {
  const [falhou, setFalhou] = React.useState(!r.arquivo);
  return (
    <figure className="dc-ref">
      {falhou
        ? <div className="dc-ref-ph" aria-hidden>{r.app}{r.tela ? ' · ' + r.tela : ''}</div>
        : <img src={encodeURI(r.arquivo)} alt="" loading="lazy" onError={() => setFalhou(true)} />}
      <figcaption>
        <div><b>{r.app}</b>{r.tela ? ' · ' + r.tela : ''}{r.plataforma ? <span className="dc-ref-pl"> · {r.plataforma}</span> : null}</div>
        {r.motivo && <div className="dc-ref-mot">{r.motivo}</div>}
        {r.mobbin_url && <a href={r.mobbin_url} target="_blank" rel="noopener noreferrer">Abrir no Mobbin ↗</a>}
      </figcaption>
    </figure>
  );
}

function DCCriticaBody({ critica, v, papeis, painel = {} }) {
  const passa = critica.veredito === 'PASSA';
  const temPergunta = critica.pergunta && critica.pergunta.trim() !== '—';
  return (
    <>
      <div className="dc-critic-body" {...painel}>
        <div className={'dc-badge dc-verdict ' + (passa ? 'dc-ok' : 'dc-warn')} style={{ alignSelf: 'flex-start' }}>
          <span className="dc-dot" aria-hidden="true" />{critica.veredito} · rodada <DCRoll valor={critica.rodada} /> · {DC_PAPEL[critica.papel] || critica.papel}
        </div>
        {v.estados && v.estados.length > 0 && <div className="dc-critic-row"><b>Estados:</b> {v.estados.join(', ')}</div>}
        {temPergunta && <div className="dc-critic-q"><b>Pergunta ao usuário</b>{critica.pergunta}</div>}
        <table className="dc-critic-tab">
          <thead><tr><th>#</th><th>Status</th><th>Evidência · correção</th></tr></thead>
          <tbody>
            {(critica.criterios || []).map((k, idx) => {
              const st = DC_STATUS[k.status] || [k.status, k.status];
              return (
                <tr key={k.id} style={{ '--i': idx }} className={'dc-st-' + (k.status === 'falha' ? 'falha' : k.status === 'ok' ? 'ok' : 'na')}>
                  <td className="dc-critic-id">{k.id}</td>
                  <td><span className="dc-st-cel">{DC_ICONES[st[0]] ? <span className="dc-st-ico"><DCIcon nome={st[0]} tam={11} /></span> : null}{st[1]}</span></td>
                  <td>
                    <div>{k.evidencia}</div>
                    {k.correcao && k.correcao !== '—' && <div className="dc-critic-fix">→ {k.correcao}</div>}
                    {k.regras && k.regras.length > 0 && <div className="dc-critic-rules">{k.regras.map((r) => <span key={r} className="dc-badge">{r}</span>)}</div>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {critica.procedencia && critica.procedencia.length > 0 && (
          <div className="dc-critic-proc">
            <b>Procedência</b>
            <ul>
              {critica.procedencia.map((p, i) => (
                <li key={i} style={{ '--i': i + (critica.criterios || []).length }} className={'dc-proc-' + p.status}>
                  <span className="dc-proc-st"><span className="dc-st-ico"><DCIcon nome={DC_PROC[p.status][0]} tam={11} /></span>{DC_PROC[p.status][1]}</span>
                  {p.origem && <span className="dc-badge">{p.origem}</span>}
                  <span className="dc-proc-item">{p.item}{p.nota && <span className="dc-proc-nota"> · {p.nota}</span>}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {critica.aposta && <div className="dc-critic-row"><b>Aposta:</b> {critica.aposta}</div>}
        {critica.tradeoff && <div className="dc-critic-row"><b>Tradeoff:</b> {critica.tradeoff}</div>}
      </div>
      <footer className="dc-critic-f">
        {['gerador', 'critico', 'verificador'].filter((k) => papeis[k]).map((k) => (
          <span key={k}>{DC_PAPEL[k]}: <b>{papeis[k].modelo}</b>{papeis[k].esforco ? ' · ' + papeis[k].esforco : ''}</span>
        ))}
      </footer>
    </>
  );
}

// Inline rename — commits on blur or Enter.
function DCEditable({ value, onChange, style, tag = 'span', onClick }) {
  const T = tag;
  return (
    <T className="dc-editable" contentEditable suppressContentEditableWarning
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()}
      onBlur={(e) => onChange && onChange(e.currentTarget.textContent)}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
      style={style}>{value}</T>
  );
}

// ─────────────────────────────────────────────────────────────
// Focus mode — overlay one artboard; ←/→ within section, ↑/↓ across
// sections, Esc or backdrop click to exit.
// ─────────────────────────────────────────────────────────────
function DCFocusOverlay({ entry, sectionMeta, sectionOrder }) {
  const ctx = React.useContext(DCCtx);
  const { sectionId, artboard } = entry;
  const sec = ctx.section(sectionId);
  const meta = sectionMeta[sectionId];
  const peers = meta.slotIds;
  const aid = artboard.props.id ?? artboard.props.label;
  const idx = peers.indexOf(aid);
  const secIdx = sectionOrder.indexOf(sectionId);

  const go = (d) => { const n = peers[(idx + d + peers.length) % peers.length]; if (n) ctx.setFocus(`${sectionId}/${n}`); };
  const goSection = (d) => {
    // Sections whose artboards are all deleted have slotIds:[] — step past
    // them to the next non-empty section so ↑/↓ doesn't dead-end.
    const n = sectionOrder.length;
    for (let i = 1; i < n; i++) {
      const ns = sectionOrder[(((secIdx + d * i) % n) + n) % n];
      const first = sectionMeta[ns] && sectionMeta[ns].slotIds[0];
      if (first) { ctx.setFocus(`${ns}/${first}`); return; }
    }
  };

  React.useEffect(() => {
    const k = (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); goSection(-1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); goSection(1); }
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  });

  const { width, height, children } = dcComFormato(artboard.props, ctx && ctx.formatoDe ? ctx.formatoDe(sectionId) : null);
  const [vp, setVp] = React.useState({ w: window.innerWidth, h: window.innerHeight });
  React.useEffect(() => { const r = () => setVp({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', r); return () => window.removeEventListener('resize', r); }, []);
  const scale = Math.max(0.1, Math.min((vp.w - 200) / width, (vp.h - 260) / height, 2));

  const [ddOpen, setDd] = React.useState(false);
  const Arrow = ({ dir, onClick }) => (
    <button onClick={(e) => { e.stopPropagation(); onClick(); }}
      style={{ position: 'absolute', top: '50%', [dir]: 28, transform: 'translateY(-50%)',
        border: 'none', background: 'rgba(255,255,255,.08)', color: 'rgba(255,255,255,.9)',
        width: 44, height: 44, borderRadius: 22, fontSize: 18, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background var(--dc-dur-snappy) var(--dc-spring-snappy)' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.18)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.08)')}>
      <DCIcon nome={dir === 'left' ? 'chevron-left' : 'chevron-right'} tam={20} />
    </button>
  );

  // Portal to body so position:fixed is the real viewport regardless of any
  // transform on DesignCanvas's ancestors (including the canvas zoom itself).
  return ReactDOM.createPortal(
    <div onClick={() => ctx.setFocus(null)}
      onWheel={(e) => e.preventDefault()}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'oklch(0.141 0.005 285.8 / 0.78)', backdropFilter: 'blur(14px)',
        fontFamily: DC.font, color: '#fff' }}>

      {/* top bar: section dropdown (left) · close (right) */}
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 72, display: 'flex', alignItems: 'flex-start', padding: '16px 20px 0', gap: 16 }}>
        <div style={{ position: 'relative' }}>
          <button onClick={() => setDd((o) => !o)}
            style={{ border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', padding: '6px 8px',
              borderRadius: 6, textAlign: 'left', fontFamily: 'inherit' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.3 }}>{meta.title}</span>
              <DCIcon nome="chevron-down" tam={14} style={{ opacity: .7 }} />
            </span>
            {meta.subtitle && <span style={{ display: 'block', fontSize: 13, opacity: .6, fontWeight: 400, marginTop: 2 }}>{meta.subtitle}</span>}
          </button>
          {ddOpen && (
            <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, background: 'oklch(0.185 0.006 285.9)', border: '1px solid oklch(1 0 0 / 0.14)', borderRadius: 12,
              boxShadow: '0 8px 32px rgba(0,0,0,.4)', padding: 4, minWidth: 200, zIndex: 10 }}>
              {sectionOrder.filter((sid) => sectionMeta[sid].slotIds.length).map((sid) => (
                <button key={sid} onClick={() => { setDd(false); const f = sectionMeta[sid].slotIds[0]; if (f) ctx.setFocus(`${sid}/${f}`); }}
                  style={{ display: 'block', width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
                    background: sid === sectionId ? 'rgba(255,255,255,.1)' : 'transparent', color: '#fff',
                    padding: '8px 12px', borderRadius: 5, fontSize: 14, fontWeight: sid === sectionId ? 600 : 400, fontFamily: 'inherit' }}>
                  {sectionMeta[sid].title}
                </button>
              ))}
            </div>
          )}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={() => ctx.setFocus(null)}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.12)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          style={{ border: 'none', background: 'transparent', color: 'rgba(255,255,255,.7)', width: 32, height: 32,
            borderRadius: 16, cursor: 'pointer', display: 'grid', placeItems: 'center', transition: 'background var(--dc-dur-snappy) var(--dc-spring-snappy)' }}><DCIcon nome="x" tam={18} /></button>
      </div>

      {/* card centered, label + index below — only the card itself stops
          propagation so any backdrop click (including the margins around
          the card) exits focus */}
      <div
        style={{ position: 'absolute', top: 64, bottom: 56, left: 100, right: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div onClick={(e) => e.stopPropagation()} style={{ width: width * scale, height: height * scale, position: 'relative' }}>
          <div className="dc-produto" style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left', background: '#fff', borderRadius: 2, overflow: 'hidden',
            boxShadow: '0 20px 80px rgba(0,0,0,.4)' }}>
            {children || <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb' }}>{aid}</div>}
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()} style={{ fontSize: 14, fontWeight: 500, opacity: .85, textAlign: 'center' }}>
          {(sec.labels || {})[aid] ?? artboard.props.label}
          <span style={{ opacity: .5, marginLeft: 10, fontVariantNumeric: 'tabular-nums' }}>{idx + 1} / {peers.length}</span>
        </div>
      </div>

      <Arrow dir="left" onClick={() => go(-1)} />
      <Arrow dir="right" onClick={() => go(1)} />

      {/* dots */}
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8 }}>
        {peers.map((p, i) => (
          <button key={p} onClick={() => ctx.setFocus(`${sectionId}/${p}`)}
            style={{ border: 'none', padding: 0, cursor: 'pointer', width: 6, height: 6, borderRadius: 3,
              background: i === idx ? '#fff' : 'rgba(255,255,255,.3)' }} />
        ))}
      </div>
    </div>,
    document.body,
  );
}

// ─────────────────────────────────────────────────────────────
// Post-it — absolute-positioned sticky note
// ─────────────────────────────────────────────────────────────
function DCPostIt({ children, top, left, right, bottom, rotate = -2, width = 180 }) {
  return (
    <div style={{
      position: 'absolute', top, left, right, bottom, width,
      background: DC.postitBg, padding: '14px 16px',
      fontFamily: '"Comic Sans MS", "Marker Felt", "Segoe Print", cursive',
      fontSize: 14, lineHeight: 1.4, color: DC.postitText,
      boxShadow: '0 2px 8px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
      transform: `rotate(${rotate}deg)`,
      zIndex: 5,
    }}>{children}</div>
  );
}

Object.assign(window, { DesignCanvas, DCSection, DCArtboard, DCPostIt, DCInspector, DCCommentPopup, DCComposeTray, DCBottombar });
