// match rust field order and alignment
export function createState(cells: number, air: number) {
  const buffer = new ArrayBuffer(12 + cells * 52 + air * 31)
  let offset = 0
  const clock = new Uint32Array(buffer, offset, 3)
  offset += 12
  const temp = new Float32Array(buffer, offset, cells)
  offset += cells * 4
  const momentumX = new Float32Array(buffer, offset, cells)
  offset += cells * 4
  const momentumY = new Float32Array(buffer, offset, cells)
  offset += cells * 4
  const remainderX = new Float32Array(buffer, offset, cells)
  offset += cells * 4
  const remainderY = new Float32Array(buffer, offset, cells)
  offset += cells * 4
  offset += cells * 4 // heat snapshot
  const cargoTemp = new Float32Array(buffer, offset, cells)
  offset += cells * 4
  const photons = new Uint32Array(buffer, offset, cells * 3)
  offset += cells * 12
  const pres = new Float32Array(buffer, offset, air)
  offset += air * 4
  const windX = new Float32Array(buffer, offset, air)
  offset += air * 4
  const windY = new Float32Array(buffer, offset, air)
  offset += air * 4
  const gravityX = new Float32Array(buffer, offset, air)
  offset += air * 4
  const gravityY = new Float32Array(buffer, offset, air)
  offset += air * 4
  offset += air * 8 // current and previous gravity mass
  const life = new Uint16Array(buffer, offset, cells)
  offset += cells * 2
  const el = new Uint8Array(buffer, offset, cells)
  offset += cells
  const meta = new Uint8Array(buffer, offset, cells)
  offset += cells
  const spark = new Uint8Array(buffer, offset, cells)
  offset += cells
  const cool = new Uint8Array(buffer, offset, cells)
  offset += cells
  const seed = new Uint8Array(buffer, offset, cells)
  offset += cells
  const stamp = new Uint8Array(buffer, offset, cells)
  offset += cells
  offset += cells // queued sparks
  const orientation = new Uint8Array(buffer, offset, cells)
  offset += cells
  const walls = new Uint8Array(buffer, offset, cells)
  offset += cells
  const cargoMeta = new Uint8Array(buffer, offset, cells)
  // three extra bytes per air block for masks
  return { bytes: new Uint8Array(buffer), clock, temp, cargoTemp, cargoMeta, photons, orientation, walls, momentumX, momentumY, remainderX, remainderY, gravityX, gravityY, pres, windX, windY, life, el, meta, spark, cool, seed, stamp }
}
