import { add, centroid, dist, intersect, midpoint, rotate, sub } from './geometry.js';

/**
 * Hankin's "polygons in contact" method: from each edge midpoint two rays enter the
 * polygon at `angle` to the edge. Neighbouring rays meet and form a star.
 */
export function starOf(polygon, angle) {
  const n = polygon.length;
  const isClockwise = signedArea(polygon) < 0;
  const points = isClockwise ? [...polygon].reverse() : polygon;
  const edges = points.map((p, i) => {
    const q = points[(i + 1) % n];
    const along = sub(q, p);
    return { mid: midpoint(p, q), forward: rotate(along, angle), backward: rotate(along, 180 - angle) };
  });
  const meet = (i, step) => {
    const [from, to] = [edges[i], edges[(i + step) % n]];
    // At angle 180/n the two rays lie on one line, so they meet halfway.
    return intersect(from.mid, from.forward, to.mid, to.backward) ?? midpoint(from.mid, to.mid);
  };
  const outline = edges.flatMap((edge, i) => [edge.mid, meet(i, 1)]);
  return { edges, meet, outline, center: centroid(points), sides: n };
}

const signedArea = (points) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0) / 2;

/** Second star made by letting each ray run on to the ray `reach` edges away. */
export function innerStar(star, reach = 2) {
  const { edges, meet, sides } = star;
  const inner = edges.map((_, i) => meet(i, reach));
  const lines = edges.flatMap((edge, i) => [[edge.mid, inner[i]], [edges[(i + reach) % sides].mid, inner[i]]]);
  const crossings = edges.map((_, i) => meet(i, reach - 1));
  const isUsable = inner.every((p, i) => p && dist(p, star.center) < dist(edges[i].mid, star.center));
  return isUsable ? { points: inner, lines, crossings } : null;
}

export const translate = (points, offset) => points.map((p) => add(p, offset));
