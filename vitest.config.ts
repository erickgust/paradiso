import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  assetsInclude: ["**/*.wasm"],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    env: { TZ: "America/Sao_Paulo" },
    unstubEnvs: true,
    unstubGlobals: true,
    restoreMocks: true,
    clearMocks: true,
  },
});
