import { useEffect } from 'react';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  ZoomIn,
} from 'react-native-reanimated';

import { CreatureArt } from './CreatureArt';
import type { CreatureModel } from './spawn';

export interface CreatureEntry {
  x: SharedValue<number>;
  y: SharedValue<number>;
  size: number;
}

interface Props {
  model: CreatureModel;
  boundsW: SharedValue<number>;
  boundsH: SharedValue<number>;
  register: (id: string, entry: CreatureEntry) => () => void;
}

export function Creature({ model, boundsW, boundsH, register }: Props) {
  const { size } = model;
  const x = useSharedValue(model.x);
  const y = useSharedValue(model.y);
  const vx = useSharedValue(model.vx);
  const vy = useSharedValue(model.vy);

  // Model is immutable per id; register once for hit-testing.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => register(model.id, { x, y, size }), []);

  useFrameCallback((info) => {
    'worklet';
    const dt = (info.timeSincePreviousFrame ?? 16) / 1000;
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
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scaleX: vx.value < 0 ? -1 : 1 }],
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
