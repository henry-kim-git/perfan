import { statSync } from 'node:fs'
import path from 'node:path'
import { defaultContentRoot, isValidSlug } from './paths'

const ASSET_URL_PREFIX = '/blog-assets/'
const RELATIVE_ASSET_PATH = /^([.]{0,2}[/])?assets[/]/

const CONTENT_TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

export function toAssetUrl(source: string) {
  return source.replace(RELATIVE_ASSET_PATH, ASSET_URL_PREFIX)
}

export function findAsset(slug: string, segments: string[], root = defaultContentRoot()) {
  if (!isValidSlug(slug) || !segments.every(isPlainSegment)) {
    return null
  }
  const filePath = path.join(root, 'assets', slug, ...segments)
  const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()]
  if (!contentType || !statSync(filePath, { throwIfNoEntry: false })?.isFile()) {
    return null
  }
  return { path: filePath, contentType }
}

export function findAssetByUrl(url: string, root = defaultContentRoot()) {
  if (!url.startsWith(ASSET_URL_PREFIX)) {
    return null
  }
  const [slug, ...segments] = url.slice(ASSET_URL_PREFIX.length).split('/').map(decodeURIComponent)
  return findAsset(slug, segments, root)
}

function isPlainSegment(segment: string) {
  return segment !== '' && segment !== '.' && segment !== '..' && !/[\\/\0]/.test(segment)
}
