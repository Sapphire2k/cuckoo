// Web Audio player: alarms loop and fade in from quiet to the set volume.
// `playing` tells the UI which sound is loading or playing, so buttons can show it.
import { reactive } from 'vue'
import { BUILT_IN, CUCKOO, CUCKOO_ID, SUCCESS_SOUND, type SoundInfo } from './catalog'
import { customSounds } from './customSounds'
import { cuckooBuffer } from './cuckooCall'

let ctx: AudioContext | null = null
const cache = new Map<string, Promise<AudioBuffer>>()
let current: { src: AudioBufferSourceNode; gain: GainNode; timer: number } | null = null
/** Bumped on every play/stop, so a slow download never starts an old request. */
let token = 0

export const playing = reactive({ id: '', loading: false })

function audio(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

/** Browsers only allow sound after a tap. Call this from any user gesture. */
export function unlockAudio() {
  const c = audio()
  if (c.state === 'suspended') void c.resume()
}

export const allSounds = (): SoundInfo[] => [...BUILT_IN, ...customSounds.value]

/** Unknown or removed ids fall back to the cuckoo call. */
function info(id: string): SoundInfo {
  if (id === SUCCESS_SOUND.id) return SUCCESS_SOUND
  return allSounds().find((s) => s.id === id) ?? CUCKOO
}

function buffer(s: SoundInfo): Promise<AudioBuffer> {
  if (s.id === CUCKOO_ID) return Promise.resolve(cuckooBuffer(audio()))
  if (!cache.has(s.id)) {
    const p = fetch(s.url)
      .then((r) => r.arrayBuffer())
      .then((b) => audio().decodeAudioData(b))
    p.catch(() => cache.delete(s.id))
    cache.set(s.id, p)
  }
  return cache.get(s.id)!
}

/** Download built-in sounds ahead of time, so tapping one plays at once. */
export function warm() {
  for (const s of BUILT_IN) buffer(s).catch(() => {})
}

/** Same sound with silence after it, so a loop breathes instead of droning. */
function withGap(buf: AudioBuffer, gapSec: number): AudioBuffer {
  const c = audio()
  const out = c.createBuffer(buf.numberOfChannels, buf.length + Math.floor(gapSec * buf.sampleRate), buf.sampleRate)
  for (let ch = 0; ch < buf.numberOfChannels; ch++) out.getChannelData(ch).set(buf.getChannelData(ch))
  return out
}

export function stop(fadeSec = 0.4) {
  token++
  playing.id = ''
  playing.loading = false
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
  const my = token
  const s = info(id)
  playing.id = id
  playing.loading = true
  let raw: AudioBuffer
  try {
    raw = await buffer(s)
  } catch {
    if (my === token) stop(0)
    return
  }
  if (my !== token) return // another play or a stop happened while loading
  playing.loading = false
  const c = audio()
  const src = c.createBufferSource()
  src.buffer = o.loop ? withGap(raw, raw.duration < 4 ? 1.2 : 0.6) : raw
  src.loop = !!o.loop
  const gain = c.createGain()
  const vol = o.volume * (s.gain ?? 1)
  const t = c.currentTime
  const fade = o.fadeIn ?? 0
  gain.gain.setValueAtTime(fade ? Math.min(0.03, vol) : vol, t)
  if (fade) gain.gain.linearRampToValueAtTime(vol, t + fade)
  src.connect(gain).connect(c.destination)
  src.onended = () => {
    if (current?.src !== src) return
    current = null
    if (my === token) playing.id = ''
  }
  src.start()
  const timer = window.setTimeout(() => stop(1.5), (o.maxSec ?? (o.loop ? 45 : 15)) * 1000)
  current = { src, gain, timer }
}

/** An alarm: loops, starts soft and grows over 8 seconds. */
export const ring = (id: string, volume: number) => play(id, { volume, loop: true, fadeIn: 8 })

/** The happy chime on the success page. */
export const playSuccess = (volume: number) => play(SUCCESS_SOUND.id, { volume })

/** Tap-to-listen: tap again on the same sound to stop it. */
export function preview(id: string, volume: number) {
  if (playing.id === id) return stop(0.2)
  return play(id, { volume, maxSec: 8 })
}
