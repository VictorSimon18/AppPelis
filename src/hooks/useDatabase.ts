import { useCallback, useEffect, useState } from 'react'
import { store } from '../storage'
import { DEFAULT_NAMES, type Person, type Title } from '../types'

interface State {
  titles: Title[]
  names: Record<Person, string>
  loading: boolean
  error: string | null
}

export function useDatabase(): State {
  const [state, setState] = useState<State>({ titles: [], names: DEFAULT_NAMES, loading: true, error: null })

  const reload = useCallback(() => {
    store.getDatabase().then(
      ({ titles, settings }) => setState({ titles, names: settings.people, loading: false, error: null }),
      (error: Error) =>
        setState({ titles: [], names: DEFAULT_NAMES, loading: false, error: error.message }),
    )
  }, [])

  useEffect(() => {
    reload()
    return store.subscribe(reload)
  }, [reload])

  return state
}
