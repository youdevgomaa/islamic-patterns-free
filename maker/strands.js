import { coreShape, layout } from './render.js';

const UNIT_PX = 1000;
const closed = (points) => points.map((p, i) => [p, points[(i + 1) % points.length]]);
const key = ([p, q]) => [p, q].map((v) => v.map((n) => Math.round(n * 1e4)).join()).sort().join('|');
const unique = (segments) => [...new Map(segments.map((s) => [key(s), s])).values()];

/**
 * Line segments of one repeat rectangle, measured in polygon edge lengths.
 * Segments of neighbours that come within 0.2 of the rectangle are included.
 */
export function strands(design) {
  const { shapes, width, height, unit } = layout(design, UNIT_PX);
  const k = 1 / unit;
  const toUnits = (segment) => segment.map(([x, y]) => [x * k, y * k]);
  const lines = shapes.flatMap(({ star, inner }) => [...closed(star.outline), ...(inner?.lines ?? [])]);
  const cores = design.core ? shapes.flatMap(({ star, inner }) => (inner ? closed(coreShape(star, inner)) : [])) : [];
  const biggest = Math.max(...shapes.map((s) => s.sides));
  const centers = shapes.filter((s) => s.sides === biggest).map((s) => s.star.center.map((v) => v * k));
  const [w, h] = [width * k, height * k];
  const fromMiddle = ([x, y]) => Math.hypot(x - w / 2, y - h / 2);
  return {
    width: w,
    height: h,
    lines: unique(lines.map(toUnits)),
    cores: unique(cores.map(toUnits)),
    center: [...centers].sort((p, q) => fromMiddle(p) - fromMiddle(q))[0],
  };
}
