import type { NewTitle, Title, TitleChanges } from '../types'

/**
 * Contrato de acceso a datos. La UI solo conoce esta interfaz: para sincronizar
 * entre móviles basta con escribir otra implementación (Firebase, Supabase…)
 * y exportarla desde storage/index.ts.
 */
export interface TitleStore {
  getAll(): Promise<Title[]>
  add(input: NewTitle): Promise<Title>
  update(id: string, changes: TitleChanges): Promise<Title>
  remove(id: string): Promise<void>
  /** Importa una copia de seguridad: combinándola con lo que hay o sustituyéndolo. */
  importAll(titles: Title[], mode: 'merge' | 'replace'): Promise<void>
  /** Avisa cuando los datos cambian. Devuelve la función para dejar de escuchar. */
  subscribe(listener: () => void): () => void
  /** Contenido tal cual está guardado, para rescatarlo si no se puede leer. */
  exportRaw(): Promise<string | null>
}

/** Error con un mensaje pensado para enseñarlo en pantalla. */
export class StorageError extends Error {}
