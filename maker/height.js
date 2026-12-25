import { distanceField } from './field.js';
import { PROFILES } from './profiles.js';
import { strands } from './strands.js';

const MAX16 = 65535;
const BAND_TO_HALF = 0.78;

/** 16-bit heights of one repeat tile whose long side has `long` pixels. */
export function heightMap(design, profile, long) {
  const net = strands(design);
  const k = long / Math.max(net.width, net.height);
  const [width, height] = [Math.round(net.width * k), Math.round(net.height * k)];
  const at = distanceField(net);
  const shape = PROFILES[profile];
  const half = design.band * BAND_TO_HALF;
  const values = new Uint16Array(width * height);
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
    values[i] = Math.round(shape(at(((x + 0.5) / width) * net.width, ((y + 0.5) / height) * net.height), half) * MAX16);
  }
  return { values, width, height };
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => Array.from({ length: 8 }).reduce((c) => (c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1), n));
function chunk(type, data) {
  const out = new Uint8Array(data.length + 12);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set([...type].map((c) => c.charCodeAt(0)), 4);
  out.set(data, 8);
  let crc = 0xffffffff;
  for (let i = 4; i < data.length + 8; i++) crc = CRC[(crc ^ out[i]) & 255] ^ (crc >>> 8);
  view.setUint32(data.length + 8, (crc ^ 0xffffffff) >>> 0);
  return out;
}

/** Canvas only saves 8 bits per channel, so the 16-bit grey PNG is written by hand. */
export async function png16({ values, width, height }) {
  const stride = width * 2 + 1;
  const rows = new Uint8Array(stride * height);
  const UP = 2;
  for (let y = 0; y < height; y++) {
    rows[y * stride] = UP;
    for (let x = 0; x < width; x++) {
      const [v, above] = [values[y * width + x], y ? values[(y - 1) * width + x] : 0];
      rows[y * stride + 1 + x * 2] = (v >> 8) - (above >> 8);
      rows[y * stride + 2 + x * 2] = (v & 255) - (above & 255);
    }
  }
  const packed = new Uint8Array(await new Response(new Blob([rows]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([16, 0, 0, 0, 0], 8);
  const signature = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
  return new Blob([signature, chunk('IHDR', header), chunk('IDAT', packed), chunk('IEND', new Uint8Array(0))], { type: 'image/png' });
}
