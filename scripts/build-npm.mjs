// Builds the npm package: the game bundled into one JavaScript file that `npx terminal-sand` runs
// (Node won't run TypeScript from inside node_modules), with the simulation's WebAssembly beside it.
import { build } from "esbuild"
import { copyFileSync, mkdirSync, rmSync } from "node:fs"

rmSync("dist", { recursive: true, force: true })
mkdirSync("dist")
await build({
  entryPoints: ["terminal-sand.ts"],
  outfile: "dist/terminal-sand.js",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  // tui is a dependency in its own right; the simulation loader finds the .wasm beside the bundle.
  external: ["tui"],
  banner: { js: "#!/usr/bin/env node" },
  logLevel: "warning",
})
copyFileSync("sim/grainworks_sim.wasm", "dist/grainworks_sim.wasm")
