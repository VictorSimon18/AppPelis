import { useState, type ChangeEvent } from 'react'
import { fileToPoster } from '../lib/image'
import { Poster } from './Poster'

interface Props {
  value: string
  name: string
  onChange: (value: string) => void
}

export function PosterField({ value, name, onChange }: Props) {
  const [error, setError] = useState('')
  const uploaded = value.startsWith('data:')

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setError('')
    try {
      onChange(await fileToPoster(file))
    } catch (cause) {
      setError((cause as Error).message)
    }
    input.value = ''
  }

  return (
    <div className="poster-field">
      <Poster src={value} name={name} />
      <div className="poster-field__controls">
        <label className="button button--secondary file-button">
          Subir imagen
          <input type="file" accept="image/*" className="visually-hidden" onChange={handleFile} />
        </label>
        {uploaded ? (
          <small className="field__hint">Imagen subida desde el dispositivo.</small>
        ) : (
          <input
            type="url"
            value={value}
            aria-label="Dirección del póster"
            placeholder="o pega una URL https://…"
            pattern="https?://.*"
            title="Una dirección que empiece por http:// o https://"
            onChange={(event) => onChange(event.target.value.trim())}
          />
        )}
        {value && (
          <button type="button" className="button button--text" onClick={() => onChange('')}>
            Quitar póster
          </button>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
  )
}
