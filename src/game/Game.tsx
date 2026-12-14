import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type GestureResponderEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Bubbles } from './Bubbles';
import { Creature, type CreatureEntry } from './Creature';
import { PopBurst } from './PopBurst';
import { Seabed } from './Seabed';
import {
  AUTO_SPAWN_MAX_POPULATION,
  createCreature,
  type CreatureModel,
  HIT_RADIUS_FACTOR,
  INITIAL_CREATURES,
  MAX_TOTAL_CREATURES,
  SPAWN_INTERVAL_MS,
  splitCreature,
} from './spawn';

interface Burst {
  id: number;
  x: number;
  y: number;
  size: number;
}

const BURST_LIFETIME_MS = 500;

export function Game() {
  const dims = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const boundsW = useSharedValue(dims.width);
  const boundsH = useSharedValue(dims.height);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const [creatures, setCreatures] = useState<CreatureModel[]>(() =>
    Array.from({ length: INITIAL_CREATURES }, () => createCreature(dims)),
  );
  const [count, setCount] = useState(0);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const registry = useRef(new Map<string, CreatureEntry>());
  const creaturesRef = useRef(creatures);
  creaturesRef.current = creatures;
  const burstId = useRef(0);

  const player = useAudioPlayer(require('../../assets/pop.wav'));

  useEffect(() => {
    boundsW.value = dims.width;
    boundsH.value = dims.height;
  }, [dims.width, dims.height, boundsW, boundsH]);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCreatures((prev) =>
        prev.length < AUTO_SPAWN_MAX_POPULATION ? [...prev, createCreature(dimsRef.current)] : prev,
      );
    }, SPAWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const register = useCallback((id: string, entry: CreatureEntry) => {
    registry.current.set(id, entry);
    return () => {
      registry.current.delete(id);
    };
  }, []);

  const onTouchStart = (e: GestureResponderEvent) => {
    const list = creaturesRef.current;
    const hitIds = new Set<string>();
    const children: CreatureModel[] = [];
    const newBursts: Burst[] = [];

    for (const touch of e.nativeEvent.changedTouches) {
      for (let i = list.length - 1; i >= 0; i--) {
        const model = list[i];
        if (hitIds.has(model.id)) continue;
        const entry = registry.current.get(model.id);
        if (!entry) continue;
        const cx = entry.x.value + entry.size / 2;
        const cy = entry.y.value + entry.size / 2;
        if (Math.hypot(touch.pageX - cx, touch.pageY - cy) > entry.size * HIT_RADIUS_FACTOR) continue;
        hitIds.add(model.id);
        children.push(...splitCreature(model, { x: cx, y: cy }));
        newBursts.push({ id: burstId.current++, x: cx, y: cy, size: entry.size });
        break;
      }
    }

    const hits = hitIds.size;
    if (hits === 0) return;

    // Hide hit creatures from further touches until the next render applies the state update.
    creaturesRef.current = list.filter((c) => !hitIds.has(c.id));
    setCreatures((prev) => {
      const kept = prev.filter((c) => !hitIds.has(c.id));
      const room = MAX_TOTAL_CREATURES - kept.length;
      return [...kept, ...children.slice(0, Math.max(0, room))];
    });
    setCount((c) => c + hits);
    setBursts((prev) => [...prev, ...newBursts]);
    const ids = new Set(newBursts.map((b) => b.id));
    setTimeout(() => setBursts((prev) => prev.filter((b) => !ids.has(b.id))), BURST_LIFETIME_MS);

    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    player.seekTo(0);
    player.play();
  };

  return (
    <View style={styles.root}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none" width={dims.width} height={dims.height}>
        <Defs>
          <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#4FC3F7" />
            <Stop offset="1" stopColor="#01579B" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={dims.width} height={dims.height} fill="url(#sea)" />
        <Rect x={0} y={dims.height * 0.94} width={dims.width} height={dims.height * 0.06} fill="#F4D58D" />
      </Svg>

      <Seabed width={dims.width} height={dims.height} />
      <Bubbles boundsW={boundsW} boundsH={boundsH} />

      <View style={StyleSheet.absoluteFill} onTouchStart={onTouchStart}>
        {creatures.map((c) => (
          <Creature key={c.id} model={c} boundsW={boundsW} boundsH={boundsH} register={register} />
        ))}
        {bursts.map((b) => (
          <PopBurst key={b.id} x={b.x} y={b.y} size={b.size} />
        ))}
      </View>

      <View
        pointerEvents="box-none"
        style={[
          StyleSheet.absoluteFill,
          styles.overlay,
          { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
        ]}
      >
        <Text pointerEvents="none" style={styles.counter}>
          Caught: {count}
        </Text>
        <Pressable
          style={[styles.reset, { top: insets.top + 12, right: insets.right + 12 }]}
          delayLongPress={1500}
          onLongPress={() => {
            setCount(0);
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }}
        >
          <Text style={styles.resetText}>↺</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#01579B' },
  overlay: { justifyContent: 'flex-end' },
  counter: {
    alignSelf: 'center',
    marginBottom: 8,
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  reset: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: { fontSize: 24, color: '#fff', fontWeight: '700' },
});
