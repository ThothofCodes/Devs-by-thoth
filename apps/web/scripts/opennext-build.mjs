#!/usr/bin/env node
/**
 * OpenNext build script for monorepo setup.
 *
 * The package ships a programmatic `build` function at dist/build.js, so we
 * import the file path directly. The bare "@opennextjs/aws/build" specifier
 * resolves to a directory, which Node's ESM loader refuses.
 */
import { build } from "@opennextjs/aws/build.js";

try {
  await build();
} catch (err) {
  console.error("OpenNext build failed:", err);
  process.exit(1);
}
