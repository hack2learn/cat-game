import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MapSelect } from './src/MapSelect';
import { Game } from './src/game/Game';
import { type MapId, MAPS } from './src/game/maps';

export default function App() {
  const [mapId, setMapId] = useState<MapId | null>(null);
  return (
    <SafeAreaProvider>
      <StatusBar hidden />
      {mapId ? <Game key={mapId} map={MAPS[mapId]} onExit={() => setMapId(null)} /> : <MapSelect onSelect={setMapId} />}
    </SafeAreaProvider>
  );
}
