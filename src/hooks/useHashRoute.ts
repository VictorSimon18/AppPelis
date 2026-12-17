import { useEffect, useLayoutEffect, useState } from 'react'

const currentPath = () => window.location.hash.slice(1) || '/'
const depth = (): number => window.history.state?.depth ?? 0

const scrollPositions = new Map<string, number>()
const listeners = new Set<() => void>()
let restoreScroll = 0

/**
 * Rutas tras la «#»: GitHub Pages no sabe servir rutas internas, y así recargar
 * no falla y el botón «atrás» del móvil funciona.
 */
export function navigate(path: string, { replace = false } = {}) {
  scrollPositions.set(currentPath(), window.scrollY)
  restoreScroll = 0
  if (replace) window.history.replaceState({ depth: depth() }, '', `#${path}`)
  else window.history.pushState({ depth: depth() + 1 }, '', `#${path}`)
  listeners.forEach((listener) => listener())
}

/** Vuelve a la pantalla anterior, o a `fallback` si se entró directamente por un enlace. */
export function goBack(fallback = '/') {
  if (depth() > 0) window.history.back()
  else navigate(fallback, { replace: true })
}

export function useHashRoute(): string {
  const [path, setPath] = useState(currentPath)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const update = () => setPath(currentPath())
    const onPopState = () => {
      restoreScroll = scrollPositions.get(currentPath()) ?? 0
      update()
    }
    listeners.add(update)
    window.addEventListener('popstate', onPopState)
    return () => {
      listeners.delete(update)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  useLayoutEffect(() => {
    window.scrollTo(0, restoreScroll)
  }, [path])

  return path
}
