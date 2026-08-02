import { resolve } from "node:path";

import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        examples: resolve(import.meta.dirname, "examples/index.html"),
        verification: resolve(import.meta.dirname, "examples/verification.html"),
      },
    },
  },
});
