import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type TextSize = 'normal' | 'large' | 'xlarge'
export type Contrast = 'normal' | 'high'
export type Theme = 'light' | 'dark'
interface Prefs { textSize: TextSize; contrast: Contrast; theme: Theme }
interface Ctx extends Prefs { setTextSize: (s: TextSize) => void; setContrast: (c: Contrast) => void; setTheme: (t: Theme) => void }

const KEY = 'tam:prefs'
const PrefsContext = createContext<Ctx | null>(null)

// Until someone chooses, follow the device setting.
const deviceTheme = (): Theme => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

function load(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { textSize: p.textSize ?? 'normal', contrast: p.contrast ?? 'normal', theme: p.theme ?? deviceTheme() }
  } catch {
    return { textSize: 'normal', contrast: 'normal', theme: deviceTheme() }
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(load)
  useEffect(() => {
    document.documentElement.dataset.textSize = prefs.textSize
    document.documentElement.dataset.contrast = prefs.contrast
    document.documentElement.dataset.theme = prefs.theme
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* private mode */ }
  }, [prefs])
  const setTextSize = useCallback((textSize: TextSize) => setPrefs((p) => ({ ...p, textSize })), [])
  const setContrast = useCallback((contrast: Contrast) => setPrefs((p) => ({ ...p, contrast })), [])
  const setTheme = useCallback((theme: Theme) => setPrefs((p) => ({ ...p, theme })), [])
  const value = useMemo(() => ({ ...prefs, setTextSize, setContrast, setTheme }), [prefs, setTextSize, setContrast, setTheme])
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  const c = useContext(PrefsContext)
  if (!c) throw new Error('usePrefs must be used inside PrefsProvider')
  return c
}
