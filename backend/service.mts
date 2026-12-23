import { compute } from '@prisma/composer-prisma-cloud'
import node from '@prisma/composer/node'
import { postgres } from '@prisma/composer-prisma-cloud/orm'
import { secretString } from '@prisma/composer/arktype'
import { type } from 'arktype'
import contract from './contract.mjs'

export default compute({
  name: 'protruth-lms-backend',
  deps: {
    db: postgres(contract),
  },
  input: type({
    jwtSecret: secretString(),
    geminiApiKey: secretString(),
  }),
  build: node({
    module: import.meta.url,
    dir: 'dist',
    entry: 'src/index.js',
    dependencies: 'external',
  }),
})
