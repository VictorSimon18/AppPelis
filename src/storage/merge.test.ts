import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Database, Title } from '../types.ts'
import { canonical, mergeDatabases } from './merge.ts'

const T1 = '2026-01-01T10:00:00.000Z'
const T2 = '2026-01-02T10:00:00.000Z'
const T3 = '2026-01-03T10:00:00.000Z'
const now = Date.parse(T3)

const title = (changes: Partial<Title> = {}): Title => ({
  id: 'a',
  name: 'Amélie',
  type: 'movie',
  status: 'watched',
  watchedOn: '2026-01-01',
  platform: '',
  poster: '',
  ratings: { simon: null, maria: null },
  reviews: { simon: '', maria: '' },
  createdAt: T1,
  updatedAt: T1,
  stamps: { details: T1 },
  ...changes,
})

const db = (titles: Title[], changes: Partial<Database> = {}): Database => ({
  version: 2,
  titles,
  settings: { people: { simon: 'Simón', maria: 'María' }, updatedAt: '' },
  deletions: {},
  ...changes,
})

/** Fusiona en los dos sentidos y comprueba que da lo mismo. */
function merge(a: Database, b: Database) {
  const result = mergeDatabases(a, b, now)
  assert.equal(canonical(result), canonical(mergeDatabases(b, a, now)))
  assert.equal(canonical(result), canonical(mergeDatabases(result, result, now)))
  return result
}

test('cada uno puntúa en su móvil y se conservan las dos notas', () => {
  const mine = title({ ratings: { simon: 4, maria: null }, updatedAt: T2, stamps: { details: T1, 'rating:simon': T2 } })
  const hers = title({ ratings: { simon: null, maria: 5 }, updatedAt: T3, stamps: { details: T1, 'rating:maria': T3 } })
  assert.deepEqual(merge(db([mine]), db([hers])).titles[0].ratings, { simon: 4, maria: 5 })
})

test('quitar una nota se propaga', () => {
  const old = title({ ratings: { simon: 4, maria: null }, stamps: { details: T1, 'rating:simon': T1 } })
  const cleared = title({ updatedAt: T2, stamps: { details: T1, 'rating:simon': T2 } })
  assert.equal(merge(db([old]), db([cleared])).titles[0].ratings.simon, null)
})

test('los títulos añadidos en cada móvil se suman', () => {
  assert.equal(merge(db([title()]), db([title({ id: 'b' })])).titles.length, 2)
})

test('un borrado posterior gana', () => {
  const result = merge(db([title()]), db([], { deletions: { a: T2 } }))
  assert.equal(result.titles.length, 0)
  assert.equal(result.deletions.a, T2)
})

test('una edición posterior al borrado recupera el título', () => {
  const result = merge(db([title({ updatedAt: T3 })]), db([], { deletions: { a: T2 } }))
  assert.equal(result.titles.length, 1)
  assert.deepEqual(result.deletions, {})
})

test('un móvil recién instalado no pisa los nombres cambiados', () => {
  const renamed = db([], { settings: { people: { simon: 'Víctor', maria: 'Mery' }, updatedAt: T1 } })
  assert.equal(merge(renamed, db([])).settings.people.simon, 'Víctor')
})
