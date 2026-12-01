// A soft "cu-ckoo" call made in code: two falling notes like a cuckoo clock.

function note(data: Float32Array, rate: number, at: number, len: number, freq: number, amp: number) {
  const start = Math.floor(at * rate)
  const n = Math.floor(len * rate)
  for (let i = 0; i < n && start + i < data.length; i++) {
    const t = i / rate
    // Quick attack, gentle decay: a wooden, flute-like tone.
    const env = Math.min(1, t / 0.02) * Math.exp(-t * 3.2)
    const tone = Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(4 * Math.PI * freq * t)
    data[start + i] += tone * env * amp
  }
}

/** Builds the call as an AudioBuffer: cu-ckoo, cu-ckoo, then a short rest. */
export function cuckooBuffer(ctx: BaseAudioContext): AudioBuffer {
  const rate = ctx.sampleRate
  const buf = ctx.createBuffer(1, Math.floor(rate * 2.4), rate)
  const d = buf.getChannelData(0)
  const hi = 659.25 // E5
  const lo = 523.25 // C5
  note(d, rate, 0.0, 0.5, hi, 0.45)
  note(d, rate, 0.28, 0.7, lo, 0.45)
  note(d, rate, 0.95, 0.5, hi, 0.45)
  note(d, rate, 1.23, 0.8, lo, 0.45)
  return buf
}
