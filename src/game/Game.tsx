import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type GestureResponderEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChirpNote } from './ChirpNote';
import { Creature, type CreatureEntry } from './Creature';
import { FlyAway } from './FlyAway';
import type { MapDef } from './maps';
import { PopBurst } from './PopBurst';
import {
  createCreature,
  type CreatureModel,
  HIT_RADIUS_FACTOR,
  MAX_TOTAL_CREATURES,
  SPAWN_INTERVAL_MS,
  splitCreature,
} from './spawn';

type Effect =
  | { id: number; type: 'pop'; x: number; y: number; size: number }
  | { id: number; type: 'flyaway'; x: number; y: number; model: CreatureModel }
  | { id: number; type: 'note'; x: number; y: number };

const EFFECT_LIFETIME_MS = { pop: 500, flyaway: 1200, note: 1200 } as const;

export function Game({ map, onExit }: { map: MapDef; onExit: () => void }) {
  const dims = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const boundsW = useSharedValue(dims.width);
  const boundsH = useSharedValue(dims.height);
  const initialPerches = map.perches ? map.perches(dims.width, dims.height) : [];
  const perches = useSharedValue<number[]>(initialPerches);
  const perchTaken = useSharedValue<number[]>(new Array(initialPerches.length / 2).fill(0));
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const [creatures, setCreatures] = useState<CreatureModel[]>(() =>
    Array.from({ length: map.initialCreatures }, () => createCreature(dims, map.kinds)),
  );
  const [count, setCount] = useState(0);
  const [effects, setEffects] = useState<Effect[]>([]);
  const registry = useRef(new Map<string, CreatureEntry>());
  const creaturesRef = useRef(creatures);
  creaturesRef.current = creatures;
  const effectId = useRef(0);

  const player = useAudioPlayer(map.hitSound);

  const addEffects = useCallback((added: Effect[]) => {
    setEffects((prev) => [...prev, ...added]);
    for (const effect of added) {
      setTimeout(() => setEffects((prev) => prev.filter((e) => e.id !== effect.id)), EFFECT_LIFETIME_MS[effect.type]);
    }
  }, []);

  useEffect(() => {
    boundsW.value = dims.width;
    boundsH.value = dims.height;
    perches.value = map.perches ? map.perches(dims.width, dims.height) : [];
    perchTaken.value = new Array(perches.value.length / 2).fill(0);
  }, [dims.width, dims.height, boundsW, boundsH, perches, perchTaken, map]);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCreatures((prev) =>
        prev.length < map.maxPopulation ? [...prev, createCreature(dimsRef.current, map.kinds)] : prev,
      );
    }, SPAWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [map.kinds]);

  useEffect(() => {
    if (!map.ambientChirp) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        const live = creaturesRef.current.filter((c) => registry.current.has(c.id));
        if (live.length > 0) {
          const entry = registry.current.get(live[Math.floor(Math.random() * live.length)].id)!;
          addEffects([{ id: effectId.current++, type: 'note', x: entry.x.value + entry.size * 0.75, y: entry.y.value }]);
          player.seekTo(0);
          player.play();
        }
        schedule();
      }, 3000 + Math.random() * 4000);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [map.ambientChirp, addEffects, player]);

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
    const newEffects: Effect[] = [];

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
        if (map.onHit === 'split') {
          children.push(...splitCreature(model, { x: cx, y: cy }));
          newEffects.push({ id: effectId.current++, type: 'pop', x: cx, y: cy, size: entry.size });
        } else {
          newEffects.push({ id: effectId.current++, type: 'flyaway', x: cx, y: cy, model });
        }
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
    addEffects(newEffects);

    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    player.seekTo(0);
    player.play();
  };

  return (
    <View style={styles.root}>
      <map.Scene width={dims.width} height={dims.height} boundsW={boundsW} boundsH={boundsH} />

      <View style={StyleSheet.absoluteFill} onTouchStart={onTouchStart}>
        {creatures.map((c) => (
          <Creature key={c.id} model={c} boundsW={boundsW} boundsH={boundsH} perches={perches} perchTaken={perchTaken} register={register} />
        ))}
        {effects.map((e) =>
          e.type === 'pop' ? (
            <PopBurst key={e.id} x={e.x} y={e.y} size={e.size} />
          ) : e.type === 'flyaway' ? (
            <FlyAway key={e.id} x={e.x} y={e.y} model={e.model} />
          ) : (
            <ChirpNote key={e.id} x={e.x} y={e.y} />
          ),
        )}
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
        <Pressable
          style={[styles.reset, { top: insets.top + 12, left: insets.left + 12 }]}
          delayLongPress={1500}
          onLongPress={() => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onExit();
          }}
        >
          <Text style={styles.resetText}>⌂</Text>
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
