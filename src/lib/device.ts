import { PEOPLE, type Person } from '../types'

const KEY = 'apppelis:device'

export function loadMe(): Person | null {
  try {
    const value = localStorage.getItem(KEY)
    return PEOPLE.find((person) => person === value) ?? null
  } catch {
    return null
  }
}

export function saveMe(person: Person) {
  try {
    localStorage.setItem(KEY, person)
  } catch {
    // Es solo una preferencia: si no se puede guardar, dura hasta cerrar la app.
  }
}
