import { useEffect } from 'react';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  ZoomIn,
} from 'react-native-reanimated';

import { CreatureArt } from './CreatureArt';
import { BIRD_KINDS, type CreatureModel, randomMotion, WANDER_DECAY, WANDER_JITTER, WANDER_MAX_TURN } from './spawn';
import {
  APPROACH_SPEED,
  FLAP_HZ,
  FLY_MAX_S,
  FLY_MIN_S,
  PERCH_MAX_S,
  PERCH_MIN_S,
  TAKEOFF_SPEED_MAX,
  TAKEOFF_SPEED_MIN,
} from './treeLayout';

export interface CreatureEntry {
  x: SharedValue<number>;
  y: SharedValue<number>;
  size: number;
}

interface Props {
  model: CreatureModel;
  boundsW: SharedValue<number>;
  boundsH: SharedValue<number>;
  /** Pixel foot points [x1,y1,...]; empty = never land. */
  perches: SharedValue<number[]>;
  /** 1 per perch point held by a bird, else 0. */
  perchTaken: SharedValue<number[]>;
  register: (id: string, entry: CreatureEntry) => () => void;
}

export function Creature({ model, boundsW, boundsH, perches, perchTaken, register }: Props) {
  const { size } = model;
  const x = useSharedValue(model.x);
  const y = useSharedValue(model.y);
  const vx = useSharedValue(model.vx);
  const vy = useSharedValue(model.vy);
  const turnRate = useSharedValue(model.turnRate);
  // 0 flying, 1 approaching a perch, 2 perched.
  const mode = useSharedValue(0);
  const timer = useSharedValue(FLY_MIN_S + Math.random() * (FLY_MAX_S - FLY_MIN_S));
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const facing = useSharedValue(model.vx < 0 ? -1 : 1);
  const isWander = useSharedValue(model.motion === 'wander' ? 1 : 0);
  const slot = useSharedValue(-1);
  // Quadratic Bézier approach: start, control point, length, progress 0..1.
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const cpx = useSharedValue(0);
  const cpy = useSharedValue(0);
  const len = useSharedValue(0);
  const u = useSharedValue(0);
  const flap = useSharedValue(0);
  const isBird = BIRD_KINDS.includes(model.kind);

  // Model is immutable per id; register once for hit-testing, release the perch on removal.
  useEffect(() => {
    const unregister = register(model.id, { x, y, size });
    return () => {
      unregister();
      const j = slot.value;
      if (j >= 0 && j < perchTaken.value.length) {
        perchTaken.modify((a) => {
          'worklet';
          a[j] = 0;
          return a;
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrameCallback((info) => {
    'worklet';
    const dt = (info.timeSincePreviousFrame ?? 16) / 1000;
    const pts = perches.value;
    if (pts.length >= 2) {
      if (mode.value === 2) flap.value = 0;
      else flap.value += dt * FLAP_HZ * 2 * Math.PI;
      if (mode.value === 0) {
        timer.value -= dt;
        if (timer.value <= 0) {
          const taken = perchTaken.value;
          const n = Math.min(pts.length / 2, taken.length);
          const free: number[] = [];
          for (let k = 0; k < n; k++) if (taken[k] === 0) free.push(k);
          if (free.length === 0) {
            timer.value = FLY_MIN_S + Math.random() * (FLY_MAX_S - FLY_MIN_S);
          } else {
            const k = free[Math.floor(Math.random() * free.length)];
            perchTaken.modify((a) => {
              'worklet';
              a[k] = 1;
              return a;
            });
            slot.value = k;
            tx.value = Math.max(0, Math.min(boundsW.value - size, pts[2 * k] - 0.5 * size));
            // Feet are at y 88 in the 100-unit art.
            ty.value = Math.max(0, Math.min(boundsH.value - size, pts[2 * k + 1] - 0.88 * size));
            sx.value = x.value;
            sy.value = y.value;
            const b = (Math.random() - 0.5) * 0.8;
            cpx.value = (sx.value + tx.value) / 2 - (ty.value - sy.value) * b;
            cpy.value = (sy.value + ty.value) / 2 + (tx.value - sx.value) * b;
            len.value = Math.hypot(tx.value - sx.value, ty.value - sy.value);
            u.value = 0;
            mode.value = 1;
          }
        }
      }
      if (mode.value === 1) {
        u.value = Math.min(1, u.value + (APPROACH_SPEED * dt) / Math.max(len.value, 1));
        const t = u.value;
        const w0 = (1 - t) * (1 - t);
        const w1 = 2 * (1 - t) * t;
        const w2 = t * t;
        const nx = w0 * sx.value + w1 * cpx.value + w2 * tx.value;
        const ny = w0 * sy.value + w1 * cpy.value + w2 * ty.value;
        if (t >= 1) {
          x.value = tx.value;
          y.value = ty.value;
          vx.value = 0;
          vy.value = 0;
          timer.value = PERCH_MIN_S + Math.random() * (PERCH_MAX_S - PERCH_MIN_S);
          mode.value = 2;
        } else {
          vx.value = (nx - x.value) / Math.max(dt, 1e-3);
          vy.value = (ny - y.value) / Math.max(dt, 1e-3);
          x.value = nx;
          y.value = ny;
          if (vx.value !== 0) facing.value = vx.value < 0 ? -1 : 1;
        }
        return;
      }
      if (mode.value === 2) {
        timer.value -= dt;
        if (timer.value > 0) return;
        const k = slot.value;
        if (k >= 0 && k < perchTaken.value.length) {
          perchTaken.modify((a) => {
            'worklet';
            a[k] = 0;
            return a;
          });
        }
        slot.value = -1;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * (Math.PI * 0.9);
        const speed = TAKEOFF_SPEED_MIN + Math.random() * (TAKEOFF_SPEED_MAX - TAKEOFF_SPEED_MIN);
        vx.value = Math.cos(a) * speed;
        vy.value = Math.sin(a) * speed;
        const m = randomMotion(Math.random);
        turnRate.value = m.turnRate;
        isWander.value = m.motion === 'wander' ? 1 : 0;
        timer.value = FLY_MIN_S + Math.random() * (FLY_MAX_S - FLY_MIN_S);
        mode.value = 0;
      }
    }
    if (isWander.value === 1) {
      const drifted = (turnRate.value + (Math.random() - 0.5) * WANDER_JITTER * Math.sqrt(dt)) * (1 - WANDER_DECAY * dt);
      turnRate.value = Math.max(-WANDER_MAX_TURN, Math.min(WANDER_MAX_TURN, drifted));
    }
    if (turnRate.value !== 0) {
      // Rotate the heading; speed is unchanged.
      const a = turnRate.value * dt;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const ovx = vx.value;
      vx.value = ovx * cos - vy.value * sin;
      vy.value = ovx * sin + vy.value * cos;
    }
    let nx = x.value + vx.value * dt;
    let ny = y.value + vy.value * dt;
    const maxX = boundsW.value - size;
    const maxY = boundsH.value - size;
    if (nx < 0) {
      nx = 0;
      vx.value = Math.abs(vx.value);
    } else if (nx > maxX) {
      nx = Math.max(0, maxX);
      vx.value = -Math.abs(vx.value);
    }
    if (ny < 0) {
      ny = 0;
      vy.value = Math.abs(vy.value);
    } else if (ny > maxY) {
      ny = Math.max(0, maxY);
      vy.value = -Math.abs(vy.value);
    }
    x.value = nx;
    y.value = ny;
    if (vx.value !== 0) facing.value = vx.value < 0 ? -1 : 1;
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scaleX: facing.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size }, animatedStyle]}
    >
      <Animated.View entering={ZoomIn.springify()}>
        <CreatureArt kind={model.kind} color={model.color} size={size} flap={isBird ? flap : undefined} />
      </Animated.View>
    </Animated.View>
  );
}
