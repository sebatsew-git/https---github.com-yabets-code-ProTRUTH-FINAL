import 'dotenv/config'
import { defineConfig as ormConfig, postgres17, postgresDriver, prisma7Schema } from '@prisma/orm-postgres/config'
import { definePrismaConfig } from 'prisma/config'
import { defineConfig as composerConfig } from '@prisma/composer/config'
import { nodeBuild } from '@prisma/composer/node/control'
import { prismaCloud, prismaState } from '@prisma/composer-prisma-cloud/control'

export default definePrismaConfig({
  orm: ormConfig({
    contract: prisma7Schema('backend/prisma/schema.prisma', {
      requiredCapabilities: [...postgres17, ...postgresDriver],
    }),
    output: 'backend/src/prisma',
    migrations: { dir: 'migrations' },
  }),
  deploy: composerConfig({
    entry: './module.mjs',
    extensions: [prismaCloud(), nodeBuild()],
    state: prismaState(),
  }),
})
