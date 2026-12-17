/**
 * Sincronización entre móviles a través de un Gist cifrado (mismo sistema que AppGordos).
 *
 * Cada vez: se baja lo de la nube, se fusiona con lo de aquí (storage/merge.ts) y,
 * si la nube no tiene ya el resultado, se sube. Si dos móviles suben a la vez y uno
 * pisa al otro, el pisado lo nota en la siguiente vuelta y vuelve a subir lo suyo.
 *
 * El token y la contraseña se guardan solo en este dispositivo: ni se suben ni van
 * en las copias de seguridad.
 */
import { store, StorageError } from '../storage'
import { canonical, mergeDatabases } from '../storage/merge'
import { parseDatabase } from '../storage/schema'
import { deriveKey, randomSalt, seal, SyncError, unseal } from './crypto'
import { createGist, findGist, readGist, writeGist } from './gist'

const CONFIG_KEY = 'apppelis:sync'
const PUSH_DELAY = 4000
const POLL_INTERVAL = 120_000

interface Config {
  token: string
  password: string
  salt: string
  gistId: string
  lastSyncAt: string | null
}

export interface SyncState {
  configured: boolean
  status: 'idle' | 'syncing' | 'offline' | 'error'
  message: string
  /** Hay cambios hechos aquí que aún no se han subido. */
  pending: boolean
  lastSyncAt: string | null
  gistId: string | null
}

let config: Config | null = loadConfig()
let cachedKey: CryptoKey | null = null
let running: Promise<void> | null = null
let timer: number | undefined
let changes = 0
const listeners = new Set<() => void>()

let state: SyncState = {
  configured: config !== null,
  status: 'idle',
  message: '',
  pending: false,
  lastSyncAt: config?.lastSyncAt ?? null,
  gistId: config?.gistId ?? null,
}

function setState(patch: Partial<SyncState>) {
  state = {
    ...state,
    ...patch,
    configured: config !== null,
    lastSyncAt: config?.lastSyncAt ?? null,
    gistId: config?.gistId ?? null,
  }
  listeners.forEach((listener) => listener())
}

export const getSyncState = () => state

export function subscribeSync(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function loadConfig(): Config | null {
  try {
    return JSON.parse(localStorage.getItem(CONFIG_KEY) ?? 'null')
  } catch {
    return null
  }
}

function saveConfig() {
  if (config) localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
  else localStorage.removeItem(CONFIG_KEY)
}

/** Baja, fusiona y sube lo que haga falta. */
async function run(current: Config) {
  const key = (cachedKey ??= await deriveKey(current.password, current.salt))
  const envelope = await readGist(current.token, current.gistId)
  const remote = parseDatabase(await unseal(key, envelope))
  if (config !== current) return // se ha desconectado mientras tanto

  const merged = await store.mergeRemote(remote)
  if (canonical(merged) !== canonical(mergeDatabases(remote, remote))) {
    await writeGist(current.token, current.gistId, {
      salt: current.salt,
      updatedAt: new Date().toISOString(),
      ...(await seal(key, merged)),
    })
  }
  if (config !== current) return
  current.lastSyncAt = new Date().toISOString()
  saveConfig()
}

export function syncNow(): Promise<void> {
  const current = config
  if (!current) return Promise.resolve()
  if (running) return running
  if (!navigator.onLine) {
    setState({ status: 'offline' })
    return Promise.resolve()
  }

  const seen = changes
  setState({ status: 'syncing' })
  running = run(current)
    .then(
      () => setState({ status: 'idle', message: '', pending: changes !== seen }),
      (error: unknown) => {
        console.error(error)
        const known = error instanceof SyncError || error instanceof StorageError
        setState({
          status: navigator.onLine ? 'error' : 'offline',
          message: known ? error.message : 'Fallo inesperado al sincronizar.',
        })
      },
    )
    .finally(() => {
      running = null
      if (changes !== seen) schedule()
    })
  return running
}

function schedule() {
  clearTimeout(timer)
  timer = window.setTimeout(syncNow, PUSH_DELAY)
}

/** Se llama una vez al arrancar la app. */
export function initSync() {
  store.subscribe((local) => {
    if (!local || !config) return
    changes++
    setState({ pending: true })
    schedule()
  })
  document.addEventListener('visibilitychange', () => {
    // Al salir de la app también: en el móvil puede no haber otra ocasión.
    if (document.visibilityState === 'visible' || state.pending) syncNow()
  })
  window.addEventListener('online', syncNow)
  window.setInterval(() => {
    if (document.visibilityState === 'visible') syncNow()
  }, POLL_INTERVAL)
  syncNow()
}

/**
 * Activa la sincronización en este dispositivo. Si el otro móvil ya creó el archivo,
 * comprueba la contraseña y fusiona; si no, lo crea con lo que hay aquí.
 */
export async function connect(token: string, password: string): Promise<'created' | 'linked'> {
  token = token.trim()
  if (!token) throw new SyncError('Pega el token de GitHub.')
  if (password.length < 8) throw new SyncError('La contraseña debe tener al menos 8 caracteres.')
  await running

  const found = await findGist(token)
  const salt = found ? (await readGist(token, found)).salt : randomSalt()
  const key = await deriveKey(password, salt)

  let gistId = found
  if (gistId) {
    // Falla aquí, sin guardar nada, si la contraseña no es la correcta.
    await unseal(key, await readGist(token, gistId))
  } else {
    gistId = await createGist(token, {
      salt,
      updatedAt: new Date().toISOString(),
      ...(await seal(key, await store.getDatabase())),
    })
  }

  config = { token, password, salt, gistId, lastSyncAt: null }
  cachedKey = key
  saveConfig()
  setState({ status: 'idle', message: '', pending: true })
  await syncNow()
  return found ? 'linked' : 'created'
}

/** Este dispositivo deja de sincronizar; los datos de aquí y de GitHub se mantienen. */
export function disconnect() {
  clearTimeout(timer)
  config = null
  cachedKey = null
  saveConfig()
  setState({ status: 'idle', message: '', pending: false })
}
