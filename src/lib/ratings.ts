import type { Title } from '../types'

/** Media de las notas puestas; si solo hay una, es esa. */
export function averageRating({ ratings }: Title): number | null {
  const values = [ratings.simon, ratings.maria].filter((value) => value !== null)
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

/** Diferencia entre las dos notas; null si falta alguna. */
export function disagreement({ ratings }: Title): number | null {
  return ratings.simon === null || ratings.maria === null
    ? null
    : Math.abs(ratings.simon - ratings.maria)
}

export const formatRating = (value: number) =>
  value.toLocaleString('es-ES', { maximumFractionDigits: 2 })
