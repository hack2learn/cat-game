import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { SceneProps } from './maps';

const LEAF_COLORS = ['#388E3C', '#43A047', '#2E7D32'];

/** Canopy circles as fractions: x of width, y of height, r of min(width, height). */
const CANOPY = [
  { x: 0.5, y: 0.25, r: 0.22 },
  { x: 0.32, y: 0.3, r: 0.17 },
  { x: 0.68, y: 0.29, r: 0.18 },
  { x: 0.4, y: 0.15, r: 0.16 },
  { x: 0.6, y: 0.14, r: 0.16 },
  { x: 0.22, y: 0.38, r: 0.11 },
  { x: 0.76, y: 0.34, r: 0.12 },
];

export function TreeScene({ width: w, height: h }: SceneProps) {
  const m = Math.min(w, h);
  const cx = 0.5 * w;
  const ground = 0.92 * h;
  const top = 0.35 * h;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg style={StyleSheet.absoluteFill} width={w} height={h}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#81D4FA" />
            <Stop offset="1" stopColor="#E1F5FE" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill="url(#sky)" />
        <Rect x={0} y={ground} width={w} height={h - ground} fill="#7CB342" />
        <Path
          d={`M${cx - 0.07 * m} ${ground} L${cx - 0.04 * m} ${top} L${cx + 0.04 * m} ${top} L${cx + 0.07 * m} ${ground} Z`}
          fill="#795548"
        />
        <Line x1={cx} y1={0.55 * h} x2={cx - 0.28 * w} y2={0.4 * h} stroke="#6D4C41" strokeWidth={0.035 * m} strokeLinecap="round" />
        <Line x1={cx} y1={0.5 * h} x2={cx + 0.26 * w} y2={0.36 * h} stroke="#6D4C41" strokeWidth={0.035 * m} strokeLinecap="round" />
        {CANOPY.map((c, i) => (
          <Circle key={i} cx={c.x * w} cy={c.y * h} r={c.r * m} fill={LEAF_COLORS[i % LEAF_COLORS.length]} />
        ))}
      </Svg>
    </View>
  );
}
