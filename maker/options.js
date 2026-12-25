/** Grids offered in the maker, with the star angles that draw cleanly on each. */
export const GRIDS = [
  { id: 'palace', label: 'Palace', min: 40, max: 78 },
  { id: 'dodecagon', label: 'Twelve', min: 40, max: 78 },
  { id: 'courtyard', label: 'Courtyard', min: 40, max: 78 },
  { id: 'octagon', label: 'Eight', min: 40, max: 78 },
  { id: 'decagon', label: 'Ten', min: 38, max: 50 },
  { id: 'garden', label: 'Garden', min: 38, max: 78 },
  { id: 'kagome', label: 'Small star', min: 36, max: 78 },
  { id: 'hexagon', label: 'Six', min: 40, max: 78 },
  { id: 'square', label: 'Four', min: 26, max: 76 },
];
const BIG_GRIDS = new Set(['palace', 'dodecagon', 'courtyard', 'octagon', 'decagon']);
export const hasInnerStar = (tiling) => BIG_GRIDS.has(tiling);

/** Steeper angles need the longer reach to form a clean inner star. */
export function toDesign({ tiling, angle, inner, core, band }) {
  const isUsed = inner && hasInnerStar(tiling);
  return { tiling, angle, band, reach: isUsed ? (angle >= 68 ? 3 : 2) : undefined, core: isUsed && core };
}
export const clampAngle = (tiling, angle) => {
  const { min, max } = GRIDS.find((g) => g.id === tiling);
  return Math.min(max, Math.max(min, angle));
};
