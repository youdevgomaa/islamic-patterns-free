import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromHash, toHash } from '../maker/link.js';
import { inflateSync } from 'node:zlib';
import { heightMap, png16 } from '../maker/height.js';
import { GRIDS, toDesign } from '../maker/options.js';
import { PALETTES } from '../maker/palettes.js';
import { tileSvg } from '../maker/render.js';

const state = { tiling: 'garden', angle: 55.5, band: 0.1, zoom: 90, inner: true, core: false, colors: PALETTES.plum };

test('a shared link opens the same pattern', () => assert.deepEqual(fromHash(toHash(state)), state));
test('an empty or unknown link falls back to defaults', () => {
  assert.deepEqual(fromHash(''), {});
  assert.deepEqual(fromHash('#g=nope&a=50'), {});
});
test('unsafe values in a link are ignored or limited', () => {
  const read = fromHash('#g=palace&a=9999&b=5&z=-3&s=9&c="><script>-1-2-3-4-5');
  assert.deepEqual(read, { tiling: 'palace', angle: 78, band: 0.2, zoom: 30 });
});
test('every grid draws at its smallest and largest angle with no broken numbers', () => {
  for (const { id, min, max } of GRIDS) for (const angle of [min, max]) for (const inner of [true, false]) {
    const { svg } = tileSvg(toDesign({ tiling: id, angle, inner, core: true, band: 0.09 }), PALETTES.lapis, 500);
    assert.ok(!/NaN|Infinity|null|undefined/.test(svg), `${id} ${angle}`);
  }
});

test('the height map is a valid 16-bit grey PNG that covers the full range', async () => {
  const map = heightMap(toDesign({ tiling: 'octagon', angle: 60, inner: true, core: true, band: 0.09 }), 'strap', 256);
  const bytes = Buffer.from(await (await png16(map)).arrayBuffer());
  assert.equal(bytes.readUInt32BE(16), map.width);
  assert.deepEqual([bytes[24], bytes[25]], [16, 0]);
  const start = bytes.indexOf('IDAT') + 4;
  const rows = inflateSync(bytes.subarray(start, start + bytes.readUInt32BE(start - 8)));
  const stride = map.width * 2 + 1;
  const decoded = Buffer.from(rows);
  for (let i = stride; i < decoded.length; i++) if (i % stride) decoded[i] = (rows[i] + decoded[i - stride]) & 255;
  const last = (map.height - 1) * stride + 1;
  assert.equal(decoded.readUInt16BE(last), map.values[(map.height - 1) * map.width]);
  assert.ok(Math.max(...map.values) > 60000 && Math.min(...map.values) === 0);
});
