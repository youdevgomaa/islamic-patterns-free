const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** Height (0 to 1) from the distance to the nearest strand. `w` is half the strand width. */
export const PROFILES = {
  /** Round moulding, like a plaster rope. */
  round: (d, w) => (d >= w ? 0 : Math.sqrt(1 - (d / w) ** 2)),
  /** Flat strap with bevelled sides and a carved line down the middle. */
  strap: (d, w) => smooth((w - d) / (w * 0.35)) * (1 - 0.45 * smooth(1 - d / (w * 0.3))),
  /** Inlaid tiles: every shape is a soft raised piece, strands become grooves. */
  tiles: (d, w) => smooth((d - w * 0.3) / (w * 0.9)),
};
