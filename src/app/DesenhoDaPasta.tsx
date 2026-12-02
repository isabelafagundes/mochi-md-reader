/**
 * Desenho da tela sem pastas: uma pasta aberta em traço fino, em isométrico, com três folhas (a da
 * frente grifada) e o guia deitado ao lado com o grifo rosa de exemplo dele. Só tokens do tema: a
 * tinta no traço, os tons do cartão-pasta no papelão e os marca-textos só nos grifos. A frente tem a
 * aba em S do cartão-pasta da biblioteca.
 * `aberta` (mouse em cima): a frente tomba um pouco mais e as folhas sobem.
 */

const ESCALA = 1.3;
const COS30 = 0.866;

/** x para a direita-baixo, y para a esquerda-baixo, z para cima. */
type Ponto = [number, number, number];

function projetar([x, y, z]: Ponto): [number, number] {
  return [(x - y) * COS30 * ESCALA, ((x + y) * 0.5 - z) * ESCALA];
}

function pontos(lista: Ponto[]): string {
  return lista.map((p) => projetar(p).map((n) => n.toFixed(1)).join(",")).join(" ");
}

function Poligono({ p, preenchimento = "var(--superficie)", traco = "var(--tinta)" }: { p: Ponto[]; preenchimento?: string; traco?: string }) {
  return <polygon points={pontos(p)} fill={preenchimento} stroke={traco} strokeWidth={1.25} strokeLinejoin="round" />;
}

function Linha({ a, b, traco = "var(--tinta-3)", largura = 1.25 }: { a: Ponto; b: Ponto; traco?: string; largura?: number }) {
  const [x1, y1] = projetar(a);
  const [x2, y2] = projetar(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={traco} strokeWidth={largura} strokeLinecap="round" />;
}

/** Grifo como traço de caneta: começa um pouco mais baixo e termina mais alto, com as pontas tortas. */
function grifoEmPe(y: number, x: number, z: number, largura: number): Ponto[] {
  return [
    [x - 1, y, z - 5],
    [x + largura, y, z - 3],
    [x + largura + 2, y, z + 5],
    [x + 1, y, z + 3],
  ];
}

interface PropsDaFolha {
  y: number;
  x0: number;
  x1: number;
  topo: number;
  /** [distância do topo, comprimento] de cada risco. */
  riscos: [number, number][];
  grifo?: { z: number; largura: number };
}

function FolhaEmPe({ y, x0, x1, topo, riscos, grifo }: PropsDaFolha) {
  return (
    <g>
      <Poligono p={[[x0, y, 4], [x1, y, 4], [x1, y, topo], [x0, y, topo]]} preenchimento="var(--folha)" />
      {grifo && <Poligono p={grifoEmPe(y, x0 + 13, topo - grifo.z, grifo.largura)} preenchimento="var(--hl-amarelo)" traco="none" />}
      {riscos.map(([dz, w]) => (
        <Linha key={dz} a={[x0 + 14, y, topo - dz]} b={[x0 + 14 + w, y, topo - dz]} />
      ))}
    </g>
  );
}

/** O guia no chão, um pouco girado: título, riscos e o grifo rosa. */
function GuiaNoChao() {
  const cx = 312;
  const cy = 104;
  const angulo = (-12 * Math.PI) / 180;
  const p = (u: number, v: number): Ponto => [cx + u * Math.cos(angulo) - v * Math.sin(angulo), cy + u * Math.sin(angulo) + v * Math.cos(angulo), 0];
  const cantos = [p(-46, -60), p(46, -60), p(46, 60), p(-46, 60)];
  const riscos: [number, number][] = [[-24, 28], [-14, 20], [-3, 26], [8, 30], [18, 14], [32, 24], [42, 8]];
  return (
    <g>
      <Poligono p={cantos.map(([x, y]) => [x + 3, y + 3, 0] as Ponto)} preenchimento="var(--linha)" traco="none" />
      <Poligono p={cantos} preenchimento="var(--folha)" />
      <Linha a={p(-34, -46)} b={p(12, -46)} traco="var(--tinta)" largura={2.5} />
      <Linha a={p(-34, -38)} b={p(-2, -38)} traco="var(--tinta)" largura={2.5} />
      <Poligono p={[p(-36, -7), p(30, -6), p(32, 2), p(-34, 1)]} preenchimento="var(--hl-rosa)" traco="none" />
      {riscos.map(([v, fim]) => (
        <Linha key={v} a={p(-34, v)} b={p(fim, v)} />
      ))}
    </g>
  );
}

const LARGURA = 220;
const BASE = 30;
const ALTURA_DA_FRENTE = 128;
const CAIXA = [-90, -292, 480, 612];

export function DesenhoDaPasta({ aberta = false }: { aberta?: boolean }) {
  const tomba = aberta ? 46 : 30;
  const [, subida] = projetar([0, 0, aberta ? 22 : 0]);
  const frente = (x: number, t: number): Ponto => [x, BASE + tomba * t, ALTURA_DA_FRENTE * t];
  return (
    <svg className="desenho-pasta" viewBox={CAIXA.join(" ")} aria-hidden>
      {/* Sombra macia sob a pasta */}
      <Poligono
        p={[[-6, -4, 0], [LARGURA + 18, -4, 0], [LARGURA + 18, BASE + tomba + 10, 0], [-6, BASE + tomba + 10, 0]]}
        preenchimento="var(--linha)"
        traco="none"
      />

      {/* Fundo com a aba, e a base */}
      <Poligono p={[[16, 0, 160], [26, 0, 174], [82, 0, 174], [92, 0, 160]]} preenchimento="var(--pasta-fundo)" />
      <Poligono p={[[0, 0, 0], [LARGURA, 0, 0], [LARGURA, 0, 160], [0, 0, 160]]} preenchimento="var(--pasta-fundo)" />
      <Poligono p={[[0, 0, 0], [LARGURA, 0, 0], [LARGURA, BASE, 0], [0, BASE, 0]]} preenchimento="var(--pasta-fundo)" />

      {/* As folhas sobem juntas */}
      <g className="desenho-pasta__folhas" style={{ transform: `translateY(${subida}px)` }}>
        <FolhaEmPe y={4} x0={24} x1={198} topo={188} riscos={[[16, 96], [28, 120], [40, 80]]} />
        <FolhaEmPe y={9} x0={12} x1={188} topo={202} riscos={[[16, 88], [28, 110]]} />
        <FolhaEmPe y={14} x0={32} x1={206} topo={180} riscos={[[14, 104], [40, 84], [52, 112]]} grifo={{ z: 27, largura: 108 }} />
      </g>

      {/* Frente tombada, com a aba em S: os 42% da esquerda sobem um pouco. */}
      <Poligono
        p={[frente(0, 0), frente(LARGURA, 0), frente(LARGURA, 0.92), frente(118, 0.92), frente(104, 0.955), frente(92, 1), frente(0, 1)]}
        preenchimento="var(--pasta-frente)"
      />
      {/* Espessura do papelão na borda de cima */}
      <Linha a={frente(4, 0.975)} b={frente(90, 0.975)} traco="var(--linha-forte)" />
      <Linha a={frente(120, 0.895)} b={frente(LARGURA - 4, 0.895)} traco="var(--linha-forte)" />
      {/* Porta-etiqueta */}
      <Poligono p={[frente(140, 0.5), frente(198, 0.5), frente(198, 0.72), frente(140, 0.72)]} preenchimento="var(--folha)" traco="var(--tinta-3)" />
      <Linha a={frente(148, 0.61)} b={frente(184, 0.61)} />

      <GuiaNoChao />
    </svg>
  );
}
