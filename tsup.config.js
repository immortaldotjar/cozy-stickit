import { defineConfig } from "tsup"

export default defineConfig({
  entry: { index: "src/index.jsx", playground: "src/Playground.jsx" },
  format: ["esm", "cjs"],
  outDir: "dist",
  clean: true,
  external: ["react", "react-dom"],
})
