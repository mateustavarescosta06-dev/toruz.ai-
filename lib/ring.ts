/**
 * O torus do símbolo em 3D: 60 fios que dão três voltas no tubo enquanto percorrem o anel (brand book).
 * `closed` vai de 0 a 1: em 0 o anel está partido em cinco pedaços afastados; em 1, o círculo fecha.
 */
const LINES = 60;
const PARTS = 5;
const TURN = Math.PI * 2;
const SHADES = [0.1, 0.2, 0.36, 0.58, 0.88];
const TUBE = 0.56;
const COS_X = Math.cos(0.72);
const SIN_X = Math.sin(0.72);
const COS_Y = Math.cos(-0.42);
const SIN_Y = Math.sin(-0.42);

export function drawRing(ctx: CanvasRenderingContext2D, o: { x: number; y: number; size: number; closed: number; spin: number; alpha?: number; line?: number }) {
  const { x, y, size, closed, spin, alpha = 1, line = 1 } = o;
  const open = 1 - closed;
  const reach = (TURN / PARTS) * (0.5 + 0.5 * closed);
  const steps = 26;
  const paths = SHADES.map(() => new Path2D());

  for (let part = 0; part < PARTS; part++) {
    const mid = (part / PARTS) * TURN;
    // Cada pedaço se afasta do centro e do plano do anel, cada um na sua medida.
    const away = open * (0.2 + 0.12 * Math.sin(part * 2.4 + 1));
    const lift = open * 0.42 * Math.sin(part * 1.9 + 0.6);
    const ox = Math.cos(mid + spin) * away;
    const oy = Math.sin(mid + spin) * away;
    for (let i = 0; i < LINES; i++) {
      let px = 0;
      let py = 0;
      for (let s = 0; s <= steps; s++) {
        const t = mid + (s / steps - 0.5) * reach;
        const f = (i / LINES) * TURN + t * 3;
        const rad = 1 + TUBE * Math.cos(f);
        const ax = Math.cos(t + spin) * rad + ox;
        const ay = Math.sin(t + spin) * rad + oy;
        const az = TUBE * Math.sin(f) + lift;
        const by = ay * COS_X - az * SIN_X;
        const bz = ay * SIN_X + az * COS_X;
        const cx = ax * COS_Y + bz * SIN_Y;
        const cz = -ax * SIN_Y + bz * COS_Y;
        const qx = x + cx * size;
        const qy = y + by * size;
        if (s) {
          const shade = Math.max(0, Math.min(SHADES.length - 1, Math.floor(((cz + 1.35) / 2.7) * SHADES.length)));
          paths[shade].moveTo(px, py);
          paths[shade].lineTo(qx, qy);
        }
        px = qx;
        py = qy;
      }
    }
  }
  ctx.lineWidth = line;
  ctx.strokeStyle = "#fff";
  paths.forEach((p, k) => {
    ctx.globalAlpha = SHADES[k] * alpha;
    ctx.stroke(p);
  });
  ctx.globalAlpha = 1;
}

/** Ajusta o canvas ao tamanho na tela e devolve o contexto pronto para desenhar em pixels de CSS. */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx?.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
