import { describe, expect, it } from 'vitest'
import { backward, shortfall, totalMinutes } from '../src/core/schedule'
import { defaultSteps } from '../src/core/presets'
import { clock, nextOccurrence, MIN } from '../src/core/time'
import { transportFor } from '../src/core/transport'

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m, 0, 0).getTime()

describe('backward schedule', () => {
  it('default template is 65 minutes and ends exactly at 8:30', () => {
    const steps = defaultSteps('zh')
    expect(totalMinutes(steps)).toBe(65)
    const slots = backward(steps, at(8, 30))
    expect(slots.map((s) => clock(s.start))).toEqual(['07:25', '07:30', '07:40', '07:50', '08:00'])
    expect(slots[slots.length - 1].end).toBe(at(8, 30))
    // Slots touch each other with no gaps.
    for (let i = 1; i < slots.length; i++) expect(slots[i].start).toBe(slots[i - 1].end)
  })

  it('reports a shortfall when there is not enough time left', () => {
    const steps = defaultSteps('zh')
    const sf = shortfall(steps, at(8, 30), at(7, 45))
    expect(sf).toMatchObject({ available: 45, needed: 65, gap: 20 })
    expect(shortfall(steps, at(8, 30), at(7, 0)).gap).toBe(0)
  })

  it('rolls a passed time over to tomorrow', () => {
    expect(nextOccurrence('08:30', at(9, 0)) - at(8, 30)).toBe(24 * 60 * MIN)
    expect(nextOccurrence('08:30', at(7, 0))).toBe(at(8, 30))
  })

  it('picks faster transport for bigger gaps', () => {
    expect(transportFor(0).emoji).toBe('🚶')
    expect(transportFor(8).emoji).toBe('🚲')
    expect(transportFor(30).emoji).toBe('🚄')
    expect(transportFor(999).emoji).toBe('🚀')
  })
})
