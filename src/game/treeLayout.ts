/** Tree branch geometry and bird landing timings. Coordinates are fractions: x of width, y of height. */
export interface Branch {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** (x1, y1) sits at the trunk, (x2, y2) at the tip. */
export const TREE_BRANCHES: readonly Branch[] = [
  { x1: 0.5, y1: 0.78, x2: 0.06, y2: 0.62 },
  { x1: 0.5, y1: 0.68, x2: 0.94, y2: 0.54 },
  { x1: 0.5, y1: 0.52, x2: 0.12, y2: 0.38 },
  { x1: 0.5, y1: 0.44, x2: 0.88, y2: 0.3 },
];

/** Branch thickness as a fraction of min(width, height). */
export const BRANCH_WIDTH = 0.045;
/** Birds perch only on this part of each branch (away from trunk and tip leaves). */
export const PERCH_T_MIN = 0.3;
export const PERCH_T_MAX = 0.85;
export const FLY_MIN_S = 2;
export const FLY_MAX_S = 5;
export const PERCH_MIN_S = 3;
export const PERCH_MAX_S = 6;
/** pt/s while flying to the perch. */
export const APPROACH_SPEED = 140;
export const TAKEOFF_SPEED_MIN = 50;
export const TAKEOFF_SPEED_MAX = 110;

export const PERCH_SLOT_SPACING = 0.16;
/** Wing beats per second while flying / flying away. */
export const FLAP_HZ = 4;
export const FLAP_HZ_FLYAWAY = 7;

/**
 * Flat foot points [x1,y1,x2,y2,...] in px on the branch tops. Each branch gets
 * max(1, floor(len / (PERCH_SLOT_SPACING·m))) evenly spaced slots over [PERCH_T_MIN, PERCH_T_MAX], m = min(w,h).
 */
export function perchSlots(width: number, height: number): number[] {
  const m = Math.min(width, height);
  const top = (BRANCH_WIDTH * m) / 2;
  const out: number[] = [];
  for (const b of TREE_BRANCHES) {
    const dx = (b.x2 - b.x1) * width;
    const dy = (b.y2 - b.y1) * height;
    const len = Math.hypot(dx, dy) * (PERCH_T_MAX - PERCH_T_MIN);
    const k = Math.max(1, Math.floor(len / (PERCH_SLOT_SPACING * m)));
    for (let i = 0; i < k; i++) {
      const t = PERCH_T_MIN + ((i + 0.5) / k) * (PERCH_T_MAX - PERCH_T_MIN);
      out.push(b.x1 * width + t * dx, b.y1 * height + t * dy - top);
    }
  }
  return out;
}
