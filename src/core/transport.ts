// "How fast must you travel to make it?" The bigger the gap, the faster the vehicle.

export interface Transport {
  emoji: string
  zh: string
  en: string
}

const LADDER: { upTo: number; t: Transport }[] = [
  { upTo: 0, t: { emoji: '🚶', zh: '从容走过去就行', en: 'A calm stroll will do' } },
  { upTo: 5, t: { emoji: '🏃', zh: '小跑一段才赶得上', en: "You'll have to jog" } },
  { upTo: 10, t: { emoji: '🚲', zh: '骑单车才赶得上', en: 'Better grab a bike' } },
  { upTo: 15, t: { emoji: '🛵', zh: '骑电驴才赶得上', en: 'Hop on a scooter' } },
  { upTo: 25, t: { emoji: '🚕', zh: '打个车才赶得上', en: 'Time to call a cab' } },
  { upTo: 40, t: { emoji: '🚄', zh: '坐高铁才赶得上', en: "You'd need a bullet train" } },
  { upTo: 90, t: { emoji: '🚁', zh: '叫直升机才赶得上', en: 'Only a helicopter will do' } },
  { upTo: 180, t: { emoji: '✈️', zh: '包机才赶得上', en: 'Charter a private jet' } },
]

const ROCKET: Transport = { emoji: '🚀', zh: '只能坐火箭了', en: 'Only a rocket can save you now' }

/** Pick a vehicle for a gap given in minutes. */
export function transportFor(gapMinutes: number): Transport {
  for (const rung of LADDER) if (gapMinutes <= rung.upTo) return rung.t
  return ROCKET
}
