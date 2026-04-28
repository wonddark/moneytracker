import { open } from "@op-engineering/op-sqlite";
import { drizzle } from "drizzle-orm/op-sqlite/driver";

const opsqliteDb = open({
  name: "money-tracker",
});

export const db = drizzle(opsqliteDb);
