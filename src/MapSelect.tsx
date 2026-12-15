import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CreatureArt } from './game/CreatureArt';
import { MAP_ORDER, type MapId, MAPS } from './game/maps';

export function MapSelect({ onSelect }: { onSelect: (id: MapId) => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <Text style={styles.title}>Cat Game</Text>
      <View style={[styles.cards, { flexDirection: width > height ? 'row' : 'column' }]}>
        {MAP_ORDER.map((id) => {
          const map = MAPS[id];
          return (
            <Pressable
              key={id}
              onPress={() => onSelect(id)}
              style={({ pressed }) => [styles.card, { backgroundColor: map.previewBg, opacity: pressed ? 0.7 : 1 }]}
            >
              <CreatureArt kind={map.previewKind} color={map.previewColor} size={130} />
              <Text style={styles.cardTitle}>{map.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#263238', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 40, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 24 },
  cards: { gap: 24, alignItems: 'center', justifyContent: 'center' },
  card: { width: 220, height: 220, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 28, fontWeight: '800', color: '#fff' },
});
