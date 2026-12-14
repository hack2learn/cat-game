# Cat Fish

A tap game for cats. Cartoon sea creatures swim around an ocean screen; tapping one splits it into smaller copies until the smallest pops. New creatures keep appearing, and a big counter shows how many were caught.

Built with Expo (SDK 58) and TypeScript. Runs on iPhone and iPad through Expo Go — no Xcode, native build, or Apple developer account needed.

## Run it on iPhone / iPad

### 1. Set up the Mac

You need Node.js 22.13 or newer.

```sh
git clone git@github.com:hack2learn/cat-fish-game.git
cd cat-fish-game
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

- Tap a creature: big ones split into 3, medium ones into 2, small ones pop. Every hit adds 1 to the counter.
- Multiple paws (fingers) at once all count.
- A new creature appears every few seconds, up to 8 on screen.
- Reset the counter: **press and hold** the ↺ button in the top-right corner for 1.5 seconds. Short taps do nothing, so the cat can't reset it.
- The pop sound plays even with the silent switch on. Turn the volume down if the cat doesn't like it.

Tip for cats: turn on **Guided Access** (Settings → Accessibility → Guided Access, then triple-click the side/home button in the game) so paws can't leave the app or open Control Center.

## Troubleshooting

- **"Project is incompatible with this version of Expo Go"**: update Expo Go from the App Store.
- **QR code scan does nothing / times out**: use `npx expo start --tunnel`, or check that the Mac and device are on the same network.
- **No sound**: check the device volume; Expo Go must not be muted in Control Center.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/game/spawn.ts` | Game rules and tunable numbers (spawn rate, split counts, sizes, hit radius) |
| `src/game/Game.tsx` | Game screen: touches, counter, reset button, sound, haptics |
| `src/game/Creature.tsx` | One swimming creature (movement and wall bounces) |
| `src/game/CreatureArt.tsx` | SVG drawings of the creatures |
| `src/game/PopBurst.tsx` | Bubble burst shown on each hit |
| `scripts/generate-pop-sound.mjs` | Regenerates `assets/pop.wav` (`node scripts/generate-pop-sound.mjs`) |
