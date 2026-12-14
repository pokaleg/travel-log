import { drizzle as drizzleWeb } from "drizzle-orm/libsql/web";

import env from "../env";
import * as schema from "./schema";

const options = {
  casing: "snake_case",
  schema,
} as const;

// Remote databases (Turso libsql://, or `turso dev` over http://) use the pure-JavaScript
// web client. Serverless builds such as AWS Amplify don't include libsql's native binary,
// so the native client is only loaded for local file: databases, where it's needed.
async function createDb() {
  if (env.TURSO_DATABASE_URL.startsWith("file:")) {
    const { drizzle } = await import("drizzle-orm/libsql/node");
    return drizzle({
      connection: { url: env.TURSO_DATABASE_URL },
      ...options,
    });
  }

  return drizzleWeb({
    connection: {
      url: env.TURSO_DATABASE_URL,
      authToken: env.NODE_ENV === "development" ? undefined : env.TURSO_AUTH_TOKEN,
    },
    ...options,
  });
}

const db = await createDb();

export default db;
