/** Cifrado en el propio móvil: AES-256-GCM con clave derivada de la contraseña (PBKDF2). */

const ITERATIONS = 310_000

export interface Sealed {
  iv: string
  z: 'gzip' | null
  data: string
}

export class SyncError extends Error {}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

export function toBase64(bytes: Uint8Array) {
  let text = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(text)
}

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0))

export const randomSalt = () => toBase64(crypto.getRandomValues(new Uint8Array(16)))

const canGzip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function'

async function pipe(bytes: Uint8Array<ArrayBuffer>, stream: GenericTransformStream) {
  const output = new Blob([bytes]).stream().pipeThrough(stream as ReadableWritablePair<Uint8Array, Uint8Array>)
  return new Uint8Array(await new Response(output).arrayBuffer())
}

export async function deriveKey(password: string, salt: string) {
  if (!crypto.subtle) throw new SyncError('La sincronización necesita abrir la app por https.')
  const base = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromBase64(salt), iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function seal(key: CryptoKey, value: unknown): Promise<Sealed> {
  let bytes: Uint8Array<ArrayBuffer> = encoder.encode(JSON.stringify(value))
  if (canGzip) bytes = await pipe(bytes, new CompressionStream('gzip'))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes))
  return { iv: toBase64(iv), z: canGzip ? 'gzip' : null, data: toBase64(encrypted) }
}

export async function unseal(key: CryptoKey, sealed: Sealed): Promise<unknown> {
  let bytes: Uint8Array<ArrayBuffer>
  try {
    bytes = new Uint8Array(
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(sealed.iv) }, key, fromBase64(sealed.data)),
    )
  } catch {
    throw new SyncError('La contraseña no coincide con la de los datos de la nube.')
  }
  if (sealed.z === 'gzip') {
    if (!canGzip) throw new SyncError('Este navegador no puede descomprimir los datos. Actualízalo.')
    bytes = await pipe(bytes, new DecompressionStream('gzip'))
  }
  return JSON.parse(decoder.decode(bytes))
}
