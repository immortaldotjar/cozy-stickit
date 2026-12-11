import { defineConfig } from "tsup"

export default defineConfig({
  entry: ["src/index.jsx"],
  format: ["esm", "cjs"],
  outDir: "dist",
  clean: true,
  external: ["react", "react-dom"],
})
