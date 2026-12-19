import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolveDatabaseUrl } from '../src/config/database-url.js'

const commandArgs: string[] = process.argv.slice(2)
const isSeed = commandArgs[0] === 'seed'
const databaseUrl = resolveDatabaseUrl({
  direct: isSeed || commandArgs.includes('push'),
})
if (databaseUrl) process.env.DATABASE_URL = databaseUrl

const command = isSeed
  ? [
      '--import',
      'tsx',
      fileURLToPath(new URL('./seed.ts', import.meta.url)),
    ]
  : [
      fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url)),
      ...commandArgs,
    ]
const result = spawnSync(process.execPath, command, {
  env: process.env,
  stdio: 'inherit',
})

if (result.error) {
  console.error('Could not start Prisma CLI:', result.error.message)
  process.exitCode = 1
} else {
  process.exitCode = result.status ?? 1
}
