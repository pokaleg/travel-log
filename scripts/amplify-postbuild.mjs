/* eslint-disable no-console, node/no-process-env */
// Runs after `nuxt build` on AWS Amplify (see amplify.yml).
//
// 1. Amplify only gives environment variables to the build, not to the running server,
//    so copy the ones the app needs next to the server bundle. lib/load-runtime-env.ts
//    loads them at startup. The file lives in the compute folder, which is never served
//    to browsers.
// 2. Nitro's Amplify preset declares the retired nodejs18.x runtime; switch to a
//    supported one (override with the AMPLIFY_COMPUTE_RUNTIME env var if needed).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = ".amplify-hosting";
const COMPUTE_DIR = `${OUTPUT_DIR}/compute/default`;

// Keep in sync with the schema in lib/env.ts.
const KEYS = [
  "NODE_ENV",
  "TURSO_DATABASE_URL",
  "TURSO_AUTH_TOKEN",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "AUTH_GITHUB_CLIENT_ID",
  "AUTH_GITHUB_CLIENT_SECRET",
  "S3_ENDPOINT",
  "S3_ACCESS_KEY",
  "S3_ACCESS_SECRET",
  "S3_REGION",
  "S3_BUCKET",
  "S3_BUCKET_URL",
];

if (!existsSync(COMPUTE_DIR)) {
  console.error(`${COMPUTE_DIR} not found. Was the app built with NITRO_PRESET=aws_amplify?`);
  process.exit(1);
}

const values = {};
const missing = [];
for (const key of KEYS) {
  if (process.env[key] === undefined) {
    missing.push(key);
  }
  else {
    values[key] = process.env[key];
  }
}
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
writeFileSync(`${COMPUTE_DIR}/.runtime-env.json`, JSON.stringify(values));
console.log(`Wrote ${KEYS.length} runtime environment variables for the server.`);

const manifestPath = `${OUTPUT_DIR}/deploy-manifest.json`;
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const runtime = process.env.AMPLIFY_COMPUTE_RUNTIME || "nodejs20.x";
for (const resource of manifest.computeResources ?? []) {
  resource.runtime = runtime;
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`Set compute runtime to ${runtime}.`);
