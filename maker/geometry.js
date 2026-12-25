/** Small 2D helpers. Points are [x, y]; every function returns new values. */
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const scale = (p, k) => [p[0] * k, p[1] * k];
export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const polar = (length, degrees) => {
  const a = (degrees * Math.PI) / 180;
  return [length * Math.cos(a), length * Math.sin(a)];
};
export const centroid = (points) => scale(points.reduce(add, [0, 0]), 1 / points.length);
export const midpoint = (p, q) => scale(add(p, q), 0.5);

export function area(points) {
  const twice = points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);
  return Math.abs(twice) / 2;
}

export const rotate = ([x, y], degrees) => {
  const a = (degrees * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

/** Intersection of two lines given as point + direction, or null when parallel. */
export function intersect(p, d, q, e) {
  const cross = d[0] * e[1] - d[1] * e[0];
  if (Math.abs(cross) < 1e-9) return null;
  const w = sub(q, p);
  const t = (w[0] * e[1] - w[1] * e[0]) / cross;
  return add(p, scale(d, t));
}
