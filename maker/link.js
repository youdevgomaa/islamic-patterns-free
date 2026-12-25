import { GRIDS, clampAngle } from './options.js';

const COLOR_KEYS = ['ground', 'star', 'accent', 'small', 'line', 'edge'];
const LIMITS = { band: [0.03, 0.2], zoom: [30, 180] };

export function toHash({ tiling, angle, band, zoom, inner, core, colors }) {
  const params = new URLSearchParams({ g: tiling, a: angle, b: band, z: zoom, s: `${Number(inner)}${Number(core)}` });
  params.set('c', COLOR_KEYS.map((k) => colors[k].slice(1)).join('-'));
  return `#${params}`;
}

/** Reads a shared link. Anything missing or invalid is left out, so defaults apply. */
export function fromHash(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const tiling = GRIDS.some((g) => g.id === params.get('g')) ? params.get('g') : null;
  if (!tiling) return {};
  const number = (key) => (params.get(key)?.trim() ? Number(params.get(key)) : NaN);
  const limited = (key, name) => {
    const value = number(key);
    const [min, max] = LIMITS[name];
    return Number.isFinite(value) ? { [name]: Math.min(max, Math.max(min, value)) } : {};
  };
  const angle = number('a');
  const colors = (params.get('c') ?? '').split('-');
  const areColors = colors.length === COLOR_KEYS.length && colors.every((c) => /^[0-9a-f]{6}$/i.test(c));
  const stars = /^[01]{2}$/.test(params.get('s') ?? '') ? { inner: params.get('s')[0] === '1', core: params.get('s')[1] === '1' } : {};
  return {
    tiling,
    ...(Number.isFinite(angle) ? { angle: clampAngle(tiling, angle) } : {}),
    ...limited('b', 'band'),
    ...limited('z', 'zoom'),
    ...stars,
    ...(areColors ? { colors: Object.fromEntries(COLOR_KEYS.map((k, i) => [k, `#${colors[i]}`])) } : {}),
  };
}
