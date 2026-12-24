// Standalone client for scripts that run outside the service (the seed), built
// from DATABASE_URL. The app itself gets its client from the service
// declaration, through config/db.ts.
import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'
import { resolveDatabaseUrl } from '../config/database-url.js'
import contractJson from './contract.json' with { type: 'json' }
import type { Contract } from './contract.d.ts'

const databaseUrl = resolveDatabaseUrl()
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not configured. Set it before running database scripts.')
}

export const contract = contractFromJson<Contract>(contractJson)
export const db = postgres({ contract, url: databaseUrl })
