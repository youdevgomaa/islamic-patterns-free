import { add, area, centroid, dist, polar, scale } from './geometry.js';

/** Every polygon has side length 1. */
export const apothem = (n) => 1 / (2 * Math.tan(Math.PI / n));
export const circumradius = (n) => 1 / (2 * Math.sin(Math.PI / n));

/** Regular n-gon with one edge facing the direction `normal` (degrees). */
export function regular(n, center, normal) {
  return Array.from({ length: n }, (_, k) => add(center, polar(circumradius(n), normal + 180 / n + (360 / n) * k)));
}

/** n-gon glued to the edge of an m-gon at `center` whose outward normal is `normal`. */
const glued = (n, m, normal, center = [0, 0]) =>
  regular(n, add(center, polar(apothem(m) + apothem(n), normal)), normal + 180);

const hexLattice = (length, turn = 0) => [polar(length, turn), polar(length, turn + 60)];

/** The hexagon left between four edge-sharing decagons. */
function decagonGap() {
  const step = 2 * apothem(10);
  const [a, b] = [polar(step, 0), polar(step, 72)];
  const edge = (center, normal) => [-18, 18].map((t) => add(center, polar(circumradius(10), normal + t)));
  const points = [
    ...edge([0, 0], 36), ...edge(a, 108), ...edge(a, 144),
    ...edge(add(a, b), 216), ...edge(b, 288), ...edge(b, 324),
  ];
  const unique = points.filter((p, i) => points.findIndex((q) => dist(p, q) < 1e-6) === i);
  const middle = centroid(unique);
  return [...unique].sort((p, q) => Math.atan2(p[1] - middle[1], p[0] - middle[0]) - Math.atan2(q[1] - middle[1], q[0] - middle[0]));
}

/** Lattice vectors plus the polygons in one primitive cell. */
export const TILINGS = {
  square: { lattice: [[1, 0], [0, 1]], polygons: [regular(4, [0, 0], 0)] },
  hexagon: { lattice: hexLattice(2 * apothem(6)), polygons: [regular(6, [0, 0], 0)] },
  octagon: {
    lattice: [[2 * apothem(8), 0], [0, 2 * apothem(8)]],
    polygons: [regular(8, [0, 0], 0), glued(4, 8, 45)],
  },
  dodecagon: {
    lattice: hexLattice(2 * apothem(12)),
    polygons: [regular(12, [0, 0], 0), glued(3, 12, 30), glued(3, 12, 90)],
  },
  palace: {
    lattice: hexLattice(2 * apothem(12) + 1),
    polygons: [regular(12, [0, 0], 0), ...[0, 60, 120].map((t) => glued(4, 12, t)), ...[30, 90].map((t) => glued(6, 12, t))],
  },
  garden: {
    lattice: hexLattice(2 * apothem(6) + 1),
    polygons: [
      regular(6, [0, 0], 0),
      ...[0, 60, 120].map((t) => glued(4, 6, t)),
      ...[30, 90].map((t) => regular(3, polar(circumradius(6) + circumradius(3), t), t)),
    ],
  },
  kagome: {
    lattice: hexLattice(2, 0),
    polygons: [regular(6, [0, 0], 30), glued(3, 6, 30), glued(3, 6, 90)],
  },
  decagon: {
    lattice: [polar(2 * apothem(10), 0), polar(2 * apothem(10), 72)],
    polygons: [regular(10, [0, 0], 0), decagonGap()],
  },
  courtyard: {
    lattice: [[2 * apothem(12), 0], [0, 2 * apothem(12)]],
    polygons: [
      regular(12, [0, 0], 0),
      ...[30, 60, 120, 330].map((t) => glued(3, 12, t)),
      regular(4, [apothem(12), apothem(12)], 0),
    ],
  },
};

/** Smallest rectangle that repeats: the cell itself, or the rhombus diagonals. */
export function rectangle({ lattice: [a, b] }) {
  const isSquare = Math.abs(a[0] * b[0] + a[1] * b[1]) < 1e-9;
  if (isSquare) return { axes: [a, b], width: Math.hypot(...a), height: Math.hypot(...b), cells: 1 };
  const long = add(a, b);
  const short = add(a, scale(b, -1));
  return { axes: [short, long], width: Math.hypot(...short), height: Math.hypot(...long), cells: 2 };
}

export const cellArea = ({ lattice: [a, b] }) => Math.abs(a[0] * b[1] - a[1] * b[0]);
export const polygonArea = ({ polygons }) => polygons.reduce((sum, p) => sum + area(p), 0);
