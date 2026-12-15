import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { CreatureArt } from './CreatureArt';
import type { CreatureModel } from './spawn';

interface Props {
  /** Center x/y in points. */
  x: number;
  y: number;
  model: CreatureModel;
}

/** A hit bird tilting up and flying off the top of the screen. */
export function FlyAway({ x, y, model }: Props) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: 900, easing: Easing.in(Easing.quad) });
  }, [progress]);

  const dir = model.vx < 0 ? -1 : 1;
  const rise = y + model.size;
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value * 0.3,
    transform: [
      { translateX: dir * progress.value * 400 },
      { translateY: -progress.value * rise },
      { scaleX: dir },
      { rotate: `${-dir * 20 * progress.value}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.root, { left: x - model.size / 2, top: y - model.size / 2, width: model.size, height: model.size }, style]}
    >
      <CreatureArt kind={model.kind} color={model.color} size={model.size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ root: { position: 'absolute' } });
