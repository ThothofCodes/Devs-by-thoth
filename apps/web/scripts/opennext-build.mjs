#!/usr/bin/env node
/**
 * OpenNext build script for monorepo setup.
 * This script invokes the OpenNext build process programmatically,
 * since @opennextjs/aws v4 doesn't ship CLI binaries.
 */
import { build } from "@opennextjs/aws/build";

try {

  await build();

} catch (err) {

  process.exit(1);
}
