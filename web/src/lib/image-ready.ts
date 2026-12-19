const IMAGE_WAIT_MS = 2000

export function imageReady(image: HTMLImageElement | null) {
  if (!image) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, IMAGE_WAIT_MS)
    const done = () => {
      window.clearTimeout(timer)
      resolve()
    }
    image.decode().then(done, done)
  })
}
