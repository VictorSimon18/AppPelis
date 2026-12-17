import type { Title } from '../types'
import { averageRating, disagreement } from './ratings'

/** El título con la puntuación más alta; en empate, el visto más recientemente. */
function top(titles: Title[], score: (title: Title) => number | null) {
  let best: { title: Title; score: number } | null = null
  for (const title of titles) {
    const value = score(title)
    if (value === null) continue
    const wins =
      !best ||
      value > best.score ||
      (value === best.score && (title.watchedOn ?? '') > (best.title.watchedOn ?? ''))
    if (wins) best = { title, score: value }
  }
  return best
}

export function computeStats(titles: Title[]) {
  const watched = titles.filter((title) => title.status === 'watched')
  const averages = watched.map(averageRating).filter((value) => value !== null)

  return {
    total: watched.length,
    movies: watched.filter((title) => title.type === 'movie').length,
    series: watched.filter((title) => title.type === 'series').length,
    pending: titles.length - watched.length,
    average: averages.length ? averages.reduce((sum, value) => sum + value, 0) / averages.length : null,
    best: top(watched, averageRating),
    divisive: top(watched, disagreement),
  }
}
