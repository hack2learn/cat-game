import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { SceneProps } from './maps';
import { BRANCH_WIDTH, TREE_BRANCHES } from './treeLayout';

const LEAF_COLORS = ['#388E3C', '#43A047', '#2E7D32'];

/** Canopy circles as fractions: x of width, y of height, r of min(width, height). */
const CANOPY = [
  { x: 0.5, y: 0.12, r: 0.26 },
  { x: 0.25, y: 0.16, r: 0.2 },
  { x: 0.75, y: 0.15, r: 0.2 },
  { x: 0.08, y: 0.1, r: 0.16 },
  { x: 0.92, y: 0.1, r: 0.16 },
];

export function TreeScene({ width: w, height: h }: SceneProps) {
  const m = Math.min(w, h);
  const cx = 0.5 * w;
  const top = 0.2 * h;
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
        <Path
          d={`M${cx - 0.12 * m} ${h} L${cx - 0.06 * m} ${top} L${cx + 0.06 * m} ${top} L${cx + 0.12 * m} ${h} Z`}
          fill="#795548"
        />
        {CANOPY.map((c, i) => (
          <Circle key={i} cx={c.x * w} cy={c.y * h} r={c.r * m} fill={LEAF_COLORS[i % LEAF_COLORS.length]} />
        ))}
        {TREE_BRANCHES.map((b, i) => (
          <Line
            key={`b${i}`}
            x1={b.x1 * w}
            y1={b.y1 * h}
            x2={b.x2 * w}
            y2={b.y2 * h}
            stroke="#6D4C41"
            strokeWidth={BRANCH_WIDTH * m}
            strokeLinecap="round"
          />
        ))}
        {TREE_BRANCHES.map((b, i) => (
          <Circle key={`t${i}`} cx={b.x2 * w} cy={b.y2 * h} r={0.07 * m} fill="#43A047" />
        ))}
      </Svg>
    </View>
  );
}
