#!/usr/bin/env node
/**
 * OpenNext build script for monorepo setup.
 * This script invokes the OpenNext build process programmatically,
 * since @opennextjs/aws v4 doesn't ship CLI binaries.
 */
import { build } from "@opennextjs/aws";

try {
  console.log("🔨 Starting OpenNext build...");
  await build();
  console.log("✅ OpenNext build completed successfully!");
} catch (err) {
  console.error("❌ OpenNext build failed:", err);
  process.exit(1);
}
