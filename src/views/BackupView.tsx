import { useState, type ChangeEvent } from 'react'
import { Dialog } from '../components/Dialog'
import { PageHeader } from '../components/PageHeader'
import { saveJsonFile } from '../lib/download'
import { parseJson, store } from '../storage'
import { SCHEMA_VERSION, type Title } from '../types'

interface Props {
  titles: Title[]
  /** Mensaje si los datos guardados no se pueden leer. */
  loadError: string | null
}

export function BackupView({ titles, loadError }: Props) {
  const [incoming, setIncoming] = useState<Title[] | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleExport() {
    // Con datos ilegibles se guarda el contenido en bruto para poder rescatarlo.
    const content = loadError
      ? await store.exportRaw()
      : JSON.stringify({ version: SCHEMA_VERSION, titles }, null, 2)
    if (content !== null) await saveJsonFile(content)
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setMessage('')
    setError('')
    try {
      setIncoming(parseJson(await file.text()).titles)
    } catch (cause) {
      setError(`No se ha importado nada. ${(cause as Error).message}`)
    }
    input.value = ''
  }

  async function importAs(mode: 'merge' | 'replace') {
    const data = incoming!
    setIncoming(null)
    try {
      await store.importAll(data, mode)
      setMessage(`Copia importada. Títulos en el archivo: ${data.length}.`)
    } catch (cause) {
      setError((cause as Error).message)
    }
  }

  return (
    <>
      <PageHeader title="Copia de seguridad" />
      <div className="stack">
        {loadError && (
          <p className="error" role="alert">
            {loadError} Exporta una copia antes de tocar nada.
          </p>
        )}
        <section className="panel stack">
          <h2>Exportar</h2>
          <p>Guarda todo en un archivo JSON. Hacedlo de vez en cuando: si se borran los datos del navegador, es vuestro salvavidas.</p>
          <button type="button" className="button button--primary" onClick={handleExport}>
            Exportar copia
          </button>
        </section>
        <section className="panel stack">
          <h2>Importar</h2>
          <p>Recupera una copia o trae lo que haya en el otro móvil.</p>
          <label className="button button--secondary file-button">
            Elegir archivo
            <input type="file" accept=".json,application/json" className="visually-hidden" onChange={handleFile} />
          </label>
        </section>
        <p role="status">{message}</p>
        {error && <p className="error" role="alert">{error}</p>}
      </div>

      {incoming && (
        <Dialog title="Importar copia" onClose={() => setIncoming(null)}>
          <p>Títulos en el archivo: {incoming.length}. ¿Cómo los importamos?</p>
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
