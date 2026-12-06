import { execFileSync, spawnSync } from "node:child_process"
import { copyFileSync, existsSync } from "node:fs"
import { join } from "node:path"

const target = "wasm32-unknown-unknown"
const env = { ...process.env }

function query(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", env })
  return result.status === 0 ? result.stdout.trim() : undefined
}

// try rustup if rustc lacks the wasm target
if (!env.RUSTC) {
  const targetLib = query("rustc", ["--print", "target-libdir", "--target", target])
  if (!targetLib || !existsSync(targetLib)) {
    env.RUSTC = query("rustup", ["which", "rustc"])
    if (!env.RUSTC) delete env.RUSTC
  }
}

if (process.platform === "darwin") {
  const sysroot = query(env.RUSTC ?? "rustc", ["--print", "sysroot"])
  if (sysroot && existsSync(join(sysroot, "lib", "libLLVM.dylib"))) {
    env.DYLD_LIBRARY_PATH = [join(sysroot, "lib"), env.DYLD_LIBRARY_PATH].filter(Boolean).join(":")
  }
}

try {
  execFileSync("cargo", ["build", "--release", "--manifest-path", "sim/Cargo.toml", "--target", target], {
    env, stdio: "inherit",
  })
  copyFileSync(join("sim", "target", target, "release", "grainworks_sim.wasm"), join("sim", "grainworks_sim.wasm"))
} catch (err) {
  process.exitCode = err.status ?? 1
}
