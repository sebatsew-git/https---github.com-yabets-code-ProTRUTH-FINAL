import { appRoot } from '@prisma/composer'
import { variable } from '@prisma/composer-prisma-cloud'
import { postgres } from '@prisma/composer-prisma-cloud/orm'
import { appContract } from './backend/src/prisma/contract.mts'
import backendService from './backend/src/service.mts'

export default appRoot('eager-plum-gibbon', ({ provision }) => {
  const database = provision(postgres({
    name: 'database',
    contract: appContract,
    config: './prisma.config.ts',
    targetRef: '@contract',
  }))

  const jwtSecret = provision(variable.secret({ name: 'JWT_SECRET' })) // Signs admin and learner session cookies.
  const geminiApiKey = provision(variable.secret({ name: 'APP_GEMINI_API_KEY' })) // Calls the Google Gemini API for the study assistant.

  provision(backendService, { deps: { db: database }, input: { jwtSecret, geminiApiKey } })
})
