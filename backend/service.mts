import node from '@prisma/composer/node'
import { compute } from '@prisma/composer-prisma-cloud'
import { dataContract, postgres } from '@prisma/composer-prisma-cloud/orm'
import { type } from 'arktype'
import { secretString } from '@prisma/composer/arktype'
import type { Contract } from './src/prisma/contract.js'
import contractJson from './src/prisma/contract.json' with { type: 'json' }

export const database = postgres({
  name: 'db',
  contract: dataContract<Contract>(contractJson),
  config: '../../prisma.config.ts',
  targetRef: '@contract',
})

export default compute({
  name: 'web',
  deps: { db: postgres(dataContract<Contract>(contractJson)) },
  input: type({ jwtSecret: secretString(), geminiApiKey: secretString() }),
  build: node({ module: import.meta.url, dir: '.', entry: 'src/index.js', dependencies: 'external' }),
})
