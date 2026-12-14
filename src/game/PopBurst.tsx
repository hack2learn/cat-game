import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const BUBBLES = 6;

interface Props {
  /** Center x/y in points. */
  x: number;
  y: number;
  size: number;
}

function Bubble({ index, progress, size }: { index: number; progress: SharedValue<number>; size: number }) {
  const angle = (2 * Math.PI * index) / BUBBLES;
  const dx = Math.cos(angle) * size * 0.6;
  const dy = Math.sin(angle) * size * 0.6;
  const d = size * 0.15;
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ translateX: dx * progress.value }, { translateY: dy * progress.value }],
  }));
  return (
    <Animated.View
      style={[styles.bubble, { width: d, height: d, borderRadius: d / 2, left: -d / 2, top: -d / 2 }, style]}
    />
  );
}

export function PopBurst({ x, y, size }: Props) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: 450 });
  }, [progress]);

  return (
    <View pointerEvents="none" style={[styles.origin, { left: x, top: y }]}>
      {Array.from({ length: BUBBLES }, (_, i) => (
        <Bubble key={i} index={i} progress={progress} size={size} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute', width: 0, height: 0 },
  bubble: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.9)' },
});
