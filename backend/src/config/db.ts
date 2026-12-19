import { PrismaClient } from '@prisma/client'
import { resolveDatabaseUrl } from './database-url.js'

const databaseUrl = resolveDatabaseUrl()
if (databaseUrl) process.env.DATABASE_URL = databaseUrl

export const prisma = new PrismaClient()

export async function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL is not configured. Database routes will be unavailable.')
    return
  }

  await prisma.$connect()
  console.log('Connected to PostgreSQL through Prisma.')
}
