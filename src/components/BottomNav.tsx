import { Icon, type IconName } from './Icon'
import { Link } from './Link'

const tabs: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Vistos', icon: 'film' },
  { to: '/pendientes', label: 'Por ver', icon: 'bookmark' },
  { to: '/resumen', label: 'Resumen', icon: 'chart' },
  { to: '/ajustes', label: 'Ajustes', icon: 'settings' },
]

export function BottomNav({ path }: { path: string }) {
  const items = tabs.map((tab) => (
    <Link
      key={tab.to}
      to={tab.to}
      replace
      className="nav__item"
      aria-current={path === tab.to ? 'page' : undefined}
    >
      <Icon name={tab.icon} />
      {tab.label}
    </Link>
  ))

  return (
    <nav className="nav" aria-label="Secciones">
      {items.slice(0, 2)}
      <Link
        to={path === '/pendientes' ? '/nuevo/pendiente' : '/nuevo'}
        className="nav__add"
        aria-label="Añadir título"
      >
        <Icon name="plus" />
      </Link>
      {items.slice(2)}
    </nav>
  )
}
