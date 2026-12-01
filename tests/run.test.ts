import { describe, expect, it } from 'vitest'
import { createRun, next, project, finishKind } from '../src/core/run'
import { catchUp, delay, suggestions, compressStep, skipStep } from '../src/core/adjust'
import { defaultSteps, newTemplate } from '../src/core/presets'
import { MIN } from '../src/core/time'

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m, 0, 0).getTime()
const tpl = () => newTemplate('工作日', '08:30', '上班', defaultSteps('zh'))

describe('running a plan', () => {
  it('waits for the first step, then rings at its latest start', () => {
    const run = createRun(tpl(), at(8, 30), at(7, 0))
    expect(run.current).toBe(-1)
    expect(project(run, at(7, 0)).alertAt).toBe(at(7, 25))
    next(run, at(7, 25))
    expect(run.current).toBe(0)
    expect(project(run, at(7, 25)).late).toBe(0)
  })

  it('starts at once when it is already past the latest start', () => {
    const run = createRun(tpl(), at(8, 30), at(7, 35))
    expect(run.current).toBe(0)
    expect(project(run, at(7, 35)).late).toBe(10)
  })

  it('a 10 minute overrun shows 10 minutes late, and catch-up fixes it', () => {
    const run = createRun(tpl(), at(8, 30), at(7, 25))
    next(run, at(7, 30)) // 梳洗 done on time, 早餐 starts 7:30 for 10 min
    const now = at(7, 50) // 早餐 overran by 10
    const p = project(run, now)
    expect(p.overtime).toBe(10 * MIN)
    expect(p.late).toBe(10)
    const ideas = suggestions(run)
    expect(ideas.find((s) => s.kind === 'skip' && s.name === '通勤')).toBeUndefined()
    expect(catchUp(run, now, 'ratio')).toBe(0)
    expect(project(run, now).late).toBe(0)
    // Commute is fixed and stays 30 minutes.
    expect(run.steps[4].minutes).toBe(30)
  })

  it('compress and skip change the projection', () => {
    const run = createRun(tpl(), at(8, 30), at(7, 25))
    const now = at(7, 40) // 梳洗 overran by 10
    expect(project(run, now).late).toBe(10)
    compressStep(run, run.steps[1].id, 5)
    expect(project(run, now).late).toBe(5)
    skipStep(run, run.steps[2].id)
    expect(project(run, now).early).toBe(5)
  })

  it('delay keeps the target by squeezing the steps after it', () => {
    const run = createRun(tpl(), at(8, 30), at(7, 25))
    const res = delay(run, at(7, 30), 5, 'even')
    expect(run.steps[0].minutes).toBe(10)
    expect(res.stillLate).toBe(0)
    expect(project(run, at(7, 30)).late).toBe(0)
    const cut = run.steps.slice(1, 4).map((s) => s.planned - s.minutes)
    expect(cut.reduce((a, b) => a + b, 0)).toBe(5)
    expect(Math.max(...cut) - Math.min(...cut)).toBeLessThanOrEqual(1)
  })

  it('names the ending: late, on time (up to 2 min early) or early', () => {
    expect(finishKind(1)).toBe('late')
    expect(finishKind(0)).toBe('onTime')
    expect(finishKind(-2)).toBe('onTime')
    expect(finishKind(-3)).toBe('early')
  })

  it('finishes after the last step', () => {
    const run = createRun(tpl(), at(8, 30), at(7, 25))
    for (let i = 0; i < 5; i++) next(run, at(7, 30 + i))
    expect(run.current).toBe(5)
    expect(run.finishedAt).toBe(at(7, 34))
  })
})
