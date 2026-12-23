// @ts-check
import { appRoot } from '@prisma/composer'
import { variable } from '@prisma/composer-prisma-cloud'
import { postgres } from '@prisma/composer-prisma-cloud/orm'
import apiService, { contractData } from './backend/src/service.ts'

export default appRoot('eager-plum-gibbon', ({ provision }) => {
  const jwtSecret = provision(variable.secret({ name: 'JWT_SECRET' })) // Signs admin and learner session cookies.
  const geminiApiKey = provision(variable.secret({ name: 'APP_GEMINI_API_KEY' })) // Calls the Gemini study assistant.
  const db = provision(
    postgres({
      name: 'db',
      contract: contractData,
      config: './prisma.config.ts',
      targetRef: '@contract',
    }),
  )
  provision(apiService, { deps: { db }, input: { jwtSecret, geminiApiKey } })
})
