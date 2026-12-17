import { useState, type FormEvent } from 'react'
import { connect } from '../sync/sync'
import { Dialog } from './Dialog'

const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=gist&description=AppPelis'

interface Props {
  onClose: () => void
  onConnected: (message: string) => void
}

export function SyncSetup({ onClose, onConnected }: Props) {
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await connect(token, password)
      onConnected(
        result === 'created'
          ? 'Sincronización activada: los datos ya están en GitHub, cifrados.'
          : 'Conectado: lo de la nube y lo de este móvil ya están juntos.',
      )
    } catch (cause) {
      setError((cause as Error).message || 'No se pudo conectar.')
      setBusy(false)
    }
  }

  return (
    <Dialog title="Configurar sincronización" onClose={onClose}>
      <ol className="steps">
        <li>
          Crea un token en GitHub (una sola vez, para los dos móviles) desde{' '}
          <a href={TOKEN_URL} target="_blank" rel="noopener">este enlace</a>: ya viene marcado solo el
          permiso <strong>gist</strong>. Elige la caducidad, pulsa <strong>Generate token</strong> y copia
          el código que empieza por <code>ghp_</code>.
        </li>
        <li>
          Pégalo aquí y elegid una contraseña de cifrado. En el otro móvil, <strong>el mismo token y la
          misma contraseña</strong>.
        </li>
      </ol>
      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span>Token de GitHub</span>
          <input
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="ghp_…"
            required
          />
        </label>
        <label className="field">
          <span>Contraseña de cifrado (mínimo 8 caracteres)</span>
          <input
            type={show ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            autoCapitalize="off"
            minLength={8}
            required
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
          Mostrar contraseña
        </label>
        <small className="field__hint">
          Apuntadla en un lugar seguro: sin ella, lo guardado en GitHub no se puede descifrar.
        </small>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button button--primary" disabled={busy}>
          {busy ? 'Conectando…' : 'Conectar'}
        </button>
        <button type="button" className="button button--secondary" onClick={onClose}>Cancelar</button>
      </form>
    </Dialog>
  )
}
