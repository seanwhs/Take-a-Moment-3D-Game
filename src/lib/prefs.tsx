import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type TextSize = 'normal' | 'large' | 'xlarge'
export type Contrast = 'normal' | 'high'
interface Prefs { textSize: TextSize; contrast: Contrast }
interface Ctx extends Prefs { setTextSize: (s: TextSize) => void; setContrast: (c: Contrast) => void }

const KEY = 'tam:prefs'
const PrefsContext = createContext<Ctx | null>(null)

function load(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { textSize: p.textSize ?? 'normal', contrast: p.contrast ?? 'normal' }
  } catch {
    return { textSize: 'normal', contrast: 'normal' }
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(load)
  useEffect(() => {
    document.documentElement.dataset.textSize = prefs.textSize
    document.documentElement.dataset.contrast = prefs.contrast
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* private mode */ }
  }, [prefs])
  const setTextSize = useCallback((textSize: TextSize) => setPrefs((p) => ({ ...p, textSize })), [])
  const setContrast = useCallback((contrast: Contrast) => setPrefs((p) => ({ ...p, contrast })), [])
  const value = useMemo(() => ({ ...prefs, setTextSize, setContrast }), [prefs, setTextSize, setContrast])
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  const c = useContext(PrefsContext)
  if (!c) throw new Error('usePrefs must be used inside PrefsProvider')
  return c
}
