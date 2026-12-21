export type Anime = {
  animate: typeof import('animejs/animation').animate
  createTimeline: typeof import('animejs/timeline').createTimeline
  stagger: typeof import('animejs/utils').stagger
}

let loading: Promise<Anime> | null = null

export function loadAnime() {
  loading ??= Promise.all([import('animejs/animation'), import('animejs/timeline'), import('animejs/utils')]).then(
    ([{ animate }, { createTimeline }, { stagger }]) => ({ animate, createTimeline, stagger }),
  )
  return loading
}
