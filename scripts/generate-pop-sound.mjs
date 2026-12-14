// Generates assets/pop.wav: a short descending "pop" (16-bit mono PCM, 44.1 kHz).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SAMPLE_RATE = 44100;
const DURATION = 0.15;
const numSamples = Math.round(SAMPLE_RATE * DURATION);
const dataSize = numSamples * 2;
const buf = Buffer.alloc(44 + dataSize);

buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16); // fmt chunk size
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(1, 22); // mono
buf.writeUInt32LE(SAMPLE_RATE, 24);
buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
buf.writeUInt16LE(2, 32); // block align
buf.writeUInt16LE(16, 34); // bits per sample
buf.write('data', 36);
buf.writeUInt32LE(dataSize, 40);

let phase = 0;
for (let i = 0; i < numSamples; i++) {
  const t = i / SAMPLE_RATE;
  const f = 1200 * Math.pow(400 / 1200, t / DURATION);
  const env = Math.min(1, t / 0.005) * Math.exp(-30 * t);
  const s = Math.sin(phase) * env * 0.8;
  buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  phase += (2 * Math.PI * f) / SAMPLE_RATE;
}

const out = fileURLToPath(new URL('../assets/pop.wav', import.meta.url));
writeFileSync(out, buf);
console.log(`wrote ${out} (${buf.length} bytes)`);
