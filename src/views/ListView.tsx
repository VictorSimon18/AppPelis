import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icon'
import { PageHeader } from '../components/PageHeader'
import { Segmented } from '../components/Segmented'
import { TitleCard } from '../components/TitleCard'
import { filterTitles, type Filters, type SortKey } from '../lib/filter'
import type { Status, Title } from '../types'

interface Props {
  titles: Title[]
  status: Status
  filters: Filters
  onFiltersChange: (filters: Filters) => void
}

const copy = {
  watched: {
    heading: 'Nuestras pelis',
    emptyTitle: 'Aquí empieza nuestra historia',
    emptyText: 'Añade la primera película o serie que hayáis visto juntos con el botón +.',
  },
  pending: {
    heading: 'Por ver',
    emptyTitle: 'Planes de sofá y manta',
    emptyText: 'Apunta aquí lo que os apetece ver juntos con el botón +.',
  },
}

export function ListView({ titles, status, filters, onFiltersChange }: Props) {
  const inList = titles.filter((title) => title.status === status)
  // En «Por ver» no hay notas por las que ordenar.
  const sort = status === 'pending' && filters.sort === 'rating' ? 'date' : filters.sort
  const visible = filterTitles(inList, { ...filters, sort })
  const set = (changes: Partial<Filters>) => onFiltersChange({ ...filters, ...changes })
  const { heading, emptyTitle, emptyText } = copy[status]

  return (
    <>
      <PageHeader title={heading} />
      {inList.length === 0 ? (
        <EmptyState title={emptyTitle}>
          <p>{emptyText}</p>
        </EmptyState>
      ) : (
        <>
          <div className="filters">
            <label className="search">
              <Icon name="search" />
              <input
                type="search"
                value={filters.query}
                onChange={(event) => set({ query: event.target.value })}
                placeholder="Buscar…"
                aria-label="Buscar por nombre, plataforma o reseña"
              />
            </label>
            <Segmented
              legend="Filtrar por tipo"
              name="filter-type"
              value={filters.type}
              options={[['all', 'Todo'], ['movie', 'Películas'], ['series', 'Series']]}
              onChange={(type) => set({ type })}
            />
            <label className="sort">
              <span>Ordenar por</span>
              <select value={sort} onChange={(event) => set({ sort: event.target.value as SortKey })}>
                <option value="date">{status === 'watched' ? 'Fecha' : 'Añadido'}</option>
                {status === 'watched' && <option value="rating">Puntuación media</option>}
                <option value="name">Nombre</option>
              </select>
            </label>
          </div>

          <p className="visually-hidden" role="status">{visible.length} resultados</p>
          {visible.length === 0 ? (
            <EmptyState icon="search" title="Nada por aquí">
              <p>Ningún título coincide con la búsqueda.</p>
            </EmptyState>
          ) : (
            <ul className="cards">
              {visible.map((title) => (
                <TitleCard key={title.id} title={title} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
