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
export const TAKEOFF_SPEED_MIN = 60;
export const TAKEOFF_SPEED_MAX = 90;

/** Flat pixel segments [x1,y1,x2,y2, ...] of the branch tops (where feet stand), clipped to [PERCH_T_MIN, PERCH_T_MAX]. */
export function perchSegments(width: number, height: number): number[] {
  const top = (BRANCH_WIDTH * Math.min(width, height)) / 2;
  const out: number[] = [];
  for (const b of TREE_BRANCHES) {
    for (const t of [PERCH_T_MIN, PERCH_T_MAX]) {
      out.push((b.x1 + t * (b.x2 - b.x1)) * width, (b.y1 + t * (b.y2 - b.y1)) * height - top);
    }
  }
  return out;
}
