import netlify from "@netlify/vite-plugin-tanstack-start";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  assetsInclude: ["**/*.wasm"],
  build: { rolldownOptions: { treeshake: { manualPureFunctions: ["z", "createServerCache"] } } },
  optimizeDeps: { exclude: ["@resvg/resvg-js"] },
  plugins: [
    netlify({ dev: { edgeFunctions: { enabled: false } } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    svgr(),
  ],
});
