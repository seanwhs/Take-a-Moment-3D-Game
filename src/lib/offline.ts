/**
 * Offline glue: registers the (dependency-free) service worker from public/sw.js
 * once per production visit, unless the reader has switched it off from the
 * /offline page. Also exposes a small status helper for the header chip.
 */
export const SW_FLAG = 'tam:sw'

export function offlineEnabled(): boolean {
  try { return localStorage.getItem(SW_FLAG) !== 'off' } catch { return true }
}

export function registerOffline() {
  if (typeof window === 'undefined') return
  if (!import.meta.env.PROD) return // never interfere with the dev source
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return
  if (!offlineEnabled()) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline is a gift, not a requirement */ })
  })
}

export function askStorage() {
  return new Promise<{ items: number; bytes: number } | null>((resolve) => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return resolve(null)
    const ch = new MessageChannel()
    const timer = window.setTimeout(() => resolve(null), 1200)
    ch.port1.onmessage = (ev) => { clearTimeout(timer); resolve(ev.data ?? null) }
    navigator.serviceWorker.controller.postMessage({ type: 'tam-storage' }, [ch.port2])
  })
}

export async function forgetOffline() {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations()
      await Promise.all(regs.map((r) => r.unregister()))
    }
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
  } catch { /* best effort */ }
}
