import { useState, type FormEvent } from 'react'
import { PageHeader } from '../components/PageHeader'
import { PosterField } from '../components/PosterField'
import { Segmented } from '../components/Segmented'
import { goBack, navigate } from '../hooks/useHashRoute'
import { todayISO } from '../lib/date'
import { store } from '../storage'
import type { NewTitle, Status, Title } from '../types'

const PLATFORMS = ['Netflix', 'Prime Video', 'Disney+', 'Max', 'Movistar Plus+', 'Filmin', 'Apple TV+', 'Cine', 'En casa']

interface Props {
  /** Si se pasa, se edita ese título; si no, se crea uno nuevo. */
  title?: Title
  initialStatus?: Status
}

export function FormView({ title, initialStatus = 'watched' }: Props) {
  const [form, setForm] = useState<NewTitle>(() => ({
    name: title?.name ?? '',
    type: title?.type ?? 'movie',
    status: title?.status ?? initialStatus,
    watchedOn: title?.watchedOn ?? todayISO(),
    platform: title?.platform ?? '',
    poster: title?.poster ?? '',
  }))
  const [initial] = useState(form)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof NewTitle>(key: K, value: NewTitle[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) return setError('Escribe el nombre del título.')

    const data: NewTitle = {
      ...form,
      name,
      platform: form.platform.trim(),
      watchedOn: form.status === 'watched' ? form.watchedOn || todayISO() : null,
    }

    setSaving(true)
    try {
      if (title) {
        // Solo los campos tocados, para no pisar lo que llegue del otro móvil.
        const touched = Object.entries(data).filter(([key]) => {
          const field = key as keyof NewTitle
          return form[field] !== initial[field] || (field === 'watchedOn' && form.status !== initial.status)
        })
        await store.update(title.id, Object.fromEntries(touched))
        goBack(`/titulo/${title.id}`)
      } else {
        const created = await store.add(data)
        // Lo ya visto abre su ficha para puntuarlo en el momento.
        if (created.status === 'watched') navigate(`/titulo/${created.id}`, { replace: true })
        else goBack('/pendientes')
      }
    } catch (cause) {
      setError((cause as Error).message)
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title={title ? 'Editar' : 'Añadir título'} back />
      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span>Nombre</span>
          <input
            value={form.name}
            onChange={(event) => set('name', event.target.value)}
            required
            autoFocus={!title}
            autoComplete="off"
            enterKeyHint="done"
          />
        </label>

        <Segmented
          legend="Tipo"
          name="type"
          value={form.type}
          options={[['movie', 'Película'], ['series', 'Serie']]}
          onChange={(value) => set('type', value)}
        />
        <Segmented
          legend="Estado"
          name="status"
          value={form.status}
          options={[['watched', 'Ya la vimos'], ['pending', 'Por ver']]}
          onChange={(value) => set('status', value)}
        />

        {form.status === 'watched' && (
          <label className="field">
            <span>Fecha en que la vimos</span>
            <input
              type="date"
              value={form.watchedOn ?? ''}
              onChange={(event) => set('watchedOn', event.target.value)}
              required
            />
          </label>
        )}

        <label className="field">
          <span>Plataforma o lugar (opcional)</span>
          <input
            value={form.platform}
            list="platforms"
            onChange={(event) => set('platform', event.target.value)}
          />
          <datalist id="platforms">
            {PLATFORMS.map((platform) => (
              <option key={platform} value={platform} />
            ))}
          </datalist>
        </label>

        <div className="field">
          <span>Póster (opcional)</span>
          <PosterField value={form.poster} name={form.name} onChange={(value) => set('poster', value)} />
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button button--primary" disabled={saving}>
          {title ? 'Guardar cambios' : 'Añadir'}
        </button>
      </form>
    </>
  )
}
