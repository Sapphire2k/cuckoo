// Built-in sounds. Files live in public/sounds and ship with the app (no hotlinking).
// Source and license for each one are listed here and in SOUNDS.md.
// `gain` evens out loudness so no sound is much louder than the others (target about -18 dB).

export interface SoundInfo {
  id: string
  zh: string
  en: string
  url: string
  source: string
  license: string
  gain?: number
  custom?: boolean
}

const MIXKIT = 'Mixkit Free License (https://mixkit.co/license/#sfxFree)'
const file = (name: string) => `${import.meta.env.BASE_URL}sounds/${name}.mp3`

/** Special id: the synthesized cuckoo call (made in code, no file). The default. */
export const CUCKOO_ID = 'cuckoo-call'

export const CUCKOO: SoundInfo = {
  id: CUCKOO_ID,
  zh: '布谷鸟',
  en: 'Cuckoo call',
  url: '',
  source: 'Made in code (src/audio/cuckooCall.ts)',
  license: 'MIT',
  gain: 0.55,
}

export const BUILT_IN: SoundInfo[] = [
  CUCKOO,
  {
    id: 'magic-marimba',
    zh: '马林巴',
    en: 'Marimba',
    url: file('magic-marimba'),
    source: 'https://mixkit.co/free-sound-effects/notification/ (Magic marimba, #2820)',
    license: MIXKIT,
    gain: 0.67,
  },
  {
    id: 'wind-chimes',
    zh: '风铃',
    en: 'Wind chimes',
    url: file('wind-chimes'),
    source: 'https://mixkit.co/free-sound-effects/chime/ (Wind chimes, #2014)',
    license: MIXKIT,
    gain: 0.73,
  },
  {
    id: 'flute-melody',
    zh: '长笛',
    en: 'Flute',
    url: file('flute-melody'),
    source: 'https://mixkit.co/free-sound-effects/notification/ (Melodical flute music notification, #2310)',
    license: MIXKIT,
    gain: 0.68,
  },
  {
    id: 'crystal-chime',
    zh: '水晶',
    en: 'Crystal',
    url: file('crystal-chime'),
    source: 'https://mixkit.co/free-sound-effects/chime/ (Crystal chime, #3108)',
    license: MIXKIT,
    gain: 1,
  },
  {
    id: 'relaxing-bell-chime',
    zh: '轻柔铃声',
    en: 'Gentle bell',
    url: file('relaxing-bell-chime'),
    source: 'https://mixkit.co/free-sound-effects/bell/ (Relaxing bell chime, #3109)',
    license: MIXKIT,
    gain: 1.5,
  },
]

/** Played on the success page. */
export const SUCCESS_SOUND: SoundInfo = {
  id: '__success',
  zh: '',
  en: '',
  url: file('winning-chimes'),
  source: 'https://mixkit.co/free-sound-effects/chime/ (Winning chimes, #2015)',
  license: MIXKIT,
  gain: 0.5,
}

/** Sounds removed in v2 (too loud or harsh). Steps that used them fall back to the default. */
export const REMOVED = ['morning-clock-alarm', 'melodic-clock-strike']
