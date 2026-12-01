// Small time helpers. All times are epoch milliseconds in local time.

export const MIN = 60_000

export const pad = (n: number) => String(n).padStart(2, '0')

/** "08:30" -> { h: 8, m: 30 } */
export function parseHM(hm: string): { h: number; m: number } {
  const [h, m] = hm.split(':').map((x) => parseInt(x, 10))
  return { h: isNaN(h) ? 8 : h, m: isNaN(m) ? 0 : m }
}

export const toHM = (h: number, m: number) => `${pad(h)}:${pad(m)}`

/** Next moment the clock shows `hm`: today if still ahead of `now`, otherwise tomorrow. */
export function nextOccurrence(hm: string, now: number): number {
  const { h, m } = parseHM(hm)
  const d = new Date(now)
  d.setHours(h, m, 0, 0)
  if (d.getTime() <= now) d.setDate(d.getDate() + 1)
  return d.getTime()
}

/** Clock text for an epoch, e.g. "07:25". */
export function clock(ms: number): string {
  const d = new Date(ms)
  return toHM(d.getHours(), d.getMinutes())
}

/** Countdown text: "1:05:09" or "05:09". Negative values are shown as positive. */
export function countdown(ms: number): string {
  const s = Math.max(0, Math.round(Math.abs(ms) / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}

/** Human duration in minutes: 65 -> "1h 5m" / "1小时5分". */
export function minutesText(min: number, lang: 'zh' | 'en'): string {
  const v = Math.max(0, Math.round(min))
  const h = Math.floor(v / 60)
  const m = v % 60
  if (lang === 'zh') return h ? `${h}小时${m ? m + '分' : ''}` : `${m}分钟`
  return h ? `${h}h${m ? ' ' + m + 'm' : ''}` : `${m} min`
}

/** Local calendar day key, "2026-12-01". */
export function dayKey(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const uid = () => Math.random().toString(36).slice(2, 10)
