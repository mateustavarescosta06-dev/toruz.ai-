// Gera os arquivos estáticos do símbolo (public/brand, app/icon.png, app/opengraph-image.png).
// Geometria do brand book: fios helicoidais que dão três voltas no tubo enquanto percorrem o anel.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const TAU = Math.PI * 2;
const TUBE = 0.54;
const TILT = { x: -0.42, y: -0.3 };
// Aurora clareado: o fio é fino, então a cor do brand book precisa de mais luz para ler igual.
const STOPS = [
  [0, [56, 176, 226]], [0.26, [60, 182, 224]], [0.38, [104, 184, 174]], [0.5, [196, 164, 72]],
  [0.64, [206, 124, 54]], [0.78, [214, 88, 40]], [0.93, [190, 72, 32]], [1, [56, 176, 226]],
];

function aurora(s) {
  for (let i = 1; i < STOPS.length; i++) {
    const [b, cb] = STOPS[i];
    const [a, ca] = STOPS[i - 1];
    if (s <= b) {
      const t = (s - a) / (b - a);
      return ca.map((c, k) => Math.round(c + (cb[k] - c) * t));
    }
  }
  return STOPS[0][1];
}

function rotate([x, y, z]) {
  const [cx, sx, cy, sy] = [Math.cos(TILT.x), Math.sin(TILT.x), Math.cos(TILT.y), Math.sin(TILT.y)];
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  return [x * cy + z1 * sy, y1, -x * sy + z1 * cy];
}

function torus({ lines, steps, size, width, color }) {
  const unit = size / 2 / (1 + TUBE) / 1.12;
  const groups = new Map();
  for (let j = 0; j < lines; j++) {
    let prev;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const v = 3 * a + (j / lines) * TAU;
      const p = rotate([(1 + TUBE * Math.cos(v)) * Math.cos(a), (1 + TUBE * Math.cos(v)) * Math.sin(a), TUBE * Math.sin(v)]);
      const n = rotate([Math.cos(v) * Math.cos(a), Math.cos(v) * Math.sin(a), Math.sin(v)]);
      const f = 6 / (6 - p[2]);
      const pt = `${(size / 2 + p[0] * f * unit).toFixed(1)} ${(size / 2 - p[1] * f * unit).toFixed(1)}`;
      if (prev) {
        const s = (((-0.25 - a / TAU) % 1) + 1) % 1;
        const front = Math.min(1, Math.max(0, (n[2] + 0.5) / 1.3));
        const alpha = (Math.round((0.16 + 0.84 * front) * 6) / 6).toFixed(2);
        const stroke = color ?? `rgb(${aurora(Math.round(s * 48) / 48).join(",")})`;
        const key = `stroke="${stroke}" stroke-opacity="${alpha}"`;
        groups.set(key, (groups.get(key) ?? "") + `M${prev}L${pt}`);
      }
      prev = pt;
    }
  }
  const paths = [...groups].map(([k, d]) => `<path ${k} d="${d}"/>`).join("");
  return `<g fill="none" stroke-width="${width}" stroke-linecap="round">${paths}</g>`;
}

const svg = (size, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;

await mkdir("public/brand", { recursive: true });

const luminous = torus({ lines: 60, steps: 220, size: 900, width: 1.6 });
await sharp(Buffer.from(svg(900, luminous))).webp({ quality: 72 }).toFile("public/brand/simbolo-luminoso.webp");

// Abaixo de 48 px o brand book pede o monocromático, com menos fios e mais grossos.
await writeFile("public/brand/simbolo-branco.svg", svg(96, torus({ lines: 18, steps: 72, size: 96, width: 1.5, color: "#fff" })));
await writeFile("public/brand/simbolo-preto.svg", svg(96, torus({ lines: 18, steps: 72, size: 96, width: 1.5, color: "#000" })));

const icon = `<rect width="256" height="256" rx="56" fill="#000"/>${torus({ lines: 22, steps: 110, size: 256, width: 3.4 })}`;
await sharp(Buffer.from(svg(256, icon))).png().toFile("app/icon.png");

// Imagem de compartilhamento: só o símbolo sobre preto, com o brilho Aurora nos cantos.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="a" cx="0" cy="1" r=".9"><stop stop-color="#2789B5" stop-opacity=".34"/><stop offset="1" stop-color="#2789B5" stop-opacity="0"/></radialGradient>
    <radialGradient id="b" cx="1" cy="0" r=".9"><stop stop-color="#732D14" stop-opacity=".6"/><stop offset="1" stop-color="#732D14" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#000"/><rect width="1200" height="630" fill="url(#a)"/><rect width="1200" height="630" fill="url(#b)"/>
  <g transform="translate(325 40)">${torus({ lines: 60, steps: 200, size: 550, width: 1.15 })}</g></svg>`;
await sharp(Buffer.from(og)).png().toFile("app/opengraph-image.png");
await writeFile("app/opengraph-image.alt.txt", "Símbolo da Toruz AI: um torus desenhado com fios de luz");
