/** El archivo cifrado vive en un Gist secreto de la cuenta de GitHub del token. */
import { SyncError, type Sealed } from './crypto'

const API = 'https://api.github.com'
const FILE = 'apppelis.sync.json'
const APP = 'apppelis'
const DESCRIPTION = 'AppPelis · datos cifrados (no editar)'

export interface Envelope extends Sealed {
  app: typeof APP
  salt: string
  updatedAt: string
}

interface GistFile {
  content: string
  truncated?: boolean
  raw_url: string
}
interface Gist {
  id: string
  files: Record<string, GistFile>
}

async function request<T>(token: string, path: string, method = 'GET', body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(API + path, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new SyncError('No se pudo conectar con GitHub. Revisa la conexión.')
  }
  if (response.status === 401) throw new SyncError('El token no es válido o ha caducado.')
  if (response.status === 403 || response.status === 404) {
    const message = await response.text().catch(() => '')
    if (/rate limit/i.test(message)) {
      throw new SyncError('GitHub ha limitado las peticiones. Prueba en unos minutos.')
    }
    throw new SyncError(
      response.status === 404
        ? 'No se encuentra el archivo de sincronización en GitHub.'
        : 'El token no tiene permiso para Gists.',
    )
  }
  if (!response.ok) throw new SyncError(`GitHub respondió con un error (${response.status}).`)
  return response.json() as Promise<T>
}

const files = (envelope: Omit<Envelope, 'app'>) => ({
  [FILE]: { content: JSON.stringify({ app: APP, ...envelope }) },
})

export async function readGist(token: string, id: string): Promise<Envelope> {
  const gist = await request<Gist>(token, `/gists/${id}`)
  const file = gist.files[FILE]
  if (!file) throw new SyncError('No se encuentra el archivo de sincronización en GitHub.')
  // Por encima de 1 MB la API recorta el contenido y hay que pedirlo entero.
  const content = file.truncated
    ? await (await fetch(file.raw_url, { cache: 'no-store' })).text()
    : file.content
  const envelope = JSON.parse(content) as Envelope
  if (envelope.app !== APP || !envelope.salt) {
    throw new SyncError('El archivo de GitHub no es de AppPelis o está incompleto.')
  }
  return envelope
}

export async function writeGist(token: string, id: string, envelope: Omit<Envelope, 'app'>) {
  await request(token, `/gists/${id}`, 'PATCH', { files: files(envelope) })
}

export async function createGist(token: string, envelope: Omit<Envelope, 'app'>) {
  const gist = await request<Gist>(token, '/gists', 'POST', {
    description: DESCRIPTION,
    public: false,
    files: files(envelope),
  })
  return gist.id
}

/** Busca el Gist de la app entre los de la cuenta (lo habrá creado el otro móvil). */
export async function findGist(token: string): Promise<string | null> {
  for (let page = 1; page <= 5; page++) {
    const list = await request<Gist[]>(token, `/gists?per_page=100&page=${page}`)
    const found = list.find((gist) => gist.files[FILE])
    if (found) return found.id
    if (list.length < 100) break
  }
  return null
}
