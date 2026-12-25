import { defineConfig } from "vite";
// Relative base, so the build works at /stories/marvel/ or anywhere else.
export default defineConfig({
  base: "./",
  build: { rollupOptions: { input: { main: "index.html", sources: "sources/index.html" } } }
});
