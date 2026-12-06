import { readFileSync } from "node:fs"

interface SimExports {
  memory: WebAssembly.Memory
  grainworks_alloc(bytes: number): number
  grainworks_free(pointer: number, bytes: number): void
  grainworks_step(state: number, stateSize: number, materials: number, materialSize: number, width: number, height: number): void
  grainworks_explode(state: number, stateSize: number, materials: number, materialSize: number, width: number, height: number, x: number, y: number, radius: number): void
}

const file = new URL("./grainworks_sim.wasm", import.meta.url)
const { exports } = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(file)))
const sim = exports as unknown as SimExports

let pointer = 0
let capacity = 0

// wasm growth can detach views, keep renderer memory in node
function stage(state: Uint8Array, materials: Uint8Array) {
  const length = state.length + materials.length
  if (length > capacity) {
    if (capacity > 0) sim.grainworks_free(pointer, capacity)
    pointer = sim.grainworks_alloc(length)
    capacity = length
  }
  const bytes = new Uint8Array(sim.memory.buffer, pointer, length)
  bytes.set(state)
  bytes.set(materials, state.length)
}

export function stepWorld(state: Uint8Array, materials: Uint8Array, width: number, height: number) {
  stage(state, materials)
  sim.grainworks_step(pointer, state.length, pointer + state.length, materials.length, width, height)
  // refresh the view after rust may grow memory
  state.set(new Uint8Array(sim.memory.buffer, pointer, state.length))
}

export function explodeWorld(state: Uint8Array, materials: Uint8Array, width: number, height: number, x: number, y: number, radius: number) {
  stage(state, materials)
  sim.grainworks_explode(pointer, state.length, pointer + state.length, materials.length, width, height, x, y, radius)
  state.set(new Uint8Array(sim.memory.buffer, pointer, state.length))
}
