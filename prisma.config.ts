import 'dotenv/config'
import { defineConfig as ormConfig, postgres17, postgresDriver, prisma7Schema } from '@prisma/orm-postgres/config'
import { definePrismaConfig } from 'prisma/config'

export default definePrismaConfig({
  orm: ormConfig({
    contract: prisma7Schema('backend/prisma/schema.prisma', {
      requiredCapabilities: [...postgres17, ...postgresDriver],
    }),
    output: 'backend/src/prisma',
    migrations: { dir: 'migrations' },
  }),
})
