import { useState } from 'react'
import { Dialog } from '../components/Dialog'
import { Link } from '../components/Link'
import { PageHeader } from '../components/PageHeader'
import { Poster } from '../components/Poster'
import { ReviewEditor } from '../components/ReviewEditor'
import { StarInput } from '../components/StarInput'
import { Stars } from '../components/Stars'
import { goBack } from '../hooks/useHashRoute'
import { usePeople } from '../hooks/usePeople'
import { formatDate } from '../lib/date'
import { averageRating } from '../lib/ratings'
import { store } from '../storage'
import { TYPE_NAMES, type Person, type Title } from '../types'

export function DetailView({ title }: { title: Title }) {
  const { names, order } = usePeople()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const watched = title.status === 'watched'
  const fallback = watched ? '/' : '/pendientes'

  const rate = (person: Person, value: number | null) =>
    store
      .update(title.id, { ratings: { [person]: value } })
      .then(() => setError(''), (cause: Error) => setError(cause.message))

  async function remove() {
    try {
      await store.remove(title.id)
      goBack(fallback)
    } catch (cause) {
      setError((cause as Error).message)
      setConfirming(false)
    }
  }

  return (
    <>
      <PageHeader title={watched ? 'Ficha' : 'Por ver'} back />

      <div className="detail__hero">
        <Poster src={title.poster} name={title.name} />
        <div>
          <h2 className="detail__title">{title.name}</h2>
          <p className="card__meta">{TYPE_NAMES[title.type]}</p>
          {watched && (
            <p className="card__meta">
              {title.watchedOn ? `Vista el ${formatDate(title.watchedOn)}` : 'No recordamos cuándo la vimos'}
            </p>
          )}
          {title.platform && <p className="card__meta">{title.platform}</p>}
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {watched ? (
        <div className="stack">
          <div className="panel average">
            <span>Nuestra media</span>
            <Stars value={averageRating(title)} />
          </div>
          {order.map((person) => (
            <section key={person} className="panel stack">
              <h3>{names[person]}</h3>
              <StarInput
                label={`Nota de ${names[person]}`}
                value={title.ratings[person]}
                onChange={(value) => rate(person, value)}
              />
              <ReviewEditor
                label={`Reseña de ${names[person]}`}
                value={title.reviews[person]}
                onSave={(review) => store.update(title.id, { reviews: { [person]: review } })}
              />
            </section>
          ))}
        </div>
      ) : (
        <div className="actions">
          <Link to={`/puntuar/${title.id}`} className="button button--primary">¡Ya la hemos visto!</Link>
        </div>
      )}

      <div className="actions">
        <Link to={`/editar/${title.id}`} className="button button--secondary">Editar datos</Link>
        <button type="button" className="button button--danger" onClick={() => setConfirming(true)}>
          Borrar
        </button>
      </div>

      {confirming && (
        <Dialog title="¿Borrar este título?" onClose={() => setConfirming(false)}>
          <p>Se borrará «{title.name}» con sus notas y reseñas. No se puede deshacer.</p>
          <div className="actions">
            <button type="button" className="button button--secondary" onClick={() => setConfirming(false)} autoFocus>
              Cancelar
            </button>
            <button type="button" className="button button--danger" onClick={remove}>Borrar</button>
          </div>
        </Dialog>
      )}
    </>
  )
}
