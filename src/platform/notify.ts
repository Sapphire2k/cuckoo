// System notifications (needs permission), vibration, and keeping the screen awake.

export const canNotify = () => typeof Notification !== 'undefined'

export function permission(): NotificationPermission | 'unsupported' {
  return canNotify() ? Notification.permission : 'unsupported'
}

export async function askPermission(): Promise<boolean> {
  if (!canNotify()) return false
  if (Notification.permission === 'granted') return true
  return (await Notification.requestPermission()) === 'granted'
}

/** Show a notification through the service worker when there is one (works on mobile). */
export async function notify(title: string, body: string) {
  if (!canNotify() || Notification.permission !== 'granted') return
  const opts: NotificationOptions = { body, icon: 'icon-192.png', badge: 'favicon.svg', tag: 'cuckoo', requireInteraction: true } as NotificationOptions
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) return void reg.showNotification(title, opts)
  } catch {
    /* fall back below */
  }
  new Notification(title, opts)
}

export function buzz(pattern: number[] = [200, 100, 200]) {
  navigator.vibrate?.(pattern)
}

let lock: WakeLockSentinel | null = null

/** Keep the phone screen on while a plan runs, so the alarm can sound. */
export async function keepAwake(on: boolean) {
  try {
    if (on && !lock && 'wakeLock' in navigator) {
      lock = await navigator.wakeLock.request('screen')
      lock.addEventListener('release', () => (lock = null))
    } else if (!on && lock) {
      await lock.release()
      lock = null
    }
  } catch {
    lock = null
  }
}
