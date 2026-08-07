import { resolve } from "node:path";

import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        examples: resolve(import.meta.dirname, "examples/index.html"),
        integration: resolve(import.meta.dirname, "examples/integration.html"),
        motion: resolve(import.meta.dirname, "examples/motion.html"),
        parts: resolve(import.meta.dirname, "examples/parts/index.html"),
        verification: resolve(import.meta.dirname, "examples/verification.html"),
      },
    },
  },
});
