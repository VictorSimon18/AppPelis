import type { Database, NewTitle, Person, Title, TitleChanges } from '../types'

/**
 * Contrato de acceso a datos. La UI solo conoce esta interfaz: para sincronizar
 * entre móviles basta con escribir otra implementación (Firebase, Supabase…)
 * y exportarla desde storage/index.ts.
 */
export interface TitleStore {
  getDatabase(): Promise<Database>
  add(input: NewTitle): Promise<Title>
  update(id: string, changes: TitleChanges): Promise<Title>
  remove(id: string): Promise<void>
  setName(person: Person, name: string): Promise<void>
  /** Importa una copia de seguridad: combinándola con lo que hay o sustituyéndolo. */
  importBackup(backup: Database, mode: 'merge' | 'replace'): Promise<void>
  /** Fusiona lo que llega de otro móvil y devuelve el resultado. */
  mergeRemote(remote: Database): Promise<Database>
  /** Avisa cuando los datos cambian; `local` indica que el cambio se hizo aquí. */
  subscribe(listener: (local: boolean) => void): () => void
  /** Contenido tal cual está guardado, para rescatarlo si no se puede leer. */
  exportRaw(): Promise<string | null>
}

/** Error con un mensaje pensado para enseñarlo en pantalla. */
export class StorageError extends Error {}
