// User-uploaded sounds, kept in IndexedDB (localStorage is too small for audio).
import { ref } from 'vue'
import type { SoundInfo } from './catalog'

const DB = 'cuckoo-sounds'
const STORE = 'files'

interface Saved {
  id: string
  name: string
  blob: Blob
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

/** Uploaded sounds with playable object URLs. */
export const customSounds = ref<SoundInfo[]>([])

const toInfo = (s: Saved): SoundInfo => ({
  id: s.id,
  zh: s.name,
  en: s.name,
  url: URL.createObjectURL(s.blob),
  source: 'Uploaded by you',
  license: '-',
  custom: true,
})

export async function loadCustom() {
  try {
    const all = await tx<Saved[]>('readonly', (s) => s.getAll() as IDBRequest<Saved[]>)
    customSounds.value = all.map(toInfo)
  } catch {
    customSounds.value = []
  }
}

export async function addCustom(file: File): Promise<string> {
  const saved: Saved = { id: 'custom-' + Date.now(), name: file.name.replace(/\.[^.]+$/, ''), blob: file }
  await tx('readwrite', (s) => s.put(saved))
  customSounds.value = [...customSounds.value, toInfo(saved)]
  return saved.id
}

export async function removeCustom(id: string) {
  await tx('readwrite', (s) => s.delete(id))
  customSounds.value = customSounds.value.filter((s) => s.id !== id)
}
