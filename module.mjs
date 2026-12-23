// @ts-check
import { appRoot } from "@prisma/composer";
import { variable } from "@prisma/composer-prisma-cloud";
import { postgres } from "@prisma/composer-prisma-cloud/orm";
import backendContract from "./backend/contract.mjs";
import backendService from "./backend/service.mjs";

export default appRoot("eager-plum-gibbon", ({ provision }) => {
  const jwtSecret = provision(variable.secret({ name: "JWT_SECRET" })); // Signs the admin and learner session cookies.
  const geminiApiKey = provision(variable.secret({ name: "APP_GEMINI_API_KEY" })); // Authenticates the study assistant's calls to the Gemini API.
  const database = provision(postgres({
    name: "database",
    contract: backendContract,
    config: "./prisma.config.ts",
    targetRef: "@contract",
  }));
  provision(backendService, {
    id: "backend",
    deps: { db: database },
    input: { jwtSecret, geminiApiKey },
  });
});
