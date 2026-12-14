import { fileURLToPath } from "node:url";

import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

const APP_DIR = fileURLToPath(new URL(".", import.meta.url));
const OUT = "dist-electron";
const NODE_TARGET = "node24";
const isElectron = (id: string) => id === "electron" || id.startsWith("electron/");
const isBuiltin = (id: string) => id.startsWith("node:");

const bundled = {
  dts: false,
  sourcemap: true,
  outDir: OUT,
  platform: "node",
  target: NODE_TARGET,
  outputOptions: { codeSplitting: false },
  deps: {
    alwaysBundle: (id: string) => !isBuiltin(id) && !isElectron(id),
    neverBundle: isElectron,
  },
} as const;

export default defineConfig({
  root: `${APP_DIR}/src/renderer`,
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  resolve: { alias: { "@": `${APP_DIR}/src/renderer` } },
  server: { port: 5733, strictPort: true },
  build: { outDir: `${APP_DIR}/dist/renderer`, emptyOutDir: true },
  test: {
    // The renderer is Vite's root; tests live across main, preload and renderer.
    root: APP_DIR,
    include: ["src/**/*.test.ts"],
  },
  pack: [
    {
      ...bundled,
      entry: { main: "src/main/index.ts" },
      format: "esm",
      clean: true,
      // The build fails if anything else from node_modules ends up in the bundle.
      deps: { ...bundled.deps, onlyBundle: ["zod", "@ferro/daemon", "@ferro/protocol"] },
    },
    {
      ...bundled,
      // Runs on plain Node, outside Electron, so it may not import electron at all.
      entry: { daemon: "../daemon/src/main.ts" },
      format: "esm",
      clean: false,
      deps: { ...bundled.deps, onlyBundle: ["zod", "@ferro/protocol"] },
    },
    {
      ...bundled,
      // Sandboxed preloads must be one CommonJS file with no imports but electron.
      entry: { preload: "src/preload/index.ts" },
      format: "cjs",
      clean: false,
      deps: { ...bundled.deps, onlyBundle: [] },
    },
  ],
});
