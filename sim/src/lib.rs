mod world;

use std::slice;
use world::{Material, World};

const MATERIAL_BYTES: usize = 36;
const MATERIAL_COUNT: usize = 172;

// native borrows renderer state, wasm uses offsets into its own buffer
#[unsafe(no_mangle)]
unsafe extern "C" fn grainworks_step(
    state: *mut u8,
    state_len: usize,
    materials: *const u8,
    materials_len: usize,
    width: i32,
    height: i32,
) {
    if let Some(mut world) =
        unsafe { borrow_world(state, state_len, materials, materials_len, width, height) }
    {
        world.step();
    }
}

#[unsafe(no_mangle)]
unsafe extern "C" fn grainworks_explode(
    state: *mut u8,
    state_len: usize,
    materials: *const u8,
    materials_len: usize,
    width: i32,
    height: i32,
    x: i32,
    y: i32,
    radius: i32,
) {
    if let Some(mut world) =
        unsafe { borrow_world(state, state_len, materials, materials_len, width, height) }
        && world.index(x, y).is_some()
        && (1..=64).contains(&radius)
    {
        world.explode(x, y, radius);
    }
}

unsafe fn borrow_world<'a>(
    state: *mut u8,
    state_len: usize,
    materials: *const u8,
    materials_len: usize,
    width: i32,
    height: i32,
) -> Option<World<'a>> {
    if state.is_null() || materials.is_null() || materials_len != MATERIAL_BYTES * MATERIAL_COUNT {
        return None;
    }
    let materials = unsafe { slice::from_raw_parts(materials, materials_len) };
    let materials = std::array::from_fn(|id| {
        let offset = id * MATERIAL_BYTES;
        Material::read(&materials[offset..offset + MATERIAL_BYTES])
    });
    let state = unsafe { slice::from_raw_parts_mut(state, state_len) };
    World::new(state, materials, width, height)
}

#[cfg(target_arch = "wasm32")]
#[unsafe(no_mangle)]
extern "C" fn grainworks_alloc(bytes: usize) -> *mut u32 {
    Box::into_raw(vec![0u32; bytes.div_ceil(4)].into_boxed_slice()).cast()
}

#[cfg(target_arch = "wasm32")]
#[unsafe(no_mangle)]
unsafe extern "C" fn grainworks_free(ptr: *mut u32, bytes: usize) {
    drop(unsafe { Box::from_raw(std::ptr::slice_from_raw_parts_mut(ptr, bytes.div_ceil(4))) });
}
