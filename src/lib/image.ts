const MAX_WIDTH = 360
const MAX_HEIGHT = 540

/** Reduce la imagen elegida y la devuelve como data URL JPEG, para que quepa en localStorage. */
export async function fileToPoster(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()

    const scale = Math.min(1, MAX_WIDTH / image.naturalWidth, MAX_HEIGHT / image.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

    const context = canvas.getContext('2d')!
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.78)
  } catch {
    throw new Error('No he podido leer esa imagen. Prueba con una foto JPG o PNG.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
