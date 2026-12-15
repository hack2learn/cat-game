import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

/** A ♪ floating up and fading out at x/y (points). */
export function ChirpNote({ x, y }: { x: number; y: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: 1200 });
  }, [progress]);

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ translateY: -40 * progress.value }],
  }));

  return (
    <Animated.Text pointerEvents="none" style={[styles.note, { left: x, top: y }, style]}>
      ♪
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  note: {
    position: 'absolute',
    fontSize: 32,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
});
