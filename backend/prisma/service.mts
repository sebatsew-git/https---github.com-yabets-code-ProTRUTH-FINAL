import { compute } from "@prisma/composer";
import { node } from "@prisma/composer/node";
import { postgres, dataContract } from "@prisma/composer-prisma-cloud/orm";
import { secretString } from "@prisma/composer/arktype";
import { type } from "arktype";
import type { Contract } from "../src/prisma/contract.js";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

export const catalogData = dataContract<Contract>(contractJson);

const input = type({
  jwtSecret: secretString(),
  geminiApiKey: secretString(),
});

const api = compute({
  name: "api",
  deps: { db: postgres(catalogData) },
  build: node({
    module: import.meta.url,
    entry: "../dist/src/index.js",
    dependencies: "external",
  }),
  input,
});

export default api;
