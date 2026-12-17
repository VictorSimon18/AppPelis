import { useState } from 'react'
import { syncStatusText, useSync } from '../hooks/useSync'
import { disconnect, syncNow } from '../sync/sync'
import { Dialog } from './Dialog'
import { SyncSetup } from './SyncSetup'

function SecondPhone() {
  return (
    <details>
      <summary>¿Cómo se configura el otro móvil?</summary>
      <ol className="steps">
        <li>En el iPhone: Safari → Compartir → <strong>Añadir a pantalla de inicio</strong>, y abre la app.</li>
        <li>Ve a <strong>Ajustes → Configurar sincronización</strong>.</li>
        <li>
          Usa <strong>el mismo token</strong> (guardadlo en el gestor de contraseñas; si se pierde, crea otro
          en la misma cuenta de GitHub) y <strong>la misma contraseña</strong>.
        </li>
        <li>Pulsa <strong>Conectar</strong>. Lo que hubiera en ese móvil se junta con lo de la nube.</li>
      </ol>
    </details>
  )
}

export function SyncCard() {
  const sync = useSync()
  const [dialog, setDialog] = useState<'setup' | 'disconnect' | null>(null)
  const [message, setMessage] = useState('')
  const close = () => setDialog(null)

  return (
    <section className="panel stack">
      <h2>Sincronización entre móviles</h2>

      {sync.configured ? (
        <>
          <p role="status" className={sync.status === 'error' ? 'error' : undefined}>
            {syncStatusText(sync)}
          </p>
          <button
            type="button"
            className="button button--primary"
            onClick={() => syncNow()}
            disabled={sync.status === 'syncing'}
          >
            Sincronizar ahora
          </button>
          <button type="button" className="button button--danger" onClick={() => setDialog('disconnect')}>
            Desconectar
          </button>
          <a className="button button--text" href={`https://gist.github.com/${sync.gistId}`} target="_blank" rel="noopener">
            Ver el archivo en GitHub
          </a>
        </>
      ) : (
        <>
          <p>
            Para tener la misma lista los dos. Se guarda <strong>cifrada</strong> con una contraseña que solo
            vosotros conocéis, en un Gist secreto de GitHub.
          </p>
          <button type="button" className="button button--primary" onClick={() => setDialog('setup')}>
            Configurar sincronización
          </button>
        </>
      )}

      {message && <p role="status">{message}</p>}
      <SecondPhone />

      {dialog === 'setup' && (
        <SyncSetup
          onClose={close}
          onConnected={(text) => {
            setMessage(text)
            close()
          }}
        />
      )}
      {dialog === 'disconnect' && (
        <Dialog title="¿Desconectar este móvil?" onClose={close}>
          <p>Dejará de sincronizarse. Los datos se quedan aquí y en GitHub, y puedes volver a conectarlo.</p>
          <div className="actions">
            <button type="button" className="button button--secondary" onClick={close} autoFocus>Cancelar</button>
            <button
              type="button"
              className="button button--danger"
              onClick={() => {
                disconnect()
                setMessage('')
                close()
              }}
            >
              Desconectar
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
