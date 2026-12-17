import { usePeople } from '../hooks/usePeople'
import { formatDate } from '../lib/date'
import { averageRating, formatRating } from '../lib/ratings'
import { TYPE_NAMES, type Title } from '../types'
import { Link } from './Link'
import { Poster } from './Poster'
import { Stars } from './Stars'

function CardSummary({ title }: { title: Title }) {
  const { names, order } = usePeople()
  const reviewer = order.find((person) => title.reviews[person].trim())
  const notes = order.map((person) => {
    const value = title.ratings[person]
    return `${names[person]} ${value === null ? '–' : formatRating(value)}`
  })

  return (
    <>
      <Stars value={averageRating(title)} />
      <span className="card__meta">{notes.join(' · ')}</span>
      {reviewer && (
        <span className="card__review">
          <strong>{names[reviewer]}:</strong> {title.reviews[reviewer]}
        </span>
      )}
    </>
  )
}

export function TitleCard({ title }: { title: Title }) {
  const watched = title.status === 'watched'
  const meta = [
    TYPE_NAMES[title.type],
    watched ? (title.watchedOn ? formatDate(title.watchedOn) : 'Sin fecha') : '',
    title.platform,
  ].filter(Boolean)

  return (
    <li className="card">
      <Link to={`/titulo/${title.id}`} className="card__link">
        <Poster src={title.poster} name={title.name} />
        <span className="card__body">
          <span className="card__title">{title.name}</span>
          <span className="card__meta">{meta.join(' · ')}</span>
          {watched && <CardSummary title={title} />}
        </span>
      </Link>
      {!watched && (
        <Link to={`/puntuar/${title.id}`} className="button button--secondary card__action">
          ¡Ya la hemos visto!
        </Link>
      )}
    </li>
  )
}
