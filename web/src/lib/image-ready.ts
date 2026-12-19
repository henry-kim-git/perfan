const IMAGE_WAIT_MS = 2000

export function imageReady(image: HTMLImageElement | null) {
  if (!image) return Promise.resolve()
  const decoded = image.decode().then(() => undefined, () => undefined)
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, IMAGE_WAIT_MS))
  return Promise.race([decoded, timeout])
}
