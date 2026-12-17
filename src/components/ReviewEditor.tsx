import { useEffect, useRef, useState } from 'react'

interface Props {
  label: string
  value: string
  onSave: (value: string) => Promise<unknown>
}

/** Reseña que se guarda sola: al dejar de escribir y al salir de la pantalla. */
export function ReviewEditor({ label, value, onSave }: Props) {
  const [draft, setDraft] = useState(value)
  const [status, setStatus] = useState('')
  const pending = useRef<string | null>(null)
  const save = useRef(onSave)

  useEffect(() => {
    save.current = onSave
  })

  // Cambios que llegan de fuera (importación, otra pestaña) si no se está escribiendo.
  useEffect(() => {
    if (pending.current === null) setDraft(value)
  }, [value])

  const flush = useRef(() => {
    const text = pending.current
    if (text === null) return
    save.current(text).then(
      () => {
        if (pending.current === text) pending.current = null
        setStatus('Guardado')
      },
      (error: Error) => setStatus(error.message),
    )
  }).current

  useEffect(() => {
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [flush])

  useEffect(() => {
    if (pending.current === null) return
    const timer = setTimeout(flush, 700)
    return () => clearTimeout(timer)
  }, [draft, flush])

  return (
    <label className="field">
      <span>{label}</span>
      <textarea
        rows={4}
        value={draft}
        placeholder="¿Qué te ha parecido?"
        onChange={(event) => {
          pending.current = event.target.value
          setDraft(event.target.value)
          setStatus('')
        }}
        onBlur={flush}
      />
      <small className="field__hint" role="status">
        {status}
      </small>
    </label>
  )
}
