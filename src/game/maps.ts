import type { ComponentType } from 'react';
import type { SharedValue } from 'react-native-reanimated';

import { OceanScene } from './OceanScene';
import { BIRD_KINDS, type CreatureKind, OCEAN_KINDS } from './spawn';
import { TreeScene } from './TreeScene';

export type MapId = 'ocean' | 'tree';

export interface SceneProps {
  width: number;
  height: number;
  boundsW: SharedValue<number>;
  boundsH: SharedValue<number>;
}

export interface MapDef {
  id: MapId;
  title: string;
  kinds: readonly CreatureKind[];
  /** split: big creatures split into smaller copies; flyaway: the creature leaves the screen. */
  onHit: 'split' | 'flyaway';
  /** Asset module id from require(). */
  hitSound: number;
  /** Random creatures chirp on their own every few seconds. */
  ambientChirp: boolean;
  Scene: ComponentType<SceneProps>;
  previewKind: CreatureKind;
  previewColor: string;
  previewBg: string;
}

export const MAPS: Record<MapId, MapDef> = {
  ocean: {
    id: 'ocean',
    title: 'Ocean',
    kinds: OCEAN_KINDS,
    onHit: 'split',
    hitSound: require('../../assets/pop.wav'),
    ambientChirp: false,
    Scene: OceanScene,
    previewKind: 'clownfish',
    previewColor: '#FF7043',
    previewBg: '#0288D1',
  },
  tree: {
    id: 'tree',
    title: 'Tree',
    kinds: BIRD_KINDS,
    onHit: 'flyaway',
    hitSound: require('../../assets/chirp.wav'),
    ambientChirp: true,
    Scene: TreeScene,
    previewKind: 'bluebird',
    previewColor: '#42A5F5',
    previewBg: '#7CB342',
  },
};

export const MAP_ORDER: MapId[] = ['ocean', 'tree'];
