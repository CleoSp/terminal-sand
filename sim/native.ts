// scriptc links these to rust
declare function rustStep(state: Uint8Array, materials: Uint8Array, width: number, height: number): void
declare function rustExplode(state: Uint8Array, materials: Uint8Array, width: number, height: number, x: number, y: number, radius: number): void

export function stepWorld(state: Uint8Array, materials: Uint8Array, width: number, height: number) {
  rustStep(state, materials, width, height)
}

export function explodeWorld(state: Uint8Array, materials: Uint8Array, width: number, height: number, x: number, y: number, radius: number) {
  rustExplode(state, materials, width, height, x, y, radius)
}
