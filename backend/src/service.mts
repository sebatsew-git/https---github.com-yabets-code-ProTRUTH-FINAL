import { type } from 'arktype'
import nodeBuild from '@prisma/composer/node'
import { compute } from '@prisma/composer-prisma-cloud'
import { postgres } from '@prisma/composer-prisma-cloud/orm'
import { secretString } from '@prisma/composer/arktype'
import { appContract } from './prisma/contract.mts'

export default compute({
  name: 'backend',
  deps: { db: postgres(appContract) },
  input: type({
    jwtSecret: secretString(),
    'geminiApiKey?': secretString(),
  }),
  build: nodeBuild({
    module: import.meta.url,
    dir: '../dist',
    entry: 'src/index.js',
    dependencies: 'external',
  }),
})
