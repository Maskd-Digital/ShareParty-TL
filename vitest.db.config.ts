import { defineConfig, mergeConfig } from "vitest/config";

import base from "./vitest.config";

// Runs against the local Supabase (supabase start), never a hosted project.
export default mergeConfig(
  { resolve: base.resolve },
  defineConfig({ test: { include: ["tests/db/**/*.test.ts"], setupFiles: ["tests/db/local-supabase.ts"], fileParallelism: false } }),
);
