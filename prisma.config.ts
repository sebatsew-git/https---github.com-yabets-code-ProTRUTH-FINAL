import "dotenv/config";
import { defineConfig as orm, prisma7Schema, postgres17, postgresDriver } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";
import { defineConfig } from "@prisma/composer/config";
import { prismaCloud, prismaState } from "@prisma/composer-prisma-cloud/control";

export default definePrismaConfig({
  orm: orm({
    contract: prisma7Schema("backend/prisma/schema.prisma", {
      requiredCapabilities: [...postgres17, ...postgresDriver],
    }),
    output: "backend/src/prisma",
  }),
  deploy: defineConfig({
    entry: "./module.mjs",
    extensions: [prismaCloud()],
    state: prismaState(),
  }),
});
