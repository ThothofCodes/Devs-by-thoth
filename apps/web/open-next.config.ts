import { join } from "node:path";
import type { OpenNextConfig } from "@opennextjs/aws/types/open-next";

const config: OpenNextConfig = {
  // Skip building — Turborepo runs next build before OpenNext processes the output
  buildCommand: "exit 0",

  // Build output path (relative to this config file's directory)
  buildOutputPath: ".",

  // App path (relative to this config file's directory)
  appPath: ".",

  // Path to the monorepo root package.json for dependency resolution
  packageJsonPath: join(__dirname, "../.."),

  // OpenNext adapter configuration for AWS Lambda
  default: {
    override: {
      // Use the built-in AWS Lambda streaming wrapper for App Router SSR
      wrapper: "aws-lambda-streaming",
    },
  },

  // Middleware configuration (for proxy.ts in Next.js 16)
  middleware: {
    external: false,
  },
};

export default config;
