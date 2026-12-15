export type CreatureKind = 'fish' | 'clownfish' | 'puffer' | 'jellyfish' | 'crab' | 'octopus' | 'bluebird' | 'robin' | 'canary' | 'parrot';
/** straight: bounces in lines; circle: turns at a constant rate; wander: turn rate drifts randomly. */
export type CreatureMotion = 'straight' | 'circle' | 'wander';

/** x,y = top-left corner in points; vx,vy in points per second; turnRate in rad/s (+ = clockwise on screen). */
export interface CreatureModel {
  id: string;
  kind: CreatureKind;
  color: string;
  generation: number;
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  motion: CreatureMotion;
  turnRate: number;
}

export type Rng = () => number;

export interface Bounds {
  width: number;
  height: number;
}

export const INITIAL_CREATURES = 4;
export const SPAWN_INTERVAL_MS = 2500;
/** Auto-spawn only while the total number of creatures is below this. */
export const AUTO_SPAWN_MAX_POPULATION = 8;
/** Hard cap including split children. */
export const MAX_TOTAL_CREATURES = 30;
/** gen0 -> 3 children, gen1 -> 2 children, gen2 pops (no children). */
export const SPLIT_COUNTS = [3, 2];
/** Each child gets its own random scale of the parent's size in [MIN, MAX]. */
export const CHILD_SCALE_MIN = 0.6;
export const CHILD_SCALE_MAX = 0.85;
/** Children never shrink below this (pt), so they stay easy for paws to hit. */
export const MIN_CREATURE_SIZE = 80;
export const CHILD_SPEED_FACTOR = 1.6;
/** Hit if distance(touch, center) <= size * HIT_RADIUS_FACTOR (generous for paws). */
export const HIT_RADIUS_FACTOR = 0.55;

/** Chance of each motion for a new creature (each child re-rolls); the rest move straight. */
export const CIRCLE_CHANCE = 0.35;
export const WANDER_CHANCE = 0.35;
/** Circling turn rate magnitude range (rad/s); circle radius = speed / turnRate. */
export const CIRCLE_TURN_MIN = 0.5;
export const CIRCLE_TURN_MAX = 1.1;
/** Wander: turn rate random-walks with this strength (rad/s per √s), decays toward 0 at this rate (1/s), capped at max (rad/s). */
export const WANDER_JITTER = 4;
export const WANDER_DECAY = 0.5;
export const WANDER_MAX_TURN = 1.5;

export const KIND_COLORS: Record<CreatureKind, string[]> = {
  fish: ['#FFB300', '#7E57C2', '#26A69A'],
  clownfish: ['#FF7043'],
  puffer: ['#FDD835'],
  jellyfish: ['#F48FB1'],
  crab: ['#E53935'],
  octopus: ['#AB47BC'],
  bluebird: ['#42A5F5'],
  robin: ['#A1887F'],
  canary: ['#FDD835'],
  parrot: ['#43A047', '#E53935'],
};

export const OCEAN_KINDS: readonly CreatureKind[] = ['fish', 'clownfish', 'puffer', 'jellyfish', 'crab', 'octopus'];
export const BIRD_KINDS: readonly CreatureKind[] = ['bluebird', 'robin', 'canary', 'parrot'];

// Per-load prefix: a hot reload re-runs this module and resets the counter while creatures
// created by the previous load are still on screen, so bare counters would collide.
const ID_PREFIX = `c${Date.now().toString(36)}_`;
let nextId = 0;

function pick<T>(items: readonly T[], rng: Rng): T {
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
}

export function randomMotion(rng: Rng): Pick<CreatureModel, 'motion' | 'turnRate'> {
  'worklet';
  const r = rng();
  if (r < CIRCLE_CHANCE) {
    const magnitude = CIRCLE_TURN_MIN + (CIRCLE_TURN_MAX - CIRCLE_TURN_MIN) * rng();
    return { motion: 'circle', turnRate: rng() < 0.5 ? -magnitude : magnitude };
  }
  return { motion: r < CIRCLE_CHANCE + WANDER_CHANCE ? 'wander' : 'straight', turnRate: 0 };
}

export function createCreature(bounds: Bounds, kinds: readonly CreatureKind[], rng: Rng = Math.random): CreatureModel {
  const kind = pick(kinds, rng);
  const color = pick(KIND_COLORS[kind], rng);
  const size = Math.min(220, Math.max(90, Math.min(bounds.width, bounds.height) * (0.2 + 0.08 * rng())));
  const x = rng() * Math.max(0, bounds.width - size);
  const y = rng() * Math.max(0, bounds.height - size);
  const speed = 40 + 50 * rng();
  const angle = rng() * 2 * Math.PI;
  return {
    id: `${ID_PREFIX}${nextId++}`,
    kind,
    color,
    generation: 0,
    size,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    ...randomMotion(rng),
  };
}

/** Children of a hit creature, centered on `center`; empty when the creature should just pop. */
export function splitCreature(
  parent: CreatureModel,
  center: { x: number; y: number },
  rng: Rng = Math.random,
): CreatureModel[] {
  if (parent.generation >= SPLIT_COUNTS.length) return [];
  const n = SPLIT_COUNTS[parent.generation];
  const speed = Math.hypot(parent.vx, parent.vy) * CHILD_SPEED_FACTOR;
  const children: CreatureModel[] = [];
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n + rng() * 0.5;
    const scale = CHILD_SCALE_MIN + (CHILD_SCALE_MAX - CHILD_SCALE_MIN) * rng();
    const size = Math.max(MIN_CREATURE_SIZE, parent.size * scale);
    children.push({
      id: `${ID_PREFIX}${nextId++}`,
      kind: parent.kind,
      color: parent.color,
      generation: parent.generation + 1,
      size,
      x: center.x - size / 2,
      y: center.y - size / 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      ...randomMotion(rng),
    });
  }
  return children;
}
