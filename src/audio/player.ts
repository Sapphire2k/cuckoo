// Web Audio player: alarms loop and fade in from quiet to the set volume.
import { BUILT_IN, CUCKOO_ID, SUCCESS_SOUND, type SoundInfo } from './catalog'

const SUCCESS_ID = '__success'
import { customSounds } from './customSounds'
import { cuckooBuffer } from './cuckooCall'

let ctx: AudioContext | null = null
const cache = new Map<string, Promise<AudioBuffer>>()
let current: { src: AudioBufferSourceNode; gain: GainNode; timer: number } | null = null

function audio(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

/** Browsers only allow sound after a tap. Call this from any user gesture. */
export function unlockAudio() {
  const c = audio()
  if (c.state === 'suspended') void c.resume()
}

export function allSounds(): SoundInfo[] {
  const cuckoo: SoundInfo = {
    id: CUCKOO_ID,
    zh: '布谷鸟（合成）',
    en: 'Cuckoo call (synth)',
    url: '',
    source: 'Made in code (src/audio/cuckooCall.ts)',
    license: 'MIT',
  }
  return [...BUILT_IN, cuckoo, ...customSounds.value]
}

function buffer(id: string): Promise<AudioBuffer> {
  if (id === CUCKOO_ID) return Promise.resolve(cuckooBuffer(audio()))
  const info =
    id === SUCCESS_ID
      ? { id, url: SUCCESS_SOUND }
      : allSounds().find((s) => s.id === id) ?? BUILT_IN[0]
  if (!cache.has(info.id)) {
    const p = fetch(info.url)
      .then((r) => r.arrayBuffer())
      .then((b) => audio().decodeAudioData(b))
    p.catch(() => cache.delete(info.id))
    cache.set(info.id, p)
  }
  return cache.get(info.id)!
}

/** Same sound with silence after it, so a loop breathes instead of droning. */
function withGap(buf: AudioBuffer, gapSec: number): AudioBuffer {
  const c = audio()
  const out = c.createBuffer(buf.numberOfChannels, buf.length + Math.floor(gapSec * buf.sampleRate), buf.sampleRate)
  for (let ch = 0; ch < buf.numberOfChannels; ch++) out.getChannelData(ch).set(buf.getChannelData(ch))
  return out
}

export function stop(fadeSec = 0.4) {
  if (!current || !ctx) return
  const { src, gain, timer } = current
  clearTimeout(timer)
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(0, t + fadeSec)
  src.stop(t + fadeSec + 0.05)
  current = null
}

interface PlayOpts {
  volume: number
  loop?: boolean
  /** Seconds to rise from quiet to full volume. */
  fadeIn?: number
  /** Stop by itself after this many seconds. */
  maxSec?: number
}

export async function play(id: string, o: PlayOpts) {
  stop(0.1)
  const c = audio()
  const raw = await buffer(id)
  const src = c.createBufferSource()
  src.buffer = o.loop ? withGap(raw, raw.duration < 4 ? 1.2 : 0.6) : raw
  src.loop = !!o.loop
  const gain = c.createGain()
  const t = c.currentTime
  const fade = o.fadeIn ?? 0
  gain.gain.setValueAtTime(fade ? Math.min(0.05, o.volume) : o.volume, t)
  if (fade) gain.gain.linearRampToValueAtTime(o.volume, t + fade)
  src.connect(gain).connect(c.destination)
  src.start()
  const timer = window.setTimeout(() => stop(1.5), (o.maxSec ?? (o.loop ? 45 : 15)) * 1000)
  current = { src, gain, timer }
}

/** An alarm: loops, starts soft and grows over 8 seconds. */
export const ring = (id: string, volume: number) => play(id, { volume, loop: true, fadeIn: 8 })

/** The happy chime on the success page. */
export const playSuccess = (volume: number) => play(SUCCESS_ID, { volume })

/** Tap-to-listen in the sound list. */
export const preview = (id: string, volume: number) => play(id, { volume, maxSec: 6 })
