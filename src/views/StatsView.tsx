import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { Stars } from '../components/Stars'
import { TitleCard } from '../components/TitleCard'
import { formatRating } from '../lib/ratings'
import { computeStats } from '../lib/stats'
import type { Title } from '../types'

export function StatsView({ titles }: { titles: Title[] }) {
  const { total, movies, series, pending, average, best, divisive } = computeStats(titles)

  return (
    <>
      <PageHeader title="Resumen" />
      {total === 0 ? (
        <EmptyState icon="chart" title="Todavía sin números">
          <p>Cuando veáis algo juntos, aquí aparecerá vuestro resumen.</p>
        </EmptyState>
      ) : (
        <div className="stack">
          <dl className="stats">
            <div className="panel">
              <dt>Vistos juntos</dt>
              <dd>{total}</dd>
              <dd className="card__meta">Películas: {movies} · Series: {series}</dd>
            </div>
            <div className="panel">
              <dt>Nota media</dt>
              <dd>{average === null ? '–' : formatRating(average)}</dd>
              <dd><Stars value={average} /></dd>
            </div>
          </dl>
          <p className="card__meta">En «Por ver»: {pending}</p>

          {best && (
            <section className="stack">
              <h2>La mejor valorada</h2>
              <ul className="cards"><TitleCard title={best.title} /></ul>
            </section>
          )}

          {divisive && (
            <section className="stack">
              <h2>La que más nos ha dividido</h2>
              {divisive.score === 0 ? (
                <p>De momento coincidís en todo. Qué bonito (y qué sospechoso).</p>
              ) : (
                <>
                  <p className="card__meta">
                    Diferencia entre vuestras notas: {formatRating(divisive.score)}
                  </p>
                  <ul className="cards"><TitleCard title={divisive.title} /></ul>
                </>
              )}
            </section>
          )}
        </div>
      )}
    </>
  )
}
