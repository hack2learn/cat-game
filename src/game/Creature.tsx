import { useEffect } from 'react';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  ZoomIn,
} from 'react-native-reanimated';

import { CreatureArt } from './CreatureArt';
import { type CreatureModel, WANDER_DECAY, WANDER_JITTER, WANDER_MAX_TURN } from './spawn';
import {
  APPROACH_SPEED,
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
  /** Pixel perch segments [x1,y1,x2,y2,...]; empty = never land. */
  perches: SharedValue<number[]>;
  register: (id: string, entry: CreatureEntry) => () => void;
}

export function Creature({ model, boundsW, boundsH, perches, register }: Props) {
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
  const wander = model.motion === 'wander';

  // Model is immutable per id; register once for hit-testing.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => register(model.id, { x, y, size }), []);

  useFrameCallback((info) => {
    'worklet';
    const dt = (info.timeSincePreviousFrame ?? 16) / 1000;
    const segs = perches.value;
    if (segs.length >= 4) {
      if (mode.value === 0) {
        timer.value -= dt;
        if (timer.value <= 0) {
          const k = Math.floor(Math.random() * (segs.length / 4)) * 4;
          const t = Math.random();
          const px = segs[k] + t * (segs[k + 2] - segs[k]);
          const py = segs[k + 1] + t * (segs[k + 3] - segs[k + 1]);
          tx.value = Math.max(0, Math.min(boundsW.value - size, px - 0.5 * size));
          // Feet are at y 88 in the 100-unit art.
          ty.value = Math.max(0, Math.min(boundsH.value - size, py - 0.88 * size));
          mode.value = 1;
        }
      }
      if (mode.value === 1) {
        const dx = tx.value - x.value;
        const dy = ty.value - y.value;
        const d = Math.hypot(dx, dy);
        if (d < APPROACH_SPEED * dt || d < 2) {
          x.value = tx.value;
          y.value = ty.value;
          vx.value = 0;
          vy.value = 0;
          timer.value = PERCH_MIN_S + Math.random() * (PERCH_MAX_S - PERCH_MIN_S);
          mode.value = 2;
        } else {
          vx.value = (dx / d) * APPROACH_SPEED;
          vy.value = (dy / d) * APPROACH_SPEED;
          x.value += vx.value * dt;
          y.value += vy.value * dt;
          facing.value = vx.value < 0 ? -1 : 1;
        }
        return;
      }
      if (mode.value === 2) {
        timer.value -= dt;
        if (timer.value > 0) return;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * (Math.PI / 1.5);
        const speed = TAKEOFF_SPEED_MIN + Math.random() * (TAKEOFF_SPEED_MAX - TAKEOFF_SPEED_MIN);
        vx.value = Math.cos(a) * speed;
        vy.value = Math.sin(a) * speed;
        turnRate.value = model.turnRate;
        timer.value = FLY_MIN_S + Math.random() * (FLY_MAX_S - FLY_MIN_S);
        mode.value = 0;
      }
    }
    if (wander) {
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
        <CreatureArt kind={model.kind} color={model.color} size={size} />
      </Animated.View>
    </Animated.View>
  );
}
