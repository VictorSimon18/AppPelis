import { useState, type ReactNode } from 'react'
import { BottomNav } from './components/BottomNav'
import { EmptyState } from './components/EmptyState'
import { Link } from './components/Link'
import { useHashRoute } from './hooks/useHashRoute'
import { useTitles } from './hooks/useTitles'
import { DEFAULT_FILTERS } from './lib/filter'
import type { Title } from './types'
import { BackupView } from './views/BackupView'
import { DetailView } from './views/DetailView'
import { FormView } from './views/FormView'
import { ListView } from './views/ListView'
import { RateView } from './views/RateView'
import { StatsView } from './views/StatsView'

const TABS = ['/', '/pendientes', '/resumen', '/copia']

export function App() {
  const path = useHashRoute()
  const { titles, loading, error } = useTitles()
  // Aquí arriba para que la búsqueda se conserve al entrar en una ficha y volver.
  const [watchedFilters, setWatchedFilters] = useState(DEFAULT_FILTERS)
  const [pendingFilters, setPendingFilters] = useState(DEFAULT_FILTERS)

  const [, section = '', id = ''] = path.split('/')

  function withTitle(render: (title: Title) => ReactNode) {
    const title = titles.find((candidate) => candidate.id === id)
    if (title) return render(title)
    return (
      <EmptyState icon="film" title="No encuentro ese título">
        <Link to="/" replace className="button button--primary">Ir al inicio</Link>
      </EmptyState>
    )
  }

  function renderView() {
    if (loading) return null
    if (error || section === 'copia') return <BackupView titles={titles} loadError={error} />

    switch (section) {
      case 'pendientes':
        return (
          <ListView titles={titles} status="pending" filters={pendingFilters} onFiltersChange={setPendingFilters} />
        )
      case 'resumen':
        return <StatsView titles={titles} />
      case 'nuevo':
        return <FormView key={path} initialStatus={id === 'pendiente' ? 'pending' : 'watched'} />
      case 'titulo':
        return withTitle((title) => <DetailView key={title.id} title={title} />)
      case 'editar':
        return withTitle((title) => <FormView key={title.id} title={title} />)
      case 'puntuar':
        return withTitle((title) => <RateView key={title.id} title={title} />)
      default:
        return (
          <ListView titles={titles} status="watched" filters={watchedFilters} onFiltersChange={setWatchedFilters} />
        )
    }
  }

  return (
    <>
      <main className="page" key={path}>{renderView()}</main>
      {TABS.includes(path) && <BottomNav path={path} />}
    </>
  )
}
