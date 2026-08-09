export default {
  input: ["src/index.js", "src/auto-init.js"],
  output: {
    dir: "dist/package",
    format: "es",
    preserveModules: true,
    preserveModulesRoot: "src",
    sourcemap: true,
  },
  treeshake: true,
};
