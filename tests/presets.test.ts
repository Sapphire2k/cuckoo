import { describe, expect, it } from 'vitest'
import { localRoutineName, localStepName } from '../src/core/presets'

describe('built-in names follow the language', () => {
  it('turns default step names into the chosen language', () => {
    expect(['Wash up', 'Breakfast', 'Bathroom', 'Get dressed', 'Commute'].map((n) => localStepName(n, 'zh'))).toEqual([
      '梳洗',
      '早餐',
      '如厕',
      '换装',
      '通勤',
    ])
    expect(localStepName('通勤', 'en')).toBe('Commute')
  })

  it('leaves names the user typed alone', () => {
    expect(localStepName('Feed the cat', 'zh')).toBe('Feed the cat')
    expect(localStepName('早饭', 'en')).toBe('早饭')
  })

  it('handles the default routine name and its copy', () => {
    expect(localRoutineName('My routine', 'zh')).toBe('我的计划')
    expect(localRoutineName('我的计划 副本', 'en')).toBe('My routine (copy)')
    expect(localRoutineName('Work days', 'zh')).toBe('Work days')
  })
})
