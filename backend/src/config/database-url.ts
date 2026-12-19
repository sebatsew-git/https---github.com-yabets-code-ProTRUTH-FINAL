import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
  override: false,
})
dotenv.config({
  path: fileURLToPath(new URL('../../../.env', import.meta.url)),
  override: false,
})

type ResolveDatabaseUrlOptions = { direct?: boolean }

export function resolveDatabaseUrl(
  { direct = false }: ResolveDatabaseUrlOptions = {},
): string | undefined {
  const connectionString = direct
    ? process.env.DIRECT_URL || process.env.DATABASE_URL
    : process.env.DATABASE_URL
  if (!connectionString) return undefined

  let url
  try {
    url = new URL(connectionString)
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.')
  }

  if (direct && !process.env.DIRECT_URL) {
    url.hostname = url.hostname.replace(/-pooler(?=\.|$)/, '')
  }

  if (!url.password && process.env.PGPASSWORD) {
    if (process.env.PGUSER) url.username = process.env.PGUSER
    url.password = process.env.PGPASSWORD
  }

  if (!url.searchParams.has('sslmode') && process.env.PGSSLMODE) {
    url.searchParams.set('sslmode', process.env.PGSSLMODE)
  }
  if (!url.searchParams.has('channel_binding') && process.env.PGCHANNELBINDING) {
    url.searchParams.set('channel_binding', process.env.PGCHANNELBINDING)
  }

  return url.toString()
}
