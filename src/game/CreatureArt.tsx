import { View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon } from 'react-native-svg';

import type { CreatureKind } from './spawn';

interface Props {
  kind: CreatureKind;
  color: string;
  size: number;
  /** Wing phase in radians; birds only. Given: the wing is drawn as a separate flapping layer. */
  flap?: SharedValue<number>;
}

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={6} fill="#fff" />
      <Circle cx={x + 1} cy={y} r={3} fill="#222" />
    </G>
  );
}

function FishBody({ color }: { color: string }) {
  return (
    <G>
      <Polygon points="8,30 30,50 8,70" fill={color} />
      <Ellipse cx={55} cy={50} rx={38} ry={24} fill={color} />
      <Path d="M45 30 Q55 12 65 30 Z" fill={color} opacity={0.8} />
    </G>
  );
}

const PUFFER_SPIKES = Array.from({ length: 12 }, (_, i) => {
  const a = (2 * Math.PI * i) / 12;
  return {
    x1: 50 + Math.cos(a) * 30,
    y1: 50 + Math.sin(a) * 30,
    x2: 50 + Math.cos(a) * 42,
    y2: 50 + Math.sin(a) * 42,
  };
});

// Crab legs: 3 per side, from the body edge outward and down.
const CRAB_LEGS = [0, 1, 2].flatMap((i) => {
  const y = 58 + i * 7;
  return [
    { x1: 24 + i * 2, y1: y, x2: 8 + i * 2, y2: y + 14 },
    { x1: 76 - i * 2, y1: y, x2: 92 - i * 2, y2: y + 14 },
  ];
});

function renderKind(kind: CreatureKind, color: string, wing = true) {
  switch (kind) {
    case 'fish':
      return (
        <>
          <FishBody color={color} />
          <Eye x={78} y={44} />
        </>
      );
    case 'clownfish':
      return (
        <>
          <FishBody color={color} />
          <Ellipse cx={48} cy={50} rx={4} ry={22} fill="#fff" />
          <Ellipse cx={68} cy={50} rx={4} ry={18} fill="#fff" />
          <Eye x={78} y={44} />
        </>
      );
    case 'puffer':
      return (
        <>
          {PUFFER_SPIKES.map((s, i) => (
            <Line key={i} {...s} stroke={color} strokeWidth={4} />
          ))}
          <Circle cx={50} cy={50} r={32} fill={color} />
          <Eye x={64} y={42} />
          <Circle cx={84} cy={54} r={3} fill="#222" />
        </>
      );
    case 'jellyfish':
      return (
        <>
          {[28, 42, 58, 72].map((x) => (
            <Path key={x} d={`M${x} 50 q-6 10 0 20 t0 20`} stroke={color} strokeWidth={4} fill="none" />
          ))}
          <Path d="M18 50 A32 32 0 0 1 82 50 Z" fill={color} />
          <Eye x={40} y={38} />
          <Eye x={60} y={38} />
        </>
      );
    case 'crab':
      return (
        <>
          <Line x1={28} y1={50} x2={18} y2={40} stroke={color} strokeWidth={5} />
          <Line x1={72} y1={50} x2={82} y2={40} stroke={color} strokeWidth={5} />
          <Circle cx={16} cy={36} r={10} fill={color} />
          <Circle cx={84} cy={36} r={10} fill={color} />
          {CRAB_LEGS.map((l, i) => (
            <Line key={i} {...l} stroke={color} strokeWidth={4} />
          ))}
          <Ellipse cx={50} cy={58} rx={30} ry={20} fill={color} />
          <Line x1={42} y1={40} x2={40} y2={28} stroke={color} strokeWidth={3} />
          <Line x1={58} y1={40} x2={60} y2={28} stroke={color} strokeWidth={3} />
          <Eye x={40} y={26} />
          <Eye x={60} y={26} />
        </>
      );
    case 'octopus':
      return (
        <>
          {[26, 38, 50, 62, 74].map((x) => (
            <Path
              key={x}
              d={`M${x} 58 q-6 12 0 22 t0 12`}
              stroke={color}
              strokeWidth={7}
              strokeLinecap="round"
              fill="none"
            />
          ))}
          <Ellipse cx={50} cy={38} rx={28} ry={26} fill={color} />
          <Eye x={40} y={38} />
          <Eye x={60} y={38} />
        </>
      );
    case 'bluebird':
    case 'robin':
    case 'canary':
    case 'parrot':
      return (
        <>
          <Polygon points="26,52 4,40 8,64" fill={color} />
          <Ellipse cx={50} cy={56} rx={28} ry={22} fill={color} />
          <Ellipse
            cx={56}
            cy={64}
            rx={16}
            ry={10}
            fill={kind === 'robin' ? '#FF7043' : '#FFF3E0'}
            opacity={kind === 'robin' ? 1 : 0.75}
          />
          {wing && <Wing color={color} />}
          <Circle cx={74} cy={40} r={16} fill={color} />
          <Polygon points="88,35 100,41 88,47" fill="#FFA000" />
          <Eye x={79} y={36} />
          <Line x1={46} y1={76} x2={44} y2={88} stroke="#FFA000" strokeWidth={3} />
          <Line x1={56} y1={76} x2={58} y2={88} stroke="#FFA000" strokeWidth={3} />
        </>
      );
  }
}

function Wing({ color }: { color: string }) {
  return <Path d="M34 50 Q48 28 64 52 Z" fill={color} stroke="#000" strokeOpacity={0.2} strokeWidth={2} />;
}

function FlappingBird({ kind, color, size, flap }: Props & { flap: SharedValue<number> }) {
  const wingStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 0.3 + 0.7 * Math.cos(flap.value) }],
  }));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {renderKind(kind, color, false)}
      </Svg>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size, transformOrigin: '50% 51%' }, wingStyle]}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Wing color={color} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Creature drawn facing right in a 100×100 viewBox. Birds given `flap` beat their wing. */
export function CreatureArt({ kind, color, size, flap }: Props) {
  if (flap) return <FlappingBird kind={kind} color={color} size={size} flap={flap} />;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {renderKind(kind, color)}
    </Svg>
  );
}
