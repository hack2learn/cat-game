# Cat Fish

A tap game for cats. Cartoon sea creatures swim around an ocean screen; tapping one splits it into smaller copies until the smallest pops. New creatures keep appearing, and a big counter shows how many were caught.

Built with Expo (SDK 58) and TypeScript. Runs on iPhone and iPad through Expo Go — no Xcode, native build, or Apple developer account needed.

## Run it on iPhone / iPad

### 1. Set up the Mac

You need Node.js 22.13 or newer.

```sh
git clone git@github.com:hack2learn/cat-game.git
cd cat-game
npm install
```

### 2. Install Expo Go on the device

Install **Expo Go** from the App Store on each iPhone or iPad. If it is already installed, update it: the app must support Expo SDK 58.

### 3. Start the dev server

```sh
npx expo start
```

A QR code appears in the terminal.

### 4. Open the game

Open the **Camera** app on the iPhone or iPad, point it at the QR code, and tap the banner that appears. The game opens in Expo Go.

The device and the Mac must be on the same Wi-Fi network. If the device can't connect (different networks, guest Wi-Fi, or a firewall), restart with a tunnel:

```sh
npx expo start --tunnel
```

Keep the terminal running while you play. Edits to the code reload on the device automatically.

## Playing

- The start screen shows two maps: **Ocean** and **Tree**. Tap one to play it. Each map's counter starts at 0.
- Ocean — tap a creature: big ones split into 3, medium ones into 2, small ones pop. Every hit adds 1 to the counter.
- Tree — birds fly around a big tree and land on its branches for a few seconds; a random bird chirps every few seconds (a ♪ appears above it). Tapping a bird makes it chirp and fly off the screen; every hit adds 1 to the counter.
- Multiple paws (fingers) at once all count.
- A new creature appears every few seconds, up to 8 on screen.
- Reset the counter: **press and hold** the ↺ button in the top-right corner for 1.5 seconds. Short taps do nothing, so the cat can't reset it.
- Back to the map picker: **press and hold** the ⌂ button in the top-left corner for 1.5 seconds.
- Sounds play even with the silent switch on. Turn the volume down if the cat doesn't like it.

Tip for cats: turn on **Guided Access** (Settings → Accessibility → Guided Access, then triple-click the side/home button in the game) so paws can't leave the app or open Control Center.

## Troubleshooting

- **"Project is incompatible with this version of Expo Go"**: update Expo Go from the App Store.
- **QR code scan does nothing / times out**: use `npx expo start --tunnel`, or check that the Mac and device are on the same network.
- **No sound**: check the device volume; Expo Go must not be muted in Control Center.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/game/spawn.ts` | Game rules and tunable numbers (spawn rate, split counts, sizes, hit radius) |
| `src/MapSelect.tsx` | Start screen: map picker |
| `src/game/maps.ts` | Map definitions (creatures, hit behavior, sound, scene) |
| `src/game/Game.tsx` | Game screen: touches, counter, reset and home buttons, sound, haptics, ambient chirps |
| `src/game/OceanScene.tsx` | Ocean background (water, seabed, bubbles) |
| `src/game/TreeScene.tsx` | Tree background (sky, big tree) |
| `src/game/treeLayout.ts` | Tree branch layout and bird landing timings |
| `src/game/Creature.tsx` | One swimming creature (movement and wall bounces) |
| `src/game/CreatureArt.tsx` | SVG drawings of the creatures |
| `src/game/PopBurst.tsx` | Bubble burst shown on each hit |
| `src/game/FlyAway.tsx` | A tapped bird flying off the screen |
| `src/game/ChirpNote.tsx` | ♪ shown when a bird chirps |
| `scripts/generate-pop-sound.mjs` | Regenerates `assets/pop.wav` (`node scripts/generate-pop-sound.mjs`) |
| `scripts/generate-chirp-sound.mjs` | Regenerates `assets/chirp.wav` (`node scripts/generate-chirp-sound.mjs`) |
