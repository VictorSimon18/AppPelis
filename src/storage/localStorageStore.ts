import { SCHEMA_VERSION, type Database, type Title } from '../types'
import { mergeTitles } from './merge'
import { parseJson } from './schema'
import { StorageError, type TitleStore } from './TitleStore'

const KEY = 'apppelis:data'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    throw new StorageError('El navegador no deja acceder al almacenamiento.')
  }
}

function read(): Database {
  const raw = readRaw()
  return raw === null ? { version: SCHEMA_VERSION, titles: [] } : parseJson(raw)
}

function write(titles: Title[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: SCHEMA_VERSION, titles }))
  } catch {
    throw new StorageError(
      'No se ha podido guardar: puede que no quede espacio. Prueba a quitar algún póster subido.',
    )
  }
  notify()
}

// randomUUID solo existe en contextos seguros (no al probar por http desde otro móvil).
const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const localStorageStore: TitleStore = {
  async getAll() {
    return read().titles
  },

  async add(input) {
    const now = new Date().toISOString()
    const title: Title = {
      ...input,
      id: newId(),
      ratings: { simon: null, maria: null },
      reviews: { simon: '', maria: '' },
      createdAt: now,
      updatedAt: now,
    }
    write([...read().titles, title])
    return title
  },

  async update(id, changes) {
    const { titles } = read()
    const current = titles.find((title) => title.id === id)
    if (!current) throw new StorageError('Este título ya no existe.')

    const updated: Title = {
      ...current,
      ...changes,
      ratings: { ...current.ratings, ...changes.ratings },
      reviews: { ...current.reviews, ...changes.reviews },
      updatedAt: new Date().toISOString(),
    }
    write(titles.map((title) => (title.id === id ? updated : title)))
    return updated
  },

  async remove(id) {
    write(read().titles.filter((title) => title.id !== id))
  },

  async importAll(incoming, mode) {
    // Al reemplazar no se lee lo anterior: permite recuperarse de datos dañados.
    write(mode === 'replace' ? incoming : mergeTitles(read().titles, incoming))
  },

  subscribe(listener) {
    listeners.add(listener)
    // Cambios hechos desde otra pestaña.
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) listener()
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
