import type { MediaType, Title } from '../types'
import { averageRating } from './ratings'

export type SortKey = 'date' | 'rating' | 'name'

export interface Filters {
  query: string
  type: MediaType | 'all'
  sort: SortKey
}

export const DEFAULT_FILTERS: Filters = { query: '', type: 'all', sort: 'date' }

// Sin tildes ni mayúsculas, para que «amelie» encuentre «Amélie».
const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')

// Lo visto sin fecha recordada queda al final; en «Por ver» cuenta cuándo se apuntó.
const dateOf = (title: Title) =>
  title.status === 'watched' ? (title.watchedOn ?? '') : title.createdAt.slice(0, 10)

const byName = (a: Title, b: Title) => a.name.localeCompare(b.name, 'es', { numeric: true })

const byDate = (a: Title, b: Title) =>
  dateOf(b).localeCompare(dateOf(a)) || b.createdAt.localeCompare(a.createdAt)

const comparators: Record<SortKey, (a: Title, b: Title) => number> = {
  date: byDate,
  name: byName,
  rating: (a, b) => (averageRating(b) ?? -1) - (averageRating(a) ?? -1) || byDate(a, b),
}

export function filterTitles(titles: Title[], { query, type, sort }: Filters): Title[] {
  const needle = normalize(query.trim())
  return titles
    .filter((title) => type === 'all' || title.type === type)
    .filter(
      (title) =>
        !needle ||
        normalize(
          [title.name, title.platform, title.reviews.simon, title.reviews.maria].join(' '),
        ).includes(needle),
    )
    .sort(comparators[sort])
}
