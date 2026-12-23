import service from '../service.js'

const { db } = service.load()

export const prisma = db.client

export async function initializeDatabase() {
  console.log('Connected to PostgreSQL through the Prisma ORM client.')
}
