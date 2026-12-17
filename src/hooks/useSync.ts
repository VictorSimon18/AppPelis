import { useSyncExternalStore } from 'react'
import { getSyncState, subscribeSync, type SyncState } from '../sync/sync'

export const useSync = () => useSyncExternalStore(subscribeSync, getSyncState)

const time = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function syncStatusText({ status, message, pending, lastSyncAt }: SyncState) {
  if (status === 'syncing') return 'Sincronizando…'
  if (status === 'offline') return pending ? 'Sin conexión · cambios pendientes' : 'Sin conexión'
  if (status === 'error') return `Error: ${message}`
  if (pending) return 'Cambios pendientes'
  return lastSyncAt ? `Sincronizado el ${time.format(new Date(lastSyncAt))}` : 'Pendiente de sincronizar'
}
