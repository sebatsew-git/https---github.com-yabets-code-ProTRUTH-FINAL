import { defineConfig as composer } from "@prisma/composer/config";
import { defineConfig as orm, prisma7Schema, postgres17, postgresDriver } from "@prisma/orm-postgres/config";
import { nodeBuild } from "@prisma/composer/node/control";
import { prismaCloud, prismaState } from "@prisma/composer-prisma-cloud/control";
import { definePrismaConfig } from "prisma/config";

export default definePrismaConfig({
  orm: orm({
    contract: prisma7Schema("backend/prisma/schema.prisma", {
      requiredCapabilities: [...postgres17, ...postgresDriver],
    }),
    output: "backend/src/prisma",
    db: { connection: process.env["DATABASE_URL"] ?? "" },
  }),
  deploy: composer({
    entry: "./module.mjs",
    extensions: [prismaCloud(), nodeBuild()],
    state: prismaState(),
  }),
});
