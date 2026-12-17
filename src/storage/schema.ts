import { DEFAULT_NAMES, PEOPLE, SCHEMA_VERSION, type Database, type Settings, type Title } from '../types'
import { StorageError } from './TitleStore'

type Json = Record<string, unknown>

/** migrations[n] convierte datos de la versión n a la n + 1. */
const migrations: Record<number, (data: Json) => Json> = {
  // La 2 añade ajustes, borrados y una fecha por cada parte de un título.
  1: (data) => ({
    ...data,
    settings: { people: DEFAULT_NAMES, updatedAt: '' },
    deletions: {},
    titles: (data.titles as unknown[]).map((title) => {
      if (!isObject(title)) return title
      const at = text(title.updatedAt) || text(title.createdAt)
      const ratings = isObject(title.ratings) ? title.ratings : {}
      const reviews = isObject(title.reviews) ? title.reviews : {}
      const stamps: Json = { details: at }
      for (const person of PEOPLE) {
        if (ratings[person]) stamps[`rating:${person}`] = at
        if (reviews[person]) stamps[`review:${person}`] = at
      }
      return { ...title, stamps }
    }),
  }),
}

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const text = (value: unknown) => (typeof value === 'string' ? value : '')

const rating = (value: unknown) =>
  typeof value === 'number' && value >= 0.5 && value <= 5 ? Math.round(value * 2) / 2 : null

const date = (value: unknown) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null

export const isSafePoster = (value: string) => /^(https?:\/\/|data:image\/)/i.test(value)

const textMap = (value: unknown): Record<string, string> =>
  Object.fromEntries(
    Object.entries(isObject(value) ? value : {}).filter(([, item]) => typeof item === 'string'),
  ) as Record<string, string>

function parseSettings(value: unknown): Settings {
  const settings = isObject(value) ? value : {}
  const people = isObject(settings.people) ? settings.people : {}
  return {
    people: {
      simon: text(people.simon).trim() || DEFAULT_NAMES.simon,
      maria: text(people.maria).trim() || DEFAULT_NAMES.maria,
    },
    updatedAt: text(settings.updatedAt),
  }
}

function parseTitle(value: unknown): Title {
  if (!isObject(value) || !text(value.id) || !text(value.name).trim()) {
    throw new StorageError('Hay un título sin nombre o sin identificador.')
  }
  const ratings = isObject(value.ratings) ? value.ratings : {}
  const reviews = isObject(value.reviews) ? value.reviews : {}
  const createdAt = text(value.createdAt) || new Date().toISOString()
  const poster = text(value.poster)

  return {
    id: text(value.id),
    name: text(value.name).trim(),
    type: value.type === 'series' ? 'series' : 'movie',
    status: value.status === 'pending' ? 'pending' : 'watched',
    watchedOn: date(value.watchedOn),
    platform: text(value.platform),
    poster: isSafePoster(poster) ? poster : '',
    ratings: { simon: rating(ratings.simon), maria: rating(ratings.maria) },
    reviews: { simon: text(reviews.simon), maria: text(reviews.maria) },
    createdAt,
    updatedAt: text(value.updatedAt) || createdAt,
    stamps: textMap(value.stamps),
  }
}

/** Valida y migra datos leídos del almacenamiento o de una copia de seguridad. */
export function parseDatabase(raw: unknown): Database {
  if (!isObject(raw) || typeof raw.version !== 'number' || !Array.isArray(raw.titles)) {
    throw new StorageError('El contenido no tiene el formato de AppPelis.')
  }
  if (raw.version > SCHEMA_VERSION) {
    throw new StorageError('Estos datos son de una versión más nueva de AppPelis. Recarga la app.')
  }

  let data: Json = raw
  for (let version = raw.version; version < SCHEMA_VERSION; version++) {
    const migrate = migrations[version]
    if (!migrate) throw new StorageError(`No sé convertir datos de la versión ${version}.`)
    data = migrate(data)
  }

  return {
    version: SCHEMA_VERSION,
    titles: (data.titles as unknown[]).map(parseTitle),
    settings: parseSettings(data.settings),
    deletions: textMap(data.deletions),
  }
}

export function parseJson(json: string): Database {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new StorageError('El contenido no es un JSON válido.')
  }
  return parseDatabase(raw)
}
