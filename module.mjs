// @ts-check
import { appRoot } from "@prisma/composer";
import appService, { database } from "./backend/dist/service.mjs";

export default appRoot("eager-plum-gibbon", ({ provision }) => {
  provision(database);
  provision(appService);
});
