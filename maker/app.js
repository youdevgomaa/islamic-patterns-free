import { GRIDS, clampAngle, hasInnerStar, toDesign } from './options.js';
import { PALETTES } from './palettes.js';
import { tileSvg } from './render.js';
import { TILINGS, rectangle } from './tilings.js';
import { fromHash, toHash } from './link.js';
import { heightMap, png16 } from './height.js';

const COLOR_LABELS = { ground: 'Shapes', star: 'Stars', accent: 'Accent', small: 'Small shapes', line: 'Lines', edge: 'Line edge' };
const DOWNLOAD_WIDTH = 1600;
const HEIGHT_MAP_SIZE = 2048;
const START = { tiling: 'palace', angle: 60, band: 0.09, zoom: 84, inner: true, core: true, colors: PALETTES.lapis };
const $ = (id) => document.getElementById(id);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let state = { ...START, ...fromHash(location.hash) };

const tile = (width) => tileSvg(toDesign(state), state.colors, width);
const toUrl = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

function draw() {
  const { svg, width, height } = tile(rectangle(TILINGS[state.tiling]).width * state.zoom);
  $('stage').style.backgroundImage = `url("${toUrl(svg)}")`;
  $('stage').style.backgroundSize = `${width}px ${height}px`;
}

function syncControls() {
  const grid = GRIDS.find((g) => g.id === state.tiling);
  Object.assign($('angle'), { min: grid.min, max: grid.max, value: state.angle });
  $('angleOut').textContent = `${state.angle}°`;
  $('band').value = state.band;
  $('zoom').value = state.zoom;
  $('inner').checked = state.inner;
  $('core').checked = state.core;
  $('core').disabled = !state.inner;
  $('stars').hidden = !hasInnerStar(state.tiling);
  document.querySelectorAll('#grids button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === state.tiling));
  document.querySelectorAll('#palettes button').forEach((b) =>
    b.setAttribute('aria-pressed', Object.entries(PALETTES[b.dataset.id]).every(([k, v]) => state.colors[k].toLowerCase() === v.toLowerCase())));
  document.querySelectorAll('#colors input').forEach((input) => { input.value = state.colors[input.dataset.id]; });
}

function update(change) {
  const next = { ...state, ...change };
  state = { ...next, angle: clampAngle(next.tiling, next.angle) };
  syncControls();
  draw();
}

function surprise() {
  const grid = pick(GRIDS);
  const steps = Math.floor((grid.max - grid.min) / 0.5);
  update({
    tiling: grid.id,
    angle: grid.min + Math.floor(Math.random() * (steps + 1)) * 0.5,
    colors: PALETTES[pick(Object.keys(PALETTES))],
    inner: Math.random() < 0.85,
    core: Math.random() < 0.6,
  });
}

function saveAs(blob, name) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function download() {
  const { svg, height } = tile(DOWNLOAD_WIDTH);
  const image = new Image();
  image.src = toUrl(svg);
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: DOWNLOAD_WIDTH, height: Math.round(height) });
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The browser could not create the PNG');
  saveAs(blob, `islamic-pattern-${state.tiling}-${state.angle}.png`);
}

async function downloadHeight() {
  $('status').textContent = 'Making the height map…';
  // Two frames let the message appear before the heavy work starts.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const style = $('relief').value;
  const blob = await png16(heightMap(toDesign(state), style, HEIGHT_MAP_SIZE));
  saveAs(blob, `islamic-height-${style}-${state.tiling}-${state.angle}.png`);
}

/** Runs a button action and tells the user how it went. */
const report = (action, done, failed) => async () => {
  try {
    await action();
    $('status').textContent = done;
  } catch (error) {
    console.error(error);
    $('status').textContent = failed;
  }
};

function copyLink() {
  history.replaceState(null, '', toHash(state));
  return navigator.clipboard.writeText(location.href);
}

const button = (id, text, onClick) => {
  const element = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
  element.dataset.id = id;
  element.addEventListener('click', onClick);
  return element;
};

$('grids').append(...GRIDS.map((g) => button(g.id, g.label, () => update({ tiling: g.id }))));
$('palettes').append(...Object.entries(PALETTES).map(([id, p]) => {
  const swatch = button(id, '', () => update({ colors: p }));
  swatch.setAttribute('aria-label', `${id} colors`);
  swatch.style.background = `linear-gradient(135deg, ${p.ground} 50%, ${p.accent} 50%)`;
  return swatch;
}));
$('colors').append(...Object.entries(COLOR_LABELS).map(([id, text]) => {
  const label = Object.assign(document.createElement('label'), { textContent: text });
  const input = Object.assign(document.createElement('input'), { type: 'color' });
  input.dataset.id = id;
  input.addEventListener('input', () => update({ colors: { ...state.colors, [id]: input.value } }));
  label.append(input);
  return label;
}));
for (const id of ['angle', 'band', 'zoom']) $(id).addEventListener('input', (e) => update({ [id]: Number(e.target.value) }));
for (const id of ['inner', 'core']) $(id).addEventListener('change', (e) => update({ [id]: e.target.checked }));
$('random').addEventListener('click', surprise);
$('share').addEventListener('click', report(copyLink, 'Link copied. It opens this exact pattern.', 'Could not copy. The link is in the address bar.'));
$('save').addEventListener('click', report(download, 'Saved. Place copies side by side, or use it as a pattern fill.', 'The download failed. Try another browser.'));
$('saveHeight').addEventListener('click', report(downloadHeight, 'Saved. Load it as non-color data in Blender, ZBrush or Substance.', 'The height map failed. Try another browser.'));
addEventListener('hashchange', () => update(fromHash(location.hash)));
update({});
