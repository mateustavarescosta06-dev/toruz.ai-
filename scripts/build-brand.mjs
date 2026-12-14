// Gera os arquivos estáticos do símbolo (public/brand, app/icon.png).
// Geometria do brand book: fios helicoidais que dão três voltas no tubo enquanto percorrem o anel.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { AURORA } from "../lib/scene/palette.ts";

const TAU = Math.PI * 2;
const TUBE = 0.54;
const TILT = { x: -0.42, y: -0.3 };
// O mesmo gradiente da cena do site, um pouco mais suave: aqui não há brilho nem preto entre quadros.
const STOPS = AURORA.map(([at, ...rgb]) => {
  const luma = rgb[0] * 0.3 + rgb[1] * 0.55 + rgb[2] * 0.15;
  return [at, rgb.map((v) => Math.round((luma + (v - luma) * 0.8) * 240))];
});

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

// Símbolo para navegadores sem WebGL, com o acabamento da cena: trama macia e halo em volta da forma.
const luminous = await sharp(Buffer.from(svg(900, torus({ lines: 60, steps: 220, size: 900, width: 2.6 })))).png().toBuffer();
const layer = (sigma, light) => sharp(luminous).blur(sigma).linear([light, light, light, light], [0, 0, 0, 0]).png().toBuffer();
await sharp(await layer(0.9, 0.8))
  .composite([{ input: await layer(5, 0.55), blend: "screen" }, { input: await layer(22, 0.5), blend: "screen" }])
  .webp({ quality: 78 })
  .toFile("public/brand/simbolo-luminoso.webp");

// Abaixo de 48 px o brand book pede o monocromático, com menos fios e mais grossos.
await writeFile("public/brand/simbolo-branco.svg", svg(96, torus({ lines: 18, steps: 72, size: 96, width: 1.5, color: "#fff" })));
await writeFile("public/brand/simbolo-preto.svg", svg(96, torus({ lines: 18, steps: 72, size: 96, width: 1.5, color: "#000" })));

const icon = `<rect width="256" height="256" rx="56" fill="#000"/>${torus({ lines: 22, steps: 110, size: 256, width: 3.4 })}`;
await sharp(Buffer.from(svg(256, icon))).png().toFile("app/icon.png");
