import { useState, type PointerEvent } from 'react'
import { formatRating } from '../lib/ratings'
import { StarsGraphic } from './Stars'

interface Props {
  label: string
  value: number | null
  onChange: (value: number | null) => void
}

/**
 * Selector de estrellas con medias. Debajo hay un deslizador nativo (teclado y
 * lectores de pantalla); encima, el toque o arrastre del dedo sobre las estrellas.
 */
export function StarInput({ label, value, onChange }: Props) {
  const [preview, setPreview] = useState<number | null>(null)
  const shown = preview ?? value ?? 0

  function valueAt(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const raw = Math.ceil(((event.clientX - left) / width) * 10) / 2
    return Math.min(5, Math.max(0.5, raw))
  }

  return (
    <div className="star-input">
      <span className="star-input__label">{label}</span>
      <div
        className="star-input__control"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          setPreview(valueAt(event))
        }}
        onPointerMove={(event) => {
          if (preview !== null) setPreview(valueAt(event))
        }}
        onPointerUp={(event) => {
          if (preview === null) return
          setPreview(null)
          onChange(valueAt(event))
        }}
        // Si el gesto acaba siendo un desplazamiento de la página, no se puntúa.
        onPointerCancel={() => setPreview(null)}
      >
        <input
          type="range"
          className="visually-hidden"
          min={0}
          max={5}
          step={0.5}
          value={value ?? 0}
          aria-label={label}
          aria-valuetext={value === null ? 'Sin puntuar' : `${formatRating(value)} de 5 estrellas`}
          onChange={(event) => onChange(Number(event.target.value) || null)}
        />
        <StarsGraphic value={shown} />
      </div>
      <span className="star-input__value" aria-hidden="true">
        {shown ? formatRating(shown) : '–'}
      </span>
      <button
        type="button"
        className="button button--text"
        onClick={() => onChange(null)}
        disabled={value === null}
        aria-label={`Quitar la nota: ${label}`}
      >
        Quitar
      </button>
    </div>
  )
}
