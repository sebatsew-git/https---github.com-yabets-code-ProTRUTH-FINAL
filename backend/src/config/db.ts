import service from '../service.mjs'

// The database client comes from the service declaration: on Compute and
// under `prisma dev`, service.load() hydrates the declared postgres
// dependency. Never read DATABASE_URL here: it does not exist on Compute.
const { db } = service.load()

export const prisma = db.client

// The secrets the service declares. A secret arrives as a redacting box;
// expose() reads its text.
const serviceInput = service.input()
export const jwtSecret = serviceInput.jwtSecret.expose()
export const geminiApiKey = serviceInput.geminiApiKey?.expose()

export async function initializeDatabase() {
  await prisma.orm.public.Admin.first()
  console.log('Connected to PostgreSQL through Prisma.')
}
