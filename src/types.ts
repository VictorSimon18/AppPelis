/** Versión del esquema de datos. Súbela al cambiar el modelo y añade su migración en storage/schema.ts. */
export const SCHEMA_VERSION = 1

export const PEOPLE = ['simon', 'maria'] as const
export type Person = (typeof PEOPLE)[number]

export const PERSON_NAMES: Record<Person, string> = { simon: 'Simón', maria: 'María' }

export type MediaType = 'movie' | 'series'
export const TYPE_NAMES: Record<MediaType, string> = { movie: 'Película', series: 'Serie' }

export type Status = 'watched' | 'pending'

export interface Title {
  id: string
  name: string
  type: MediaType
  status: Status
  /** Fecha local AAAA-MM-DD; null mientras está en «Por ver». */
  watchedOn: string | null
  platform: string
  /** URL http(s) o data URL de imagen; cadena vacía si no hay póster. */
  poster: string
  /** De 0,5 a 5 en pasos de 0,5; null si esa persona no ha puntuado. */
  ratings: Record<Person, number | null>
  reviews: Record<Person, string>
  createdAt: string
  updatedAt: string
}

export interface Database {
  version: number
  titles: Title[]
}

export type NewTitle = Pick<Title, 'name' | 'type' | 'status' | 'watchedOn' | 'platform' | 'poster'>

export type TitleChanges = Partial<NewTitle> & {
  ratings?: Partial<Title['ratings']>
  reviews?: Partial<Title['reviews']>
}
