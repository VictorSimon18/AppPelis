import type { Title } from '../types'

/**
 * Une dos listas por id. En los títulos repetidos manda la edición más reciente,
 * pero las notas y reseñas que en ella estén vacías se rellenan con la otra:
 * así no se pierde lo que cada uno escribió en su móvil.
 */
export function mergeTitles(current: Title[], incoming: Title[]): Title[] {
  const byId = new Map(current.map((title) => [title.id, title]))

  for (const title of incoming) {
    const existing = byId.get(title.id)
    if (!existing) {
      byId.set(title.id, title)
      continue
    }
    const [newer, older] =
      title.updatedAt > existing.updatedAt ? [title, existing] : [existing, title]
    byId.set(title.id, {
      ...newer,
      ratings: {
        simon: newer.ratings.simon ?? older.ratings.simon,
        maria: newer.ratings.maria ?? older.ratings.maria,
      },
      reviews: {
        simon: newer.reviews.simon || older.reviews.simon,
        maria: newer.reviews.maria || older.reviews.maria,
      },
    })
  }

  return [...byId.values()]
}
