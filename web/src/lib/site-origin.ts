const LOCAL_ORIGIN = 'http://localhost:3000'

type OriginEnv = Record<string, string | undefined>

function parseOrigin(raw: string | undefined) {
  const value = raw?.trim()
  if (!value) return null
  const withScheme = /^https?:[/][/]/.test(value) ? value : `https://${value}`
  try {
    return new URL(withScheme).origin
  } catch {
    return null
  }
}

export function resolveSiteOrigin(env: OriginEnv) {
  return parseOrigin(env.SITE_URL) ?? parseOrigin(env.VERCEL_PROJECT_PRODUCTION_URL) ?? LOCAL_ORIGIN
}

export const siteOrigin = resolveSiteOrigin(process.env)
