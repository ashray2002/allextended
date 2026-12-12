/**
 * AllExtended: high-quality sample-rate conversion for preview audio.
 *
 * The browser plays an AudioBuffer whose rate differs from the AudioContext's (a 44.1 kHz phone
 * recording in a 48 kHz context) by interpolating linearly between samples on every playback.
 * Linear interpolation folds high frequencies back as audible grit and "crackle" on voices
 * (sibilants, plosives). Converting each decoded clip once, with a Kaiser-windowed sinc filter,
 * lets the context play the buffer 1:1 with no interpolation at all.
 */

const HALF_TAPS = 32; // filter half-length in input samples (64 taps): stopband well below -90 dB
const PHASES = 1024; // sub-sample positions in the precomputed table (linearly interpolated between)
const KAISER_BETA = 9.0;

function besselI0(x: number): number {
  let sum = 1, term = 1;
  const q = (x * x) / 4;
  for (let k = 1; k < 50; k++) {
    term *= q / (k * k);
    sum += term;
    if (term < sum * 1e-12) break;
  }
  return sum;
}

const tableCache = new Map<number, Float32Array>();

/** Filter table for one cutoff (fraction of the input Nyquist): PHASES+1 rows of 2*HALF_TAPS taps. */
function filterTable(cutoff: number): Float32Array {
  const key = Math.round(cutoff * 1e6);
  const cached = tableCache.get(key);
  if (cached) return cached;
  const taps = 2 * HALF_TAPS;
  const table = new Float32Array((PHASES + 1) * taps);
  const i0b = besselI0(KAISER_BETA);
  for (let p = 0; p <= PHASES; p++) {
    const frac = p / PHASES; // position of the output sample between input k0 and k0+1
    for (let j = 0; j < taps; j++) {
      const x = j - (HALF_TAPS - 1) - frac; // distance from the output point to tap j, in input samples
      const r = x / HALF_TAPS;
      const w = Math.abs(r) >= 1 ? 0 : besselI0(KAISER_BETA * Math.sqrt(1 - r * r)) / i0b;
      const arg = Math.PI * cutoff * x;
      const sinc = arg === 0 ? 1 : Math.sin(arg) / arg;
      table[p * taps + j] = cutoff * sinc * w;
    }
  }
  tableCache.set(key, table);
  return table;
}

/** Resample one channel. Yields to the event loop every `yieldEvery` output samples when given. */
export async function resampleChannel(
  input: Float32Array,
  inRate: number,
  outRate: number,
  output: Float32Array,
  yieldEvery = 0,
): Promise<void> {
  const ratio = inRate / outRate; // input samples per output sample
  const cutoff = Math.min(1, outRate / inRate) * 0.96; // keep the passband to ~96% of the lower Nyquist
  const table = filterTable(cutoff);
  const taps = 2 * HALF_TAPS;
  const n = input.length;
  for (let o = 0; o < output.length; o++) {
    const t = o * ratio;
    const k0 = Math.floor(t);
    const pos = (t - k0) * PHASES;
    const p = Math.floor(pos);
    const mix = pos - p;
    const rowA = p * taps, rowB = rowA + taps;
    let acc = 0;
    const start = k0 - (HALF_TAPS - 1);
    if (start >= 0 && start + taps <= n) {
      for (let j = 0; j < taps; j++) {
        const c = table[rowA + j] + (table[rowB + j] - table[rowA + j]) * mix;
        acc += input[start + j] * c;
      }
    } else {
      for (let j = 0; j < taps; j++) {
        const k = start + j;
        if (k < 0 || k >= n) continue;
        const c = table[rowA + j] + (table[rowB + j] - table[rowA + j]) * mix;
        acc += input[k] * c;
      }
    }
    output[o] = acc;
    if (yieldEvery > 0 && o % yieldEvery === yieldEvery - 1) await new Promise((r) => setTimeout(r, 0));
  }
}

/**
 * Return `buffer` converted to the context's sample rate (the same buffer when the rates already match).
 * Large buffers are converted in slices so the editor stays responsive while a long clip loads.
 */
export async function resampleToContextRate(
  context: BaseAudioContext,
  buffer: AudioBuffer,
): Promise<AudioBuffer> {
  const outRate = context.sampleRate;
  if (!outRate || buffer.sampleRate === outRate) return buffer;
  const length = Math.max(1, Math.round((buffer.length * outRate) / buffer.sampleRate));
  const out = context.createBuffer(buffer.numberOfChannels, length, outRate);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    await resampleChannel(buffer.getChannelData(c), buffer.sampleRate, outRate, out.getChannelData(c), outRate);
  }
  return out;
}
