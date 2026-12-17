/**
 * Fusión de dos bases de datos (este móvil y la copia de fuera). Funciones puras.
 *
 * - Un título que solo está en un lado se conserva.
 * - Si está en los dos, se decide por partes: datos generales, cada nota y cada
 *   reseña. En cada parte gana la fecha más reciente.
 * - Un borrado gana si es posterior al último cambio del título.
 * - El resultado es el mismo sea cual sea el orden de los argumentos.
 */
import type { Database, StampKey, Title } from '../types.ts'

const TOMBSTONE_DAYS = 90

/** JSON con las claves ordenadas, para comparar contenidos. */
export function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)))
      : item,
  )
}

const later = (a: string, b: string) => (a > b ? a : b)

/** Elige entre dos versiones de una parte; en empate, de forma estable. */
function pick<T>(a: T, aAt: string, b: T, bAt: string): T {
  if (aAt !== bAt) return aAt > bAt ? a : b
  return canonical(a) >= canonical(b) ? a : b
}

const details = ({ name, type, status, watchedOn, platform, poster }: Title) => ({
  name,
  type,
  status,
  watchedOn,
  platform,
  poster,
})

function mergeTitle(a: Title, b: Title): Title {
  const at = (title: Title, key: StampKey) => title.stamps[key] ?? ''
  const part = <T>(key: StampKey, read: (title: Title) => T) =>
    pick(read(a), at(a, key), read(b), at(b, key))

  const stamps: Title['stamps'] = { ...a.stamps }
  for (const key of Object.keys(b.stamps) as StampKey[]) {
    stamps[key] = later(at(a, key), at(b, key))
  }

  return {
    ...part('details', details),
    id: a.id,
    ratings: {
      simon: part('rating:simon', (title) => title.ratings.simon),
      maria: part('rating:maria', (title) => title.ratings.maria),
    },
    reviews: {
      simon: part('review:simon', (title) => title.reviews.simon),
      maria: part('review:maria', (title) => title.reviews.maria),
    },
    createdAt: a.createdAt < b.createdAt ? a.createdAt : b.createdAt,
    updatedAt: later(a.updatedAt, b.updatedAt),
    stamps,
  }
}

export function mergeDatabases(a: Database, b: Database, now = Date.now()): Database {
  const deletions = { ...a.deletions }
  for (const [id, date] of Object.entries(b.deletions)) deletions[id] = later(date, deletions[id] ?? '')

  const byId = new Map<string, Title>()
  for (const title of [...a.titles, ...b.titles]) {
    const existing = byId.get(title.id)
    byId.set(title.id, existing ? mergeTitle(existing, title) : title)
  }

  const titles: Title[] = []
  for (const title of byId.values()) {
    const deletedAt = deletions[title.id]
    if (deletedAt && deletedAt >= title.updatedAt) continue
    delete deletions[title.id]
    titles.push(title)
  }
  titles.sort((x, y) => (x.id < y.id ? -1 : 1))

  const limit = new Date(now - TOMBSTONE_DAYS * 864e5).toISOString()
  for (const [id, date] of Object.entries(deletions)) if (date < limit) delete deletions[id]

  return {
    version: Math.max(a.version, b.version),
    titles,
    settings: pick(a.settings, a.settings.updatedAt, b.settings, b.settings.updatedAt),
    deletions,
  }
}
