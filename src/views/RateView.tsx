import { useState, type FormEvent } from 'react'
import { PageHeader } from '../components/PageHeader'
import { StarInput } from '../components/StarInput'
import { navigate } from '../hooks/useHashRoute'
import { usePeople } from '../hooks/usePeople'
import { todayISO } from '../lib/date'
import { store } from '../storage'
import type { Title } from '../types'

/** Pasa un título de «Por ver» a vistos, con fecha, notas y reseñas. */
export function RateView({ title }: { title: Title }) {
  const [watchedOn, setWatchedOn] = useState(todayISO)
  const { names, order } = usePeople()
  // Solo lo que se toca aquí: lo demás puede haber llegado del otro móvil mientras tanto.
  const [ratings, setRatings] = useState<Partial<Title['ratings']>>({})
  const [reviews, setReviews] = useState<Partial<Title['reviews']>>({})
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

        {order.map((person) => (
          <section key={person} className="panel stack">
            <h2>{names[person]}</h2>
            <StarInput
              label={`Nota de ${names[person]}`}
              value={ratings[person] !== undefined ? ratings[person] : title.ratings[person]}
              onChange={(value) => setRatings((current) => ({ ...current, [person]: value }))}
            />
            <label className="field">
              <span>Reseña de {names[person]} (opcional)</span>
              <textarea
                rows={3}
                value={reviews[person] ?? title.reviews[person]}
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
