import { todayISO } from './date'

/**
 * Entrega un archivo al usuario. En el iPhone (sobre todo con la app en la
 * pantalla de inicio) funciona mejor el menú de compartir que la descarga.
 */
export async function saveJsonFile(content: string, name = `apppelis-${todayISO()}.json`) {
  const file = new File([content], name, { type: 'application/json' })

  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }

  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
