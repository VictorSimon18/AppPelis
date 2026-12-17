import { localStorageStore } from './localStorageStore'
import type { TitleStore } from './TitleStore'

/** Cambia aquí la implementación para usar otro backend. */
export const store: TitleStore = localStorageStore

export { parseJson } from './schema'
export { StorageError, type TitleStore } from './TitleStore'
