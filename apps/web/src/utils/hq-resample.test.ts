import { describe, expect, it } from "vitest";
import { resampleChannel } from "./hq-resample";

const sine = (freq: number, rate: number, n: number, phase = 0) =>
  Float32Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * freq * (i / rate) + phase));

/** Error of `got` against the ideal tone, in dB below the tone, ignoring the filter's edge region. */
function errorDb(got: Float32Array, freq: number, rate: number): number {
  const ideal = sine(freq, rate, got.length);
  let e = 0, s = 0;
  for (let i = 200; i < got.length - 200; i++) { e += (got[i] - ideal[i]) ** 2; s += ideal[i] ** 2; }
  return 10 * Math.log10(e / s);
}

function linear(input: Float32Array, inRate: number, outRate: number, n: number): Float32Array {
  const out = new Float32Array(n);
  for (let o = 0; o < n; o++) {
    const t = (o * inRate) / outRate, k = Math.floor(t), f = t - k;
    out[o] = (input[k] ?? 0) * (1 - f) + (input[k + 1] ?? 0) * f;
  }
  return out;
}

describe("high-quality resampling 44.1 kHz -> 48 kHz", () => {
  for (const freq of [440, 3000, 8000, 15000]) {
    it(`keeps a ${freq} Hz tone clean (and far cleaner than linear interpolation)`, async () => {
      const input = sine(freq, 44100, 44100);
      const out = new Float32Array(48000);
      await resampleChannel(input, 44100, 48000, out);
      const hq = errorDb(out, freq, 48000);
      const lin = errorDb(linear(input, 44100, 48000, 48000), freq, 48000);
      expect(hq).toBeLessThan(-70);
      expect(hq).toBeLessThan(lin - 20);
    });
  }
});
