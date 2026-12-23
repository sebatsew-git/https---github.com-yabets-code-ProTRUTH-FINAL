import service from '../../service.mjs'

const loaded = service.load()

/** The Prisma ORM 8 client, built on the service's database dependency. */
export const db = loaded.db.client

/** The signing key for the admin and learner session cookies. */
export const jwtSecret: string = service.input().jwtSecret.expose()

/** The Gemini API key the study assistant calls with. */
export const geminiApiKey: string = service.input().geminiApiKey.expose()

/** Whether an error is PostgreSQL's unique violation (SQLSTATE 23505). */
export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Error && (error as { sqlState?: unknown }).sqlState === '23505'
}
