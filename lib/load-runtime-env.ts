/* eslint-disable node/no-process-env */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

// AWS Amplify Hosting only exposes environment variables to the *build*, not to the
// running server. During the build, scripts/amplify-postbuild.mjs writes them to this
// file next to the server bundle, and we load any that are missing at startup.
// Locally (and on hosts that pass env vars normally) the file doesn't exist, so this is a no-op.
export const RUNTIME_ENV_FILE = ".runtime-env.json";

export default function loadRuntimeEnv() {
  const directories = [process.cwd()];
  if (process.argv[1]) {
    directories.push(dirname(process.argv[1]));
  }

  for (const directory of directories) {
    const file = join(directory, RUNTIME_ENV_FILE);
    if (!existsSync(file)) {
      continue;
    }
    const values = JSON.parse(readFileSync(file, "utf8")) as Record<string, string>;
    for (const [key, value] of Object.entries(values)) {
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
    return;
  }
}
