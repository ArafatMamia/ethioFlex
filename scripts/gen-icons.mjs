// Generates EthioFlex app icons as PNGs with no image dependencies.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");
mkdirSync(root, { recursive: true });

const CRC_TABLE = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

const BG = hex("#000000");
const RED = hex("#e50914");
const WHITE = hex("#ffffff");

const inRoundRect = (x, y, rx, ry, rw, rh, r) => {
  if (x < rx || y < ry || x > rx + rw || y > ry + rh) return false;
  const cx = Math.min(Math.max(x, rx + r), rx + rw - r);
  const cy = Math.min(Math.max(y, ry + r), ry + rh - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};

const sign = (px, py, ax, ay, bx, by) => (px - bx) * (ay - by) - (ax - bx) * (py - by);
const inTriangle = (x, y, ax, ay, bx, by, cx, cy) => {
  const d1 = sign(x, y, ax, ay, bx, by);
  const d2 = sign(x, y, bx, by, cx, cy);
  const d3 = sign(x, y, cx, cy, ax, ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
};

/** Shapes live in a 48-unit design grid. */
function shapes(scale, offset, radius, withBackground) {
  const list = [];
  if (withBackground) {
    list.push({
      color: BG,
      test: (x, y) => inRoundRect(x, y, offset, offset, 48 * scale, 48 * scale, radius),
    });
  }
  const u = (v) => offset + v * scale;
  // Red app tile with the white play mark.
  list.push({
    color: RED,
    test: (x, y) => inRoundRect(x, y, u(5), u(5), 38 * scale, 38 * scale, 9 * scale),
  });
  list.push({
    color: WHITE,
    test: (x, y) => inTriangle(x, y, u(21), u(16), u(36), u(24), u(21), u(32)),
  });
  return list;
}

function render(size, { maskable = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const pad = maskable ? size * 0.14 : 0;
  const inner = size - pad * 2;
  const scale = inner / 48;
  const radius = (maskable ? 0 : 13) * scale;
  const layers = shapes(scale, pad, radius, true);
  // Maskable icons must be full-bleed; the platform applies its own mask.
  if (maskable) layers[0] = { color: RED, test: () => true };
  const samples = 3;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;
          let hit = null;
          for (const layer of layers) {
            if (layer.test(px, py)) hit = layer.color;
          }
          if (hit) {
            r += hit[0];
            g += hit[1];
            b += hit[2];
            a += 255;
          }
        }
      }
      const count = samples * samples;
      const index = (y * size + x) * 4;
      if (a > 0) {
        rgba[index] = Math.round(r / (a / 255));
        rgba[index + 1] = Math.round(g / (a / 255));
        rgba[index + 2] = Math.round(b / (a / 255));
        rgba[index + 3] = Math.round(a / count);
      }
    }
  }
  return encodePng(size, size, rgba);
}

const outputs = [
  ["icon-192.png", 192, {}],
  ["icon-512.png", 512, {}],
  ["icon-180.png", 180, {}],
  ["icon-maskable-512.png", 512, { maskable: true }],
];

for (const [name, size, options] of outputs) {
  writeFileSync(join(root, name), render(size, options));
  console.log(`wrote ${name} (${size}×${size})`);
}
