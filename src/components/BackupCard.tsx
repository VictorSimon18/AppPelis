import { useState, type ChangeEvent } from 'react'
import { Dialog } from './Dialog'
import { saveJsonFile } from '../lib/download'
import { parseJson, store } from '../storage'
import type { Database } from '../types'

interface Props {
  /** Mensaje si los datos guardados no se pueden leer. */
  loadError: string | null
}

export function BackupCard({ loadError }: Props) {
  const [incoming, setIncoming] = useState<Database | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleExport() {
    // Con datos ilegibles se guarda el contenido en bruto para poder rescatarlo.
    const content = loadError
      ? await store.exportRaw()
      : JSON.stringify(await store.getDatabase(), null, 2)
    if (content !== null) await saveJsonFile(content)
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setMessage('')
    setError('')
    try {
      setIncoming(parseJson(await file.text()))
    } catch (cause) {
      setError(`No se ha importado nada. ${(cause as Error).message}`)
    }
    input.value = ''
  }

  async function importAs(mode: 'merge' | 'replace') {
    const data = incoming!
    setIncoming(null)
    try {
      await store.importBackup(data, mode)
      setMessage(`Copia importada. Títulos en el archivo: ${data.titles.length}.`)
    } catch (cause) {
      setError((cause as Error).message)
    }
  }

  return (
    <>
      <section className="panel stack">
        <h2>Copia de seguridad</h2>
        {loadError && (
          <p className="error" role="alert">
            {loadError} Exporta una copia antes de tocar nada.
          </p>
        )}
          <p>Guarda todo en un archivo JSON (sin token ni contraseña). Si se borran los datos del navegador, es vuestro salvavidas.</p>
          <button type="button" className="button button--primary" onClick={handleExport}>
            Exportar copia
          </button>
          <label className="button button--secondary file-button">
            Importar copia
            <input type="file" accept=".json,application/json" className="visually-hidden" onChange={handleFile} />
          </label>
        <p role="status">{message}</p>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      {incoming && (
        <Dialog title="Importar copia" onClose={() => setIncoming(null)}>
          <p>Títulos en el archivo: {incoming.titles.length}. ¿Cómo los importamos?</p>
          <div className="stack">
            {!loadError && (
              <button type="button" className="button button--primary" onClick={() => importAs('merge')}>
                Combinar con lo que hay
              </button>
            )}
            <button type="button" className="button button--danger" onClick={() => importAs('replace')}>
              Reemplazar todo (borra lo actual)
            </button>
            <button type="button" className="button button--secondary" onClick={() => setIncoming(null)} autoFocus>
              Cancelar
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
