import { useState, type FormEvent } from 'react'
import { PageHeader } from '../components/PageHeader'
import { StarInput } from '../components/StarInput'
import { navigate } from '../hooks/useHashRoute'
import { todayISO } from '../lib/date'
import { store } from '../storage'
import { PEOPLE, PERSON_NAMES, type Title } from '../types'

/** Pasa un título de «Por ver» a vistos, con fecha, notas y reseñas. */
export function RateView({ title }: { title: Title }) {
  const [watchedOn, setWatchedOn] = useState(todayISO)
  const [ratings, setRatings] = useState(title.ratings)
  const [reviews, setReviews] = useState(title.reviews)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    try {
      await store.update(title.id, { status: 'watched', watchedOn, ratings, reviews })
      navigate(`/titulo/${title.id}`, { replace: true })
    } catch (cause) {
      setError((cause as Error).message)
    }
  }

  return (
    <>
      <PageHeader title={title.name} back />
      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span>Fecha en que la vimos</span>
          <input type="date" value={watchedOn} onChange={(event) => setWatchedOn(event.target.value)} required />
        </label>

        {PEOPLE.map((person) => (
          <section key={person} className="panel stack">
            <h2>{PERSON_NAMES[person]}</h2>
            <StarInput
              label={`Nota de ${PERSON_NAMES[person]}`}
              value={ratings[person]}
              onChange={(value) => setRatings((current) => ({ ...current, [person]: value }))}
            />
            <label className="field">
              <span>Reseña de {PERSON_NAMES[person]} (opcional)</span>
              <textarea
                rows={3}
                value={reviews[person]}
                onChange={(event) => setReviews((current) => ({ ...current, [person]: event.target.value }))}
              />
            </label>
          </section>
        ))}

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button button--primary">Guardar como vista</button>
      </form>
    </>
  )
}
