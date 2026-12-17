import { useCallback, useEffect, useState } from 'react'
import { store } from '../storage'
import type { Title } from '../types'

interface State {
  titles: Title[]
  loading: boolean
  error: string | null
}

export function useTitles(): State {
  const [state, setState] = useState<State>({ titles: [], loading: true, error: null })

  const reload = useCallback(() => {
    store.getAll().then(
      (titles) => setState({ titles, loading: false, error: null }),
      (error: Error) => setState({ titles: [], loading: false, error: error.message }),
    )
  }, [])

  useEffect(() => {
    reload()
    return store.subscribe(reload)
  }, [reload])

  return state
}
