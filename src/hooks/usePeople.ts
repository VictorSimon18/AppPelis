import { createContext, useContext } from 'react'
import { DEFAULT_NAMES, type Person } from '../types'

export interface People {
  names: Record<Person, string>
  /** Orden en pantalla: primero quien usa este móvil. */
  order: readonly Person[]
  /** Quién usa este móvil, si se ha indicado. Es propio de cada uno y no se sincroniza. */
  me: Person | null
  setMe: (person: Person) => void
}

export const PeopleContext = createContext<People>({
  names: DEFAULT_NAMES,
  order: ['simon', 'maria'],
  me: null,
  setMe: () => {},
})

export const usePeople = () => useContext(PeopleContext)
