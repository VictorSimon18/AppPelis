import { DEFAULT_NAMES, PEOPLE, SCHEMA_VERSION, type Database, type StampKey, type Title } from '../types'
import { canonical, mergeDatabases } from './merge'
import { parseJson } from './schema'
import { StorageError, type TitleStore } from './TitleStore'

const KEY = 'apppelis:data'

const listeners = new Set<(local: boolean) => void>()
const notify = (local: boolean) => listeners.forEach((listener) => listener(local))

const emptyDatabase = (): Database => ({
  version: SCHEMA_VERSION,
  titles: [],
  settings: { people: { ...DEFAULT_NAMES }, updatedAt: '' },
  deletions: {},
})

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    throw new StorageError('El navegador no deja acceder al almacenamiento.')
  }
}

function read(): Database {
  const raw = readRaw()
  return raw === null ? emptyDatabase() : parseJson(raw)
}

function write(db: Database, local = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    throw new StorageError(
      'No se ha podido guardar: puede que no quede espacio. Prueba a quitar algún póster subido.',
    )
  }
  notify(local)
}

// randomUUID solo existe en contextos seguros (no al probar por http desde otro móvil).
const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

const DETAILS = ['name', 'type', 'status', 'watchedOn', 'platform', 'poster'] as const

/** Marca de todas las partes de un título como cambiadas en `date`. */
function stampAll(date: string): Title['stamps'] {
  const stamps: Title['stamps'] = { details: date }
  for (const person of PEOPLE) {
    stamps[`rating:${person}`] = date
    stamps[`review:${person}`] = date
  }
  return stamps
}

export const localStorageStore: TitleStore = {
  async getDatabase() {
    return read()
  },

  async add(input) {
    const db = read()
    const now = new Date().toISOString()
    const title: Title = {
      ...input,
      id: newId(),
      ratings: { simon: null, maria: null },
      reviews: { simon: '', maria: '' },
      createdAt: now,
      updatedAt: now,
      stamps: { details: now },
    }
    write({ ...db, titles: [...db.titles, title] })
    return title
  },

  async update(id, changes) {
    const db = read()
    const current = db.titles.find((title) => title.id === id)
    if (!current) throw new StorageError('Este título ya no existe.')

    const updated: Title = {
      ...current,
      ...changes,
      ratings: { ...current.ratings, ...changes.ratings },
      reviews: { ...current.reviews, ...changes.reviews },
    }

    // Solo se fecha lo que de verdad cambia.
    const now = new Date().toISOString()
    const changed: StampKey[] = []
    if (DETAILS.some((key) => updated[key] !== current[key])) changed.push('details')
    for (const person of PEOPLE) {
      if (updated.ratings[person] !== current.ratings[person]) changed.push(`rating:${person}`)
      if (updated.reviews[person] !== current.reviews[person]) changed.push(`review:${person}`)
    }
    if (changed.length === 0) return current

    updated.updatedAt = now
    updated.stamps = { ...current.stamps, ...Object.fromEntries(changed.map((key) => [key, now])) }
    write({ ...db, titles: db.titles.map((title) => (title.id === id ? updated : title)) })
    return updated
  },

  async remove(id) {
    const db = read()
    write({
      ...db,
      titles: db.titles.filter((title) => title.id !== id),
      deletions: { ...db.deletions, [id]: new Date().toISOString() },
    })
  },

  async setName(person, name) {
    const db = read()
    const value = name.trim() || DEFAULT_NAMES[person]
    if (db.settings.people[person] === value) return
    write({
      ...db,
      settings: {
        people: { ...db.settings.people, [person]: value },
        updatedAt: new Date().toISOString(),
      },
    })
  },

  async importBackup(backup, mode) {
    const now = new Date().toISOString()

    if (mode === 'replace') {
      // Lo que no esté en el archivo queda como borrado, y lo que esté, como recién
      // escrito: así el reemplazo también llega al otro móvil al sincronizar.
      let current: Database
      try {
        current = read()
      } catch {
        current = emptyDatabase() // datos dañados: el archivo los sustituye
      }
      const kept = new Set(backup.titles.map((title) => title.id))
      const deletions = { ...current.deletions }
      for (const title of current.titles) if (!kept.has(title.id)) deletions[title.id] = now
      for (const id of kept) delete deletions[id]
      write({
        version: SCHEMA_VERSION,
        titles: backup.titles.map((title) => ({ ...title, updatedAt: now, stamps: stampAll(now) })),
        settings: { people: backup.settings.people, updatedAt: now },
        deletions,
      })
      return
    }

    // Al combinar, los títulos del archivo que se habían borrado aquí se recuperan.
    const current = read()
    const revived = backup.titles.map((title) =>
      current.deletions[title.id] ? { ...title, updatedAt: now } : title,
    )
    write(mergeDatabases(current, { ...backup, titles: revived }))
  },

  async mergeRemote(remote) {
    // Sin ningún await entre leer y escribir: no se pisan ediciones en curso.
    const current = read()
    const merged = mergeDatabases(current, remote)
    if (canonical(merged) !== canonical(mergeDatabases(current, current))) write(merged, false)
    return merged
  },

  subscribe(listener) {
    listeners.add(listener)
    // Cambios hechos desde otra pestaña.
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) listener(false)
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  },

  async exportRaw() {
    return readRaw()
  },
}
