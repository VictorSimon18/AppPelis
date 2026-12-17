import { goBack } from '../hooks/useHashRoute'
import { syncStatusText, useSync } from '../hooks/useSync'
import { Icon } from './Icon'
import { Link } from './Link'

function SyncPill() {
  const sync = useSync()
  if (!sync.configured) return null
  const tone = sync.status === 'error' || sync.status === 'offline' ? 'alert' : sync.pending ? 'pending' : 'ok'
  return (
    <Link to="/ajustes" className={`sync-pill sync-pill--${tone}`} aria-label={syncStatusText(sync)}>
      <span aria-hidden="true" />
    </Link>
  )
}

export function PageHeader({ title, back }: { title: string; back?: boolean }) {
  return (
    <header className="page-header">
      {back && (
        <button type="button" className="button button--icon" onClick={() => goBack()} aria-label="Volver">
          <Icon name="back" />
        </button>
      )}
      <h1>{title}</h1>
      <SyncPill />
    </header>
  )
}
