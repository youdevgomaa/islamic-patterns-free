/** Beyond this distance (in edge lengths) every point counts as equally far from a strand. */
export const REACH = 0.2;
const CELL = 0.05;
const wrap = (v, size) => ((v % size) + size) % size;

export function distanceToSegment(x, y, ax, ay, bx, by) {
  const [dx, dy] = [bx - ax, by - ay];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lengthSquared)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Returns distance(x, y) to the nearest strand; the plane repeats every width x height. */
export function distanceField({ width, height, lines, cores = [] }) {
  const segments = [...lines, ...cores];
  const [columns, rows] = [Math.ceil(width / CELL), Math.ceil(height / CELL)];
  const near = REACH + CELL * Math.SQRT1_2;
  const cells = Array.from({ length: columns * rows }, (_, i) => {
    const [x, y] = [((i % columns) + 0.5) * CELL, (Math.floor(i / columns) + 0.5) * CELL];
    return Float64Array.from(segments.filter(([p, q]) => distanceToSegment(x, y, ...p, ...q) <= near).flat(2));
  });
  return (px, py) => {
    const [x, y] = [wrap(px, width), wrap(py, height)];
    const cell = cells[Math.min(rows - 1, Math.floor(y / CELL)) * columns + Math.min(columns - 1, Math.floor(x / CELL))];
    let best = REACH;
    for (let i = 0; i < cell.length; i += 4) {
      const d = distanceToSegment(x, y, cell[i], cell[i + 1], cell[i + 2], cell[i + 3]);
      if (d < best) best = d;
    }
    return best;
  };
}
