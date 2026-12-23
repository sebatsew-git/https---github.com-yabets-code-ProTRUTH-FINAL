import { appRoot } from "@prisma/composer";
import { postgres } from "@prisma/composer-prisma-cloud/orm";
import { variable } from "@prisma/composer-prisma-cloud";
import api, { catalogData } from "./backend/prisma/service.mjs";

export default appRoot("eager-plum-gibbon", ({ provision }) => {
  const jwtSecret = provision(variable.secret({ name: "JWT_SECRET" })); // Signs admin and learner session cookies.
  const geminiApiKey = provision(variable.secret({ name: "APP_GEMINI_API_KEY" })); // Authenticates the Gemini study-assistant requests.
  const db = provision(
    postgres({
      name: "database",
      contract: catalogData,
      config: "./prisma.config.ts",
      targetRef: "@contract",
    }),
  );
  provision(api, { deps: { db }, input: { jwtSecret, geminiApiKey } });
});
