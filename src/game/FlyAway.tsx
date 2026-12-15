import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { CreatureArt } from './CreatureArt';
import type { CreatureModel } from './spawn';
import { FLAP_HZ_FLYAWAY } from './treeLayout';

interface Props {
  /** Center x/y in points. */
  x: number;
  y: number;
  model: CreatureModel;
}

/** A hit bird flapping off the top of the screen on a random path. */
export function FlyAway({ x, y, model }: Props) {
  const [{ dir, dist, duration, tilt, wobble }] = useState(() => ({
    dir: Math.random() < 0.5 ? -1 : 1,
    dist: 150 + 350 * Math.random(),
    duration: 700 + 400 * Math.random(),
    tilt: 10 + 25 * Math.random(),
    wobble: (Math.random() - 0.5) * 120,
  }));
  const progress = useSharedValue(0);
  const flap = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration, easing: Easing.in(Easing.quad) });
    flap.value = withTiming((2 * Math.PI * FLAP_HZ_FLYAWAY * duration) / 1000, { duration, easing: Easing.linear });
  }, [progress, flap, duration]);

  const rise = y + model.size;
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value * 0.3,
    transform: [
      { translateX: dir * progress.value * dist + wobble * Math.sin(progress.value * Math.PI) },
      { translateY: -progress.value * rise },
      { scaleX: dir },
      { rotate: `${-dir * tilt * progress.value}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.root, { left: x - model.size / 2, top: y - model.size / 2, width: model.size, height: model.size }, style]}
    >
      <CreatureArt kind={model.kind} color={model.color} size={model.size} flap={flap} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ root: { position: 'absolute' } });
