// Tiny i18n: t('key', { n: 'x' }) reads the current language from the app state.
import { state } from '../store/state'
import { zh, type Dict } from './zh'
import { en } from './en'
import { minutesText } from '../core/time'

const dicts = { zh, en }

export function t(key: keyof Dict, vars: Record<string, string | number> = {}): string {
  const text = dicts[state.settings.lang][key] ?? key
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
}

/** Minutes as words in the current language. */
export const mins = (m: number) => minutesText(m, state.settings.lang)

export const lang = () => state.settings.lang
