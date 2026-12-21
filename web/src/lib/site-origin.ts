const LOCAL_ORIGIN = 'http://localhost:3000'

type OriginEnv = Record<string, string | undefined>

export function resolveSiteOrigin(env: OriginEnv) {
  if (env.SITE_URL) return env.SITE_URL
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
  return LOCAL_ORIGIN
}

export const siteOrigin = resolveSiteOrigin(process.env)
