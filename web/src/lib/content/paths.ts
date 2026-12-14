import path from 'node:path'

const KEBAB_CASE_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SLUG_MAX_LENGTH = 200

export const defaultContentRoot = () => path.join(process.cwd(), 'content')

export const isValidSlug = (slug: string) => slug.length <= SLUG_MAX_LENGTH && KEBAB_CASE_SLUG.test(slug)
