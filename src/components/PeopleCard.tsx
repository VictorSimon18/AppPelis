import { useState } from 'react'
import { usePeople } from '../hooks/usePeople'
import { store } from '../storage'
import { DEFAULT_NAMES, PEOPLE, type Person } from '../types'
import { Segmented } from './Segmented'

function NameField({ person, label }: { person: Person; label: string }) {
  const { names } = usePeople()
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')

  function save() {
    if (draft === null) return
    store.setName(person, draft).then(
      () => {
        setDraft(null)
        setError('')
      },
      (cause: Error) => setError(cause.message),
    )
  }

  return (
    <label className="field">
      <span>{label}</span>
      <input
        value={draft ?? names[person]}
        placeholder={DEFAULT_NAMES[person]}
        maxLength={20}
        autoComplete="off"
        enterKeyHint="done"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
      {error && <small className="error" role="alert">{error}</small>}
    </label>
  )
}

export function PeopleCard() {
  const { names, me, setMe } = usePeople()

  return (
    <section className="panel stack">
      <h2>Personas</h2>
      {PEOPLE.map((person, index) => (
        <NameField key={person} person={person} label={`Persona ${index + 1}`} />
      ))}
      <div className="field">
        <span>Este móvil es de…</span>
        <Segmented
          legend="Este móvil es de"
          name="me"
          value={me ?? ''}
          options={PEOPLE.map((person) => [person, names[person]])}
          onChange={(value) => value && setMe(value)}
        />
        <small className="field__hint">
          Tu nota y tu reseña salen primero. Es propio de cada móvil y no se sincroniza.
        </small>
      </div>
    </section>
  )
}
