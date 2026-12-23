import { compute } from '@prisma/composer-prisma-cloud'
import node from '@prisma/composer/node'
import { postgres } from '@prisma/composer-prisma-cloud/orm'
import { type } from 'arktype'
import { secretString } from '@prisma/composer/arktype'
import { contractData } from './prisma/contract-data.js'

export { contractData }

export default compute({
  name: 'api',
  deps: { db: postgres(contractData) },
  build: node({
    module: import.meta.url,
    dir: '../dist',
    entry: 'src/index.js',
    dependencies: 'external',
  }),
  input: type({
    'jwtSecret?': secretString(),
    'geminiApiKey?': secretString(),
  }),
})
