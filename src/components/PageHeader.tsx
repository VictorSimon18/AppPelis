import { goBack } from '../hooks/useHashRoute'
import { Icon } from './Icon'

export function PageHeader({ title, back }: { title: string; back?: boolean }) {
  return (
    <header className="page-header">
      {back && (
        <button type="button" className="button button--icon" onClick={() => goBack()} aria-label="Volver">
          <Icon name="back" />
        </button>
      )}
      <h1>{title}</h1>
    </header>
  )
}
