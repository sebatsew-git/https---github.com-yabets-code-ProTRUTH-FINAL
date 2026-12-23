import service from "../prisma/service.mjs";

const { db } = service.load()
const input = service.input()

export const prisma = db.client
export const jwtSecret = input.jwtSecret.expose()
export const geminiApiKey = input.geminiApiKey.expose()

// Values only the service input can supply, surfaced for the JWT and Gemini call sites.
process.env.JWT_SECRET = jwtSecret
process.env.APP_GEMINI_API_KEY = geminiApiKey

export async function initializeDatabase() {
  await prisma.$connect()
  console.log('Connected to PostgreSQL through Prisma.')
}
