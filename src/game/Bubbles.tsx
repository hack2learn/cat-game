import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const BUBBLE_COUNT = 16;

interface Props {
  boundsW: SharedValue<number>;
  boundsH: SharedValue<number>;
}

interface BubbleProps extends Props {
  /** Horizontal position as a fraction of screen width. */
  xFrac: number;
  size: number;
  durationMs: number;
  delayMs: number;
  wobble: number;
}

function Bubble({ boundsW, boundsH, xFrac, size, durationMs, delayMs, wobble }: BubbleProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delayMs,
      withRepeat(withTiming(1, { duration: durationMs, easing: Easing.linear }), -1, false),
    );
  }, [progress, delayMs, durationMs]);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    // Rise from the top of the sand strip (bottom 6%) to just above the screen.
    const startY = boundsH.value * 0.94 - size;
    return {
      opacity: p === 0 ? 0 : 0.7 * (1 - p * 0.6),
      transform: [
        { translateX: boundsW.value * xFrac + Math.sin(p * Math.PI * 4) * wobble },
        { translateY: startY - p * (startY + size) },
      ],
    };
  });

  return <Animated.View style={[styles.bubble, { width: size, height: size, borderRadius: size / 2 }, style]} />;
}

/** Decorative bubbles rising from the sea floor; ignores touches. */
export function Bubbles({ boundsW, boundsH }: Props) {
  const [bubbles] = useState(() =>
    Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
      key: i,
      xFrac: Math.random(),
      size: 8 + Math.random() * 22,
      durationMs: 6000 + Math.random() * 6000,
      delayMs: Math.random() * 8000,
      wobble: 4 + Math.random() * 10,
    })),
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bubbles.map(({ key, ...b }) => (
        <Bubble key={key} boundsW={boundsW} boundsH={boundsH} {...b} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
});
