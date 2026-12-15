import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Bubbles } from './Bubbles';
import type { SceneProps } from './maps';
import { Seabed } from './Seabed';

export function OceanScene({ width, height, boundsW, boundsH }: SceneProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#4FC3F7" />
            <Stop offset="1" stopColor="#01579B" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#sea)" />
        <Rect x={0} y={height * 0.94} width={width} height={height * 0.06} fill="#F4D58D" />
      </Svg>

      <Seabed width={width} height={height} />
      <Bubbles boundsW={boundsW} boundsH={boundsH} />
    </View>
  );
}
