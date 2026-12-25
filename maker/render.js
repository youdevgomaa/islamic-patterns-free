import { add, rotate, scale, sub } from './geometry.js';
import { innerStar, starOf } from './motif.js';
import { TILINGS, rectangle } from './tilings.js';

const BIG = 8;
const f = (n) => String(Math.round(n * 1000) / 1000);
const path = (points) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
const line = ([p, q]) => `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`;

/** Shapes of one repeat rectangle in pixels, including neighbours that reach into it. */
export function layout({ tiling, angle, reach }, width) {
  const spec = TILINGS[tiling];
  const box = rectangle(spec);
  const k = width / box.width;
  const height = box.height * k;
  const turn = (-Math.atan2(box.axes[0][1], box.axes[0][0]) * 180) / Math.PI;
  const toPixels = (p) => {
    const [x, y] = scale(rotate(p, turn), k);
    return [x, y];
  };
  const margin = k * 0.2;
  const isVisible = (points) => {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    return Math.max(...xs) > -margin && Math.min(...xs) < width + margin && Math.max(...ys) > -margin && Math.min(...ys) < height + margin;
  };
  const range = [-3, -2, -1, 0, 1, 2, 3];
  const [a, b] = spec.lattice;
  const shapes = range.flatMap((i) => range.flatMap((j) => spec.polygons.map((polygon) => {
    const offset = add(scale(a, i), scale(b, j));
    return polygon.map((p) => toPixels(add(p, offset)));
  }))).filter(isVisible).map((polygon) => {
    const star = starOf(polygon, angle);
    return { sides: star.sides, polygon, star, inner: star.sides >= BIG && reach ? innerStar(star, reach) : null };
  });
  return { shapes, width, height, unit: k };
}

function strokes(shapes, hasCore) {
  return shapes.map(({ star, inner }) => {
    if (!inner) return path(star.outline);
    return path(star.outline) + inner.lines.map(line).join('') + (hasCore ? path(coreShape(star, inner)) : '');
  }).join('');
}

/** Pointed star in the middle of a large rosette, turned half a step. */
export function coreShape({ center, sides }, inner) {
  const outer = inner.points.map((p) => add(center, scale(sub(p, center), 0.72)));
  const inset = outer.map((p) => add(center, scale(rotate(sub(p, center), 180 / sides), 0.62)));
  return outer.flatMap((p, i) => [p, inset[i]]);
}

/** Full-colour repeat tile. Returns { svg, width, height } with height in exact pixels. */
export function tileSvg(design, palette, width = 1000) {
  const { shapes, height, unit } = layout(design, width);
  const band = unit * (design.band ?? 0.09);
  const fills = shapes.map(({ sides, star, inner }) => {
    const base = `<path d="${path(star.outline)}" fill="${sides >= 6 ? palette.star : palette.small}"/>`;
    if (!inner) return base;
    const core = design.core ? `<path d="${path(coreShape(star, inner))}" fill="${palette.star}"/>` : '';
    return `${base}<path d="${path(starShape(inner))}" fill="${palette.accent}"/>${core}`;
  });
  const d = strokes(shapes, design.core);
  const body = `<rect width="${f(width)}" height="${f(height)}" fill="${palette.ground}"/>${fills.join('')}`
    + `<g fill="none" stroke-linejoin="miter" stroke-linecap="round"><path d="${d}" stroke="${palette.edge}" stroke-width="${f(band * 1.7)}"/>`
    + `<path d="${d}" stroke="${palette.line}" stroke-width="${f(band)}"/></g>`;
  return { svg: wrap(body, width, height), body, width, height };
}

/** Lines only, on transparent background. */
export function lineSvg(design, colour = '#111111', width = 1000) {
  const { shapes, height, unit } = layout(design, width);
  const body = `<path d="${strokes(shapes, design.core)}" fill="none" stroke="${colour}" stroke-linecap="round" stroke-width="${f(unit * (design.band ?? 0.09) * 0.5)}"/>`;
  return { svg: wrap(body, width, height), body, width, height };
}

/** Closed outline that alternates inner points with the crossings between them. */
function starShape({ points, crossings }) {
  const n = points.length;
  return points.flatMap((p, i) => [p, crossings[(i + 1) % n]]);
}

/** The empty first rectangle marks the repeat area when the tile becomes an Illustrator swatch. */
const wrap = (body, width, height) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${f(width)}" height="${f(height)}" viewBox="0 0 ${f(width)} ${f(height)}"><rect width="${f(width)}" height="${f(height)}" fill="none"/>${body}</svg>`;
