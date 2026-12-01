// "How fast must you travel to make it?" The bigger the gap, the faster the vehicle.

export interface Transport {
  emoji: string
  zh: string
  en: string
}

const LADDER: { upTo: number; t: Transport }[] = [
  { upTo: 0, t: { emoji: '🚶', zh: '从容步行', en: 'A calm walk' } },
  { upTo: 5, t: { emoji: '🏃', zh: '小跑一段', en: 'Jog a bit' } },
  { upTo: 10, t: { emoji: '🚲', zh: '骑单车', en: 'Grab a bike' } },
  { upTo: 15, t: { emoji: '🛵', zh: '骑电驴', en: 'Take a scooter' } },
  { upTo: 25, t: { emoji: '🚕', zh: '打个车', en: 'Call a taxi' } },
  { upTo: 40, t: { emoji: '🚄', zh: '坐高铁', en: 'Bullet train' } },
  { upTo: 90, t: { emoji: '🚁', zh: '叫直升机', en: 'Helicopter' } },
  { upTo: 180, t: { emoji: '✈️', zh: '包机', en: 'Private jet' } },
]

const ROCKET: Transport = { emoji: '🚀', zh: '只能坐火箭了', en: 'Only a rocket now' }

/** Pick a vehicle for a gap given in minutes. */
export function transportFor(gapMinutes: number): Transport {
  for (const rung of LADDER) if (gapMinutes <= rung.upTo) return rung.t
  return ROCKET
}
