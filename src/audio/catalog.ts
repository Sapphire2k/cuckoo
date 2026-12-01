// Built-in sounds. Files live in public/sounds and ship with the app (no hotlinking).
// Source and license for each one are listed here and in SOUNDS.md.

export interface SoundInfo {
  id: string
  zh: string
  en: string
  url: string
  source: string
  license: string
  custom?: boolean
}

const MIXKIT = 'Mixkit Free License (https://mixkit.co/license/#sfxFree)'
const file = (name: string) => `${import.meta.env.BASE_URL}sounds/${name}.mp3`

export const BUILT_IN: SoundInfo[] = [
  {
    id: 'relaxing-bell-chime',
    zh: '轻柔铃声',
    en: 'Relaxing bell',
    url: file('relaxing-bell-chime'),
    source: 'https://mixkit.co/free-sound-effects/bell/ (Relaxing bell chime, #3109)',
    license: MIXKIT,
  },
  {
    id: 'magic-marimba',
    zh: '马林巴',
    en: 'Magic marimba',
    url: file('magic-marimba'),
    source: 'https://mixkit.co/free-sound-effects/notification/ (Magic marimba, #2820)',
    license: MIXKIT,
  },
  {
    id: 'wind-chimes',
    zh: '风铃',
    en: 'Wind chimes',
    url: file('wind-chimes'),
    source: 'https://mixkit.co/free-sound-effects/chime/ (Wind chimes, #2014)',
    license: MIXKIT,
  },
  {
    id: 'morning-clock-alarm',
    zh: '晨间闹钟',
    en: 'Morning clock',
    url: file('morning-clock-alarm'),
    source: 'https://mixkit.co/free-sound-effects/alarm/ (Morning clock alarm, #1003)',
    license: MIXKIT,
  },
  {
    id: 'melodic-clock-strike',
    zh: '古典钟声',
    en: 'Melodic clock',
    url: file('melodic-clock-strike'),
    source: 'https://mixkit.co/free-sound-effects/clock/ (Classic melodic clock strike, #1058)',
    license: MIXKIT,
  },
]

/** Played on the success page. */
export const SUCCESS_SOUND = file('winning-chimes')

/** Special id: the synthesized cuckoo call (made in code, no file). */
export const CUCKOO_ID = 'cuckoo-call'
