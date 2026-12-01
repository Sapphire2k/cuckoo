// Alarm gestures: one tap = Delay, two taps = Next, shake the phone = Delay.

/** Turns taps into "single" or "double" after a short wait. */
export function tapCounter(onSingle: () => void, onDouble: () => void, windowMs = 320) {
  let count = 0
  let timer = 0
  return () => {
    count++
    clearTimeout(timer)
    if (count >= 2) {
      count = 0
      onDouble()
      return
    }
    timer = window.setTimeout(() => {
      count = 0
      onSingle()
    }, windowMs)
  }
}

type MotionPermission = { requestPermission?: () => Promise<'granted' | 'denied'> }

/** iOS asks before giving motion data. Call from a tap (e.g. "Start the plan"). */
export async function askMotion(): Promise<boolean> {
  const D = (window as unknown as { DeviceMotionEvent?: MotionPermission }).DeviceMotionEvent
  if (!D) return false
  if (typeof D.requestPermission !== 'function') return true
  try {
    return (await D.requestPermission()) === 'granted'
  } catch {
    return false
  }
}

/** Calls `onShake` on a strong shake. Returns a function that stops listening. */
export function onShake(onShakeFn: () => void, threshold = 22): () => void {
  let last = 0
  const handler = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity
    if (!a) return
    const force = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0)
    const now = Date.now()
    if (force > threshold && now - last > 1200) {
      last = now
      onShakeFn()
    }
  }
  window.addEventListener('devicemotion', handler)
  return () => window.removeEventListener('devicemotion', handler)
}
