import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';

/** Top of the sand strip drawn by Game, as a fraction of screen height. */
const SAND_TOP = 0.94;
/** How far decorations sink into the sand (pt). */
const ROOT_DEPTH = 6;

type CoralKind = 'branch' | 'fan' | 'brain';

interface GrassItem {
  type: 'grass';
  xFrac: number;
  heightFrac: number;
  color: string;
  swayDeg: number;
  swayMs: number;
}

interface CoralItem {
  type: 'coral';
  xFrac: number;
  heightFrac: number;
  color: string;
  kind: CoralKind;
}

type Item = GrassItem | CoralItem;

const GRASS_COLORS = ['#66BB6A', '#4CAF50', '#81C784', '#43A047'];
const CORAL_LAYOUT: { xFrac: number; kind: CoralKind; color: string }[] = [
  { xFrac: 0.1, kind: 'branch', color: '#FF8A65' },
  { xFrac: 0.33, kind: 'brain', color: '#CE93D8' },
  { xFrac: 0.6, kind: 'fan', color: '#F06292' },
  { xFrac: 0.86, kind: 'branch', color: '#FFB74D' },
];
const GRASS_X = [0.02, 0.2, 0.45, 0.5, 0.72, 0.95];
/** Blades of one grass clump (viewBox 60×100), varied height and lean so they read as separate leaves. */
const GRASS_BLADES = [
  'M14 100 Q4 70 12 45 Q20 22 8 6',
  'M26 100 Q20 70 28 50 Q36 30 30 18',
  'M36 100 Q44 72 36 46 Q28 24 40 10',
  'M48 100 Q56 75 50 55 Q44 38 54 28',
];

function makeItems(): Item[] {
  const grass: GrassItem[] = GRASS_X.map((xFrac) => ({
    type: 'grass',
    xFrac: xFrac + (Math.random() - 0.5) * 0.04,
    heightFrac: 0.28 + Math.random() * 0.14,
    color: GRASS_COLORS[Math.floor(Math.random() * GRASS_COLORS.length)],
    swayDeg: 4 + Math.random() * 4,
    swayMs: 2000 + Math.random() * 1500,
  }));
  const corals: CoralItem[] = CORAL_LAYOUT.map((c) => ({
    type: 'coral',
    ...c,
    heightFrac: 0.17 + Math.random() * 0.08,
  }));
  // Grass behind corals.
  return [...grass, ...corals];
}

function Grass({ item, height }: { item: GrassItem; height: number }) {
  const rotation = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    rotation.value = withRepeat(
      withSequence(
        withTiming(item.swayDeg, { duration: item.swayMs / 2, easing: ease }),
        withTiming(-item.swayDeg, { duration: item.swayMs, easing: ease }),
        withTiming(0, { duration: item.swayMs / 2, easing: ease }),
      ),
      -1,
    );
  }, [rotation, item.swayDeg, item.swayMs]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  const width = height * 0.6;
  return (
    <Animated.View style={[styles.swayOrigin, { width, height }, style]}>
      <Svg width={width} height={height} viewBox="0 0 60 100">
        {GRASS_BLADES.map((d, i) => (
          <Path
            key={i}
            d={d}
            stroke={item.color}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
            opacity={i % 2 ? 0.8 : 1}
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

function CoralArt({ kind, color }: { kind: CoralKind; color: string }) {
  switch (kind) {
    case 'branch':
      return (
        <Path
          d="M50 100 L50 60 M50 78 L30 52 L24 30 M30 52 L42 34 M50 66 L70 42 L66 20 M70 42 L84 28 M50 60 L53 32"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      );
    case 'fan':
      return (
        <>
          <Path d="M50 100 Q8 62 18 26 Q50 2 82 26 Q92 62 50 100 Z" fill={color} opacity={0.85} />
          <Path
            d="M50 100 L50 14 M50 100 L28 30 M50 100 L72 30 M50 100 L20 52 M50 100 L80 52"
            stroke="#fff"
            strokeWidth={2}
            opacity={0.5}
            fill="none"
          />
        </>
      );
    case 'brain':
      return (
        <>
          <Ellipse cx={50} cy={78} rx={42} ry={24} fill={color} />
          <Path
            d="M18 78 q8 -12 16 0 t16 0 t16 0 t16 0 M26 66 q8 -8 16 0 t16 0 t16 0 M26 90 q8 -6 16 0 t16 0 t16 0"
            stroke="#fff"
            strokeWidth={2.5}
            opacity={0.45}
            fill="none"
          />
        </>
      );
  }
}

/** Swaying sea grass and corals along the sand; purely decorative, ignores touches. */
export function Seabed({ width, height }: { width: number; height: number }) {
  const [items] = useState(makeItems);
  const unit = Math.min(width, height);
  const bottom = height * (1 - SAND_TOP) - ROOT_DEPTH;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {items.map((item, i) => {
        const h = unit * item.heightFrac;
        const w = item.type === 'grass' ? h * 0.6 : h;
        return (
          <View key={i} style={[styles.anchor, { left: width * item.xFrac - w / 2, bottom, width: w, height: h }]}>
            {item.type === 'grass' ? (
              <Grass item={item} height={h} />
            ) : (
              <Svg width={w} height={h} viewBox="0 0 100 100">
                <CoralArt kind={item.kind} color={item.color} />
              </Svg>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute' },
  swayOrigin: { transformOrigin: 'bottom' },
});
