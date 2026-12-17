import { formatRating } from '../lib/ratings'

const STAR = 'M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.4l6.3-.9z'

function Row() {
  return (
    <span className="stars__row">
      {[0, 1, 2, 3, 4].map((index) => (
        <svg key={index} viewBox="0 0 24 24">
          <path d={STAR} />
        </svg>
      ))}
    </span>
  )
}

/** Dibujo de 5 estrellas con relleno parcial. */
export function StarsGraphic({ value }: { value: number }) {
  return (
    <span className="stars" aria-hidden="true">
      <Row />
      <span className="stars__fill" style={{ width: `${(value / 5) * 100}%` }}>
        <Row />
      </span>
    </span>
  )
}

export function Stars({ value }: { value: number | null }) {
  const label = value === null ? 'Sin puntuar' : `${formatRating(value)} de 5 estrellas`
  return (
    <span className="rating">
      <StarsGraphic value={value ?? 0} />
      <span className="rating__value" aria-hidden="true">
        {value === null ? '–' : formatRating(value)}
      </span>
      <span className="visually-hidden">{label}</span>
    </span>
  )
}
