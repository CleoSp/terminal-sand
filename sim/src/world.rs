mod gravity;
mod machines;
mod optics;

use crate::MATERIAL_COUNT;
use std::mem::size_of;

const ERASE: u8 = 0;
const WALL: u8 = 1;
const STONE: u8 = 2;
const METAL: u8 = 3;
const GLASS: u8 = 4;
const ICE: u8 = 6;
const PLANT: u8 = 7;
const RUST: u8 = 8;
const BATTERY: u8 = 9;
const LAMP: u8 = 10;
const HEATER: u8 = 11;
const COOLER: u8 = 12;
const FOUNT: u8 = 13;
const DRAIN: u8 = 14;
const SALT: u8 = 16;
const SNOW: u8 = 17;
const WATER: u8 = 21;
const BRINE: u8 = 22;
const ACID: u8 = 24;
const MAGMA: u8 = 25;
const STEAM: u8 = 27;
const SMOKE: u8 = 28;
const FIRE: u8 = 30;
const GOLD: u8 = 33;
const CERAMIC: u8 = 35;
const BRICK: u8 = 36;
const QUARTZ: u8 = 37;
const CONCRETE: u8 = 38;
const SPONGE: u8 = 40;
const ASH: u8 = 18;
const FUSE: u8 = 70;
const FUSE_PULSE: u16 = 20;
const FUSE_LIMIT: u16 = 60;
const SHARDS: u8 = 44;
const FROST: u8 = 101;
const GRAVEL: u8 = 45;
const CLAY: u8 = 46;
const CEMENT: u8 = 47;
const YEAST: u8 = 48;
const PROPAGULE: u8 = 49;
const FERTILIZER: u8 = 50;
const WET_CLAY: u8 = 52;
const SLURRY: u8 = 53;
const FOAM: u8 = 58;
const OXYGEN: u8 = 59;
const CARBON_DIOXIDE: u8 = 60;
const ARGON: u8 = 61;
const PLASMA: u8 = 62;
const VENT: u8 = 63;
const SUCTION: u8 = 64;
const FAN: u8 = 65;
const THERMAL_SENSOR: u8 = 66;
const PRESSURE_SENSOR: u8 = 67;
const PROXIMITY_SENSOR: u8 = 68;
const DIODE: u8 = 69;
const HEAT_SWITCH: u8 = 71;
const PIPE_IN: u8 = 72;
const PIPE: u8 = 73;
const PIPE_OUT: u8 = 74;
const PORTAL_IN: u8 = 75;
const PORTAL_OUT: u8 = 76;
const SEND_A: u8 = 77;
const RECV_A: u8 = 78;
const SEND_B: u8 = 79;
const RECV_B: u8 = 80;
const CAPACITOR: u8 = 81;
const LIQUID_FILTER: u8 = 82;
const POWDER_FILTER: u8 = 83;
const GAS_FILTER: u8 = 84;
const POWER_GATE: u8 = 85;
const AIR_GRATE: u8 = 86;
const BEAM: u8 = 87;
const MIRROR: u8 = 88;
const LENS: u8 = 89;
const LIGHT_SOURCE: u8 = 90;
const LIGHT_SENSOR: u8 = 91;
const LIGHT_ABSORBER: u8 = 92;
const ATTRACTOR: u8 = 93;
const REPELLER: u8 = 94;
const GRAVITY_SHIELD: u8 = 95;
const GLYCEROL: u8 = 109;
const ALKALINE: u8 = 110;
const GRAVITY_PUMP: u8 = 113;
const MASS_GRAIN: u8 = 114;
const NEGATIVE_GRAIN: u8 = 115;
const GRAVITY_SENSOR: u8 = 116;
const LATCH: u8 = 117;
const INVERTER: u8 = 118;
const AND_GATE: u8 = 119;
const OSCILLATOR: u8 = 120;
const ONE_SHOT: u8 = 121;
const POWER_MOVER: u8 = 122;
const POWER_DRAIN: u8 = 123;
const POWER_FOUNT: u8 = 124;
const THERMAL_BRIDGE: u8 = 125;
const PRESSURE_VALVE: u8 = 126;
const PRISM: u8 = 127;
const CHARGE_MOTE: u8 = 128;
const RADIANT_MOTE: u8 = 129;
const GLOWSTONE: u8 = 130;
const DIAMOND: u8 = 135;
const LIMESTONE: u8 = 137;
const SUGAR: u8 = 139;
const PIGMENT: u8 = 140;
const INK: u8 = 141;
const IRON_FILINGS: u8 = 104;
const LATHER: u8 = 144;
const NEON: u8 = 146;
const DENSE_MIST: u8 = 148;
const COLOR_FILTER: u8 = 149;
const POSITIVE_SEMI: u8 = 150;
const NEGATIVE_SEMI: u8 = 151;
const INSTANT_WIRE: u8 = 152;
const SWITCH: u8 = 153;
const CONDUCTIVE_WALL: u8 = 154;
const FAN_WALL: u8 = 155;
const GRAVITY_WALL: u8 = 156;
const DETECTOR_WALL: u8 = 157;
const FLASH_CRYSTAL: u8 = 158;
const PULSE_GEL: u8 = 159;
const BURST_POD: u8 = 160;
const DECAY_CRYSTAL: u8 = 161;
const DECAY_MOTE: u8 = 162;
const FUSION_DUST: u8 = 163;
const THERMITE: u8 = 164;
const SHOCK_OIL: u8 = 165;
const FRAG_CHARGE: u8 = 166;
const FROST_CHARGE: u8 = 167;
const SURGE_CHARGE: u8 = 168;
const FIREWORK: u8 = 169;
const PRESSURE_MINE: u8 = 170;
const IMPLOSION_CHARGE: u8 = 171;

const SOLID: u8 = 1;
const POWDER: u8 = 2;
const LIQUID: u8 = 3;
const GAS: u8 = 4;
const NONE: u8 = 255;
const AMBIENT: f64 = 22.0;
const MIN_TEMP: f32 = -273.15;
const MAX_TEMP: f32 = 9725.85;
const GRAVITY_MODE: u32 = 0x1e;
const AIR_HEAT: u32 = 0x20;
// air holds less heat than grains
const AIR_CONTACT: f64 = 0.1;
const AIR_DRIFT: f64 = 0.003;
const BLOCK: i32 = 4;
const SPARK_LEN: u8 = 4;
const BEAM_SPEED: f32 = 4.0;
const SPARK_COOL: u8 = 6;
const THERMITE_HEAT: f32 = 2800.0;
const FRAGMENTS: u32 = 24;
const SURGE_REACH: i32 = 16;
const FIREWORK_FUSE: u16 = 20;
const FLAME_HEAT: f32 = 120.0;
const BLAST_SPEED: f64 = 3.0;
// low bits count solids, high bits seal right and bottom faces
const SOLID_COUNT: u8 = 31;
const SHUT_RIGHT: u8 = 32;
const SHUT_DOWN: u8 = 64;
const AIR_PUSH: f32 = 0.25;
const AIR_KEEP: f32 = 0.97;
const AIR_CARRY: f32 = 0.08;
const AIR_MAX_WIND: f32 = 12.0;
const AIR_FLOW: f32 = 0.4;
const AIR_SMOOTH: f32 = 0.06;
const AIR_PRESSURE_KEEP: f32 = 0.998;
const AIR_EDGE_KEEP: f32 = 0.6;
// hold gate input between battery pulses
const GATE_HOLD: u16 = (SPARK_LEN + SPARK_COOL + 2) as u16;
const NEIGHBORS: [(i32, i32); 8] = [
    (1, 0),
    (-1, 0),
    (0, 1),
    (0, -1),
    (1, 1),
    (-1, 1),
    (1, -1),
    (-1, -1),
];

#[derive(Clone, Copy)]
pub struct Material {
    kind: u8,
    flammability: u8,
    blast: u8,
    conductive: bool,
    high_to: u8,
    low_to: u8,
    solidifies_to: u8,
    burns_to: u8,
    flow: i32,
    density: i16,
    burn: u16,
    conductivity: f32,
    ignition: f32,
    high: f32,
    low: f32,
    initial_temp: f32,
    lifetime: u16,
}

impl Material {
    pub fn read(bytes: &[u8]) -> Self {
        let read_float =
            |offset: usize| f32::from_le_bytes(bytes[offset..offset + 4].try_into().unwrap());
        Self {
            kind: bytes[0],
            flammability: bytes[1],
            blast: bytes[2],
            conductive: bytes[3] != 0,
            high_to: bytes[4],
            low_to: bytes[5],
            solidifies_to: bytes[6],
            burns_to: bytes[7],
            flow: bytes[8].into(),
            density: i16::from_le_bytes([bytes[32], bytes[33]]),
            burn: u16::from_le_bytes([bytes[10], bytes[11]]),
            conductivity: read_float(12),
            ignition: read_float(16),
            high: read_float(20),
            low: read_float(24),
            initial_temp: read_float(28),
            lifetime: u16::from_le_bytes([bytes[34], bytes[35]]),
        }
    }
}

pub struct World<'a> {
    w: i32,
    h: i32,
    bw: i32,
    bh: i32,
    materials: [Material; MATERIAL_COUNT],
    clock: &'a mut [u32],
    temp: &'a mut [f32],
    momentum_x: &'a mut [f32],
    momentum_y: &'a mut [f32],
    remainder_x: &'a mut [f32],
    remainder_y: &'a mut [f32],
    air_temp: &'a mut [f32],
    cargo_temp: &'a mut [f32],
    photons: &'a mut [u32],
    pressure: &'a mut [f32],
    wind_x: &'a mut [f32],
    wind_y: &'a mut [f32],
    gravity_x: &'a mut [f32],
    gravity_y: &'a mut [f32],
    life: &'a mut [u16],
    el: &'a mut [u8],
    meta: &'a mut [u8],
    spark: &'a mut [u8],
    cool: &'a mut [u8],
    seed: &'a mut [u8],
    stamp: &'a mut [u8],
    queued: &'a mut [u8],
    orientation: &'a mut [u8],
    walls: &'a mut [u8],
    cargo_meta: &'a mut [u8],
    blocked: &'a mut [u8],
    gravity_source: &'a mut [f32],
    prev_gravity_source: &'a mut [f32],
    gravity_shield: &'a mut [u8],
    prev_gravity_shield: &'a mut [u8],
    gravity_enabled: bool,
}

fn field<'a, T>(state: &mut &'a mut [u8], count: usize) -> Option<&'a mut [T]> {
    let (data, rest) =
        std::mem::take(state).split_at_mut_checked(count.checked_mul(size_of::<T>())?)?;
    *state = rest;
    // integers and floats allow every bit pattern
    let (prefix, values, suffix) = unsafe { data.align_to_mut::<T>() };
    (prefix.is_empty() && suffix.is_empty()).then_some(values)
}

impl<'a> World<'a> {
    pub fn new(
        mut state: &'a mut [u8],
        materials: [Material; MATERIAL_COUNT],
        w: i32,
        h: i32,
    ) -> Option<Self> {
        if w <= 0 || h <= 0 {
            return None;
        }
        let cells = (w as usize).checked_mul(h as usize)?;
        let bw = (w - 1) / BLOCK + 1;
        let bh = (h - 1) / BLOCK + 1;
        let air = (bw as usize).checked_mul(bh as usize)?;
        Some(Self {
            w,
            h,
            bw,
            bh,
            materials,
            clock: field(&mut state, 3)?,
            temp: field(&mut state, cells)?,
            momentum_x: field(&mut state, cells)?,
            momentum_y: field(&mut state, cells)?,
            remainder_x: field(&mut state, cells)?,
            remainder_y: field(&mut state, cells)?,
            air_temp: field(&mut state, cells)?,
            cargo_temp: field(&mut state, cells)?,
            photons: field(&mut state, cells.checked_mul(3)?)?,
            pressure: field(&mut state, air)?,
            wind_x: field(&mut state, air)?,
            wind_y: field(&mut state, air)?,
            gravity_x: field(&mut state, air)?,
            gravity_y: field(&mut state, air)?,
            gravity_source: field(&mut state, air)?,
            prev_gravity_source: field(&mut state, air)?,
            life: field(&mut state, cells)?,
            el: field(&mut state, cells)?,
            meta: field(&mut state, cells)?,
            spark: field(&mut state, cells)?,
            cool: field(&mut state, cells)?,
            seed: field(&mut state, cells)?,
            stamp: field(&mut state, cells)?,
            queued: field(&mut state, cells)?,
            orientation: field(&mut state, cells)?,
            walls: field(&mut state, cells)?,
            cargo_meta: field(&mut state, cells)?,
            blocked: field(&mut state, air)?,
            gravity_shield: field(&mut state, air)?,
            prev_gravity_shield: field(&mut state, air)?,
            gravity_enabled: false,
        })
    }

    pub fn index(&self, x: i32, y: i32) -> Option<usize> {
        if x < 0 || x >= self.w || y < 0 || y >= self.h {
            return None;
        }
        Some(x as usize + y as usize * self.w as usize)
    }

    fn air_index(&self, x: i32, y: i32) -> usize {
        (x / BLOCK + (y / BLOCK) * self.bw) as usize
    }

    fn mat(&self, e: u8) -> Material {
        self.materials
            .get(e as usize)
            .copied()
            .unwrap_or(self.materials[ERASE as usize])
    }

    fn rnd(&mut self) -> f64 {
        let state = &mut self.clock[1];
        *state ^= *state << 13;
        *state ^= *state >> 17;
        *state ^= *state << 5;
        f64::from(*state) / 4_294_967_296.0
    }

    fn change_material(&mut self, i: usize, e: u8) {
        self.el[i] = e;
        self.orientation[i] = 0;
        self.cargo_meta[i] = 0;
        self.meta[i] = 0;
        self.life[i] = match e {
            FIRE => 12 + (self.rnd() * 30.0) as u16,
            SMOKE => 80 + (self.rnd() * 120.0) as u16,
            _ => self.mat(e).lifetime,
        };
        self.spark[i] = 0;
        self.cool[i] = 0;
        self.momentum_x[i] = 0.0;
        self.momentum_y[i] = 0.0;
        self.remainder_x[i] = 0.0;
        self.remainder_y[i] = 0.0;
    }

    fn place(&mut self, i: usize, e: u8) {
        if e != ERASE && self.wall_blocks_particles(i) {
            return;
        }
        self.change_material(i, e);
        self.temp[i] = self.mat(e).initial_temp;
        self.seed[i] = (self.rnd() * 256.0) as u8;
        if matches!(self.mat(e).kind, POWDER | LIQUID | GAS) {
            self.momentum_x[i] = (self.rnd() * 0.4 - 0.2) as f32;
            self.momentum_y[i] = (self.rnd() * 0.5) as f32;
        }
        if e == MAGMA {
            self.meta[i] = STONE;
        }
    }

    fn swap(&mut self, a: usize, b: usize) {
        self.el.swap(a, b);
        self.orientation.swap(a, b);
        self.cargo_meta.swap(a, b);
        self.cargo_temp.swap(a, b);
        self.meta.swap(a, b);
        self.life.swap(a, b);
        self.temp.swap(a, b);
        self.spark.swap(a, b);
        self.cool.swap(a, b);
        self.seed.swap(a, b);
        self.momentum_x.swap(a, b);
        self.momentum_y.swap(a, b);
        self.remainder_x.swap(a, b);
        self.remainder_y.swap(a, b);
        let tick = self.clock[0] as u8;
        self.stamp[a] = tick;
        self.stamp[b] = tick;
    }

    fn can_enter(&self, a: u8, j: usize, rising: bool) -> bool {
        if self.wall_blocks_particles(j) {
            return false;
        }
        let b = self.el[j];
        if b == ERASE {
            return true;
        }
        if matches!(b, BEAM | CHARGE_MOTE | RADIANT_MOTE | DECAY_MOTE) {
            return false;
        }
        if a == FIRE && self.mat(b).kind == LIQUID {
            return false;
        }
        let heavy_gas = matches!(a, CARBON_DIOXIDE | DENSE_MIST);
        let a = self.mat(a);
        let b = self.mat(b);
        if b.kind == SOLID || b.kind == POWDER {
            return false;
        }
        if rising {
            a.kind == GAS && a.density < b.density
        } else if heavy_gas {
            b.kind == GAS && a.density > b.density
        } else {
            a.kind != GAS && a.density > b.density
        }
    }

    fn try_move(&mut self, i: usize, x: i32, y: i32, rising: bool) -> bool {
        let Some(j) = self.index(x, y) else {
            return false;
        };
        if !self.can_enter(self.el[i], j, rising) {
            return false;
        }
        if self.mat(self.el[j]).kind == LIQUID && self.rnd() < 0.5 {
            return false;
        }
        self.swap(i, j);
        true
    }

    pub fn explode(&mut self, cx: i32, cy: i32, r: i32) {
        for dy in -r..=r {
            for dx in -r..=r {
                let distance_sq = dx * dx + dy * dy;
                if distance_sq > r * r {
                    continue;
                }
                let Some(j) = self.index(cx + dx, cy + dy) else {
                    continue;
                };
                let e = self.el[j];
                if e == WALL || self.wall_blocks_particles(j) {
                    continue;
                }
                let near = 1.0 - f64::from(distance_sq).sqrt() / f64::from(r);
                let material = self.mat(e);
                let chance = match material.kind {
                    GAS => 0.4 + near * 0.6,
                    SOLID => near * if e == METAL || e == GLASS { 0.25 } else { 0.7 },
                    _ if e == ERASE => 0.4 + near * 0.6,
                    _ if material.blast == 0 => near * 0.5,
                    _ => 0.0,
                };
                if self.rnd() < chance {
                    self.change_material(j, FIRE);
                } else if distance_sq > 0 && !matches!(material.kind, SOLID) && e != ERASE {
                    let length = f64::from(distance_sq).sqrt();
                    let speed = (BLAST_SPEED * (0.4 + near)) as f32;
                    self.momentum_x[j] += dx as f32 / length as f32 * speed;
                    self.momentum_y[j] += dy as f32 / length as f32 * speed;
                }
                self.temp[j] = f64::from(self.temp[j]).max(250.0 + near * 1100.0) as f32;
            }
        }
        let reach = (r + BLOCK - 1) / BLOCK;
        let (bx, by) = (cx.div_euclid(BLOCK), cy.div_euclid(BLOCK));
        for oy in -reach..=reach {
            for ox in -reach..=reach {
                let (x, y) = (bx + ox, by + oy);
                if x < 0 || y < 0 || x >= self.bw || y >= self.bh || ox * ox + oy * oy > reach * reach {
                    continue;
                }
                let b = (x + y * self.bw) as usize;
                let near = 1.0 - (f64::from(ox * ox + oy * oy).sqrt() / f64::from(reach + 1));
                self.pressure[b] = (self.pressure[b] + (f64::from(r) * 10.0 * near) as f32).min(200.0);
            }
        }
    }

    fn charge_triggered(&self, x: i32, y: i32, i: usize) -> bool {
        self.spark[i] == SPARK_LEN || self.near_flame(x, y) || self.temp[i] > 400.0
    }

    fn detonate_charge(&mut self, x: i32, y: i32, i: usize, e: u8) {
        match e {
            FRAG_CHARGE => {
                self.change_material(i, SMOKE);
                self.explode(x, y, 4);
                for k in 0..FRAGMENTS {
                    let angle = k as f32 * std::f32::consts::TAU / FRAGMENTS as f32;
                    let (cos, sin) = (angle.cos(), angle.sin());
                    for distance in 2..=6 {
                        let (px, py) = (x + (cos * distance as f32).round() as i32, y + (sin * distance as f32).round() as i32);
                        if let Some(j) = self.index(px, py)
                            && matches!(self.el[j], ERASE | FIRE | SMOKE)
                        {
                            self.place(j, SHARDS);
                            self.temp[j] = 700.0;
                            self.momentum_x[j] = cos * 7.0;
                            self.momentum_y[j] = sin * 7.0;
                            break;
                        }
                    }
                }
            }
            FROST_CHARGE => {
                self.change_material(i, FROST);
                let r = 10;
                for dy in -r..=r {
                    for dx in -r..=r {
                        let distance = f64::from(dx * dx + dy * dy).sqrt();
                        if distance > f64::from(r) {
                            continue;
                        }
                        if let Some(j) = self.index(x + dx, y + dy) {
                            let cold = (-160.0 + distance * 9.0) as f32;
                            self.temp[j] = self.temp[j].min(cold);
                        }
                    }
                }
                let b = self.air_index(x, y);
                self.pressure[b] = (self.pressure[b] + 20.0).min(200.0);
            }
            SURGE_CHARGE => {
                self.change_material(i, SMOKE);
                let r = SURGE_REACH;
                for dy in -r..=r {
                    for dx in -r..=r {
                        if dx * dx + dy * dy > r * r {
                            continue;
                        }
                        if let Some(j) = self.index(x + dx, y + dy)
                            && self.mat(self.el[j]).conductive
                            && self.spark[j] == 0
                            && self.cool[j] == 0
                        {
                            self.spark[j] = SPARK_LEN + 1;
                        }
                    }
                }
            }
            _ => {
                self.change_material(i, ERASE);
                let r = 12;
                let reach = r / BLOCK;
                let (bx, by) = (x.div_euclid(BLOCK), y.div_euclid(BLOCK));
                for oy in -reach..=reach {
                    for ox in -reach..=reach {
                        let (cx, cy) = (bx + ox, by + oy);
                        if cx >= 0 && cy >= 0 && cx < self.bw && cy < self.bh {
                            let b = (cx + cy * self.bw) as usize;
                            self.pressure[b] = -200.0;
                        }
                    }
                }
                for dy in -r..=r {
                    for dx in -r..=r {
                        let distance = f64::from(dx * dx + dy * dy).sqrt();
                        if distance < 1.0 || distance > f64::from(r) {
                            continue;
                        }
                        if let Some(j) = self.index(x + dx, y + dy)
                            && matches!(self.mat(self.el[j]).kind, POWDER | LIQUID | GAS)
                        {
                            let pull = (4.0 * (1.0 - distance / f64::from(r) * 0.5)) as f32;
                            self.momentum_x[j] -= dx as f32 / distance as f32 * pull;
                            self.momentum_y[j] -= dy as f32 / distance as f32 * pull;
                        }
                    }
                }
            }
        }
    }

    fn burst_firework(&mut self, x: i32, y: i32, i: usize) {
        self.change_material(i, SMOKE);
        let colors = 1 + (self.rnd() * 7.0) as u8;
        for (dx, dy) in NEIGHBORS {
            if let Some(j) = self.index(x + dx, y + dy) {
                self.emit_photon(j, (dy as f32).atan2(dx as f32), colors.min(7), 40);
            }
        }
        for k in 0..12 {
            let angle = k as f32 * std::f32::consts::TAU / 12.0;
            let (px, py) = (x + (angle.cos() * 2.0).round() as i32, y + (angle.sin() * 2.0).round() as i32);
            if let Some(j) = self.index(px, py)
                && self.el[j] == ERASE
            {
                self.place(j, FIRE);
                self.life[j] = 20;
                self.momentum_x[j] = angle.cos() * 4.0;
                self.momentum_y[j] = angle.sin() * 4.0;
            }
        }
        let b = self.air_index(x, y);
        self.pressure[b] = (self.pressure[b] + 8.0).min(200.0);
    }

    fn near_flame(&self, x: i32, y: i32) -> bool {
        NEIGHBORS.iter().any(|&(dx, dy)| {
            self.index(x + dx, y + dy)
                .is_some_and(|i| matches!(self.el[i], FIRE | MAGMA))
        })
    }

    fn neighbor(&mut self, x: i32, y: i32, diagonals: bool) -> Option<usize> {
        let count = if diagonals { 8.0 } else { 4.0 };
        let (dx, dy) = NEIGHBORS[(self.rnd() * count) as usize];
        self.index(x + dx, y + dy)
    }

    fn adjacent(&self, x: i32, y: i32, matches: impl Fn(usize) -> bool) -> Option<usize> {
        NEIGHBORS
            .iter()
            .find_map(|&(dx, dy)| self.index(x + dx, y + dy).filter(|&i| matches(i)))
    }

    fn react_new_material(&mut self, e: u8, x: i32, y: i32, i: usize) -> bool {
        match e {
            CLAY | CEMENT => {
                if let Some(j) = self.adjacent(x, y, |j| self.el[j] == WATER)
                    && self.rnd() < 0.2
                {
                    let wet = if e == CLAY { WET_CLAY } else { SLURRY };
                    self.change_material(i, wet);
                    self.change_material(j, ERASE);
                    return true;
                }
            }
            SLURRY | PLASMA => {
                self.life[i] = self.life[i].saturating_sub(1);
                if self.life[i] == 0 {
                    let settled = match e {
                        SLURRY => CONCRETE,
                        _ if self.meta[i] == NEON => NEON,
                        _ => ARGON,
                    };
                    self.change_material(i, settled);
                    return true;
                }
            }
            SPONGE => {
                if self.temp[i] > 105.0 && self.meta[i] > 0 {
                    if let Some(j) = self.adjacent(x, y, |j| self.el[j] == ERASE && !self.wall_blocks_particles(j)) {
                        self.place(j, STEAM);
                        self.meta[i] -= 1;
                        self.temp[i] -= 8.0;
                    }
                } else if self.meta[i] < 8
                    && let Some(j) = self.adjacent(x, y, |j| self.el[j] == WATER)
                {
                    self.change_material(j, ERASE);
                    self.meta[i] += 1;
                }
            }
            FOAM => {
                if self.rnd() < 0.025 {
                    self.change_material(i, WATER);
                    return true;
                }
            }
            OXYGEN | CARBON_DIOXIDE => {
                if let Some(j) = self.adjacent(x, y, |j| self.el[j] == FIRE) {
                    if e == OXYGEN {
                        self.life[j] = self.life[j].saturating_add(1).min(40);
                        if self.rnd() < 0.08 {
                            self.change_material(i, FIRE);
                            self.temp[i] = 900.0;
                            return true;
                        }
                    } else {
                        self.life[j] = self.life[j].saturating_sub(5);
                    }
                }
            }
            YEAST => {
                if (30.0..=60.0).contains(&self.temp[i])
                    && let Some(j) = self.adjacent(x, y, |j| self.el[j] == WATER)
                    && self.rnd() < 0.08
                {
                    self.change_material(j, CARBON_DIOXIDE);
                    self.change_material(i, FOAM);
                    return true;
                }
            }
            PROPAGULE | FERTILIZER => {
                let substrate = if e == PROPAGULE { CLAY } else { PLANT };
                let damp = e == FERTILIZER
                    || self
                        .adjacent(x, y, |j| matches!(self.el[j], WATER | WET_CLAY))
                        .is_some();
                let chance = if e == PROPAGULE { 0.12 } else { 0.03 };
                if damp
                    && self.adjacent(x, y, |j| self.el[j] == substrate).is_some()
                    && self.rnd() < chance
                {
                    self.change_material(i, PLANT);
                    return true;
                }
            }
            _ => {}
        }
        false
    }

    // true means this cell is done for the frame
    fn pressure_fracture(&mut self, e: u8, x: i32, y: i32, i: usize) -> bool {
        let (threshold, rubble) = match e {
            GLASS | LENS => (16.0, SHARDS),
            ICE => (20.0, SNOW),
            BRICK => (25.0, GRAVEL),
            QUARTZ | CERAMIC => (43.0, SHARDS),
            STONE | CONCRETE => (60.0, GRAVEL),
            RUST => (65.0, GRAVEL),
            METAL => (90.0, IRON_FILINGS),
            _ => return false,
        };
        let local = self.pressure[self.air_index(x, y)].abs();
        let exposed = local > threshold || NEIGHBORS[..4].iter().any(|&(dx, dy)| {
            let (nx, ny) = (x + dx, y + dy);
            self.index(nx, ny).is_some_and(|j| {
                !self.air_blocks(j) && self.pressure[self.air_index(nx, ny)].abs() > threshold
            })
        });
        if !exposed {
            return false;
        }
        self.change_material(i, rubble);
        true
    }

    fn react(&mut self, x: i32, y: i32, i: usize) -> bool {
        let mut e = self.el[i];
        if self.pressure_fracture(e, x, y, i) {
            return true;
        }
        match e {
            FLASH_CRYSTAL if self.spark[i] == SPARK_LEN => {
                self.change_material(i, SMOKE);
                for (sector, j) in self.neighbors_of(i).into_iter().enumerate() {
                    if let Some(j) = j && self.can_enter(DECAY_MOTE, j, false) {
                        let (dx, dy) = NEIGHBORS[sector];
                        self.emit_photon(j, (dy as f32).atan2(dx as f32), 7, 24);
                    }
                }
                return true;
            }
            PULSE_GEL if self.pressure[self.air_index(x, y)].abs() > 20.0 => {
                self.change_material(i, FOAM);
                let b = self.air_index(x, y);
                self.pressure[b] = (self.pressure[b] + 16.0).clamp(-200.0, 200.0);
                return true;
            }
            THERMITE if self.life[i] != 0 => {
                self.temp[i] = self.temp[i].max(THERMITE_HEAT);
                for (dx, dy) in NEIGHBORS[..4].iter().copied() {
                    if let Some(j) = self.index(x + dx, y + dy)
                        && !matches!(self.el[j], ERASE | WALL)
                    {
                        self.temp[j] = (self.temp[j] + 250.0).min(THERMITE_HEAT).max(self.temp[j]);
                    }
                }
            }
            SHOCK_OIL if self.pressure[self.air_index(x, y)].abs() > 30.0 => {
                self.change_material(i, FIRE);
                self.explode(x, y, 10);
                return true;
            }
            FRAG_CHARGE | FROST_CHARGE | SURGE_CHARGE | IMPLOSION_CHARGE if self.charge_triggered(x, y, i) => {
                self.detonate_charge(x, y, i, e);
                return true;
            }
            PRESSURE_MINE => {
                let felt = NEIGHBORS[..4].iter().any(|&(dx, dy)| {
                    let (nx, ny) = (x + dx, y + dy);
                    self.index(nx, ny).is_some_and(|j| {
                        !self.air_blocks(j) && self.pressure[self.air_index(nx, ny)].abs() > 12.0
                    })
                });
                // life of one means impact or flame
                if felt || self.life[i] == 1 || self.near_flame(x, y) {
                    self.change_material(i, FIRE);
                    self.explode(x, y, 7);
                    return true;
                }
                return true;
            }
            FIREWORK => {
                if self.life[i] == 0 {
                    if self.near_flame(x, y) || self.temp[i] > 200.0 || self.spark[i] != 0 {
                        self.life[i] = FIREWORK_FUSE;
                    }
                } else {
                    self.life[i] -= 1;
                    if self.life[i] == 0 {
                        self.burst_firework(x, y, i);
                        return true;
                    }
                    self.momentum_y[i] = -4.0;
                    self.momentum_x[i] += (self.rnd() as f32 - 0.5) * 0.3;
                    if let Some(j) = self.index(x, y + 1)
                        && self.el[j] == ERASE
                        && self.rnd() < 0.7
                    {
                        self.place(j, FIRE);
                        self.life[j] = 6;
                    }
                }
            }
            BURST_POD => {
                if self.life[i] > 0 {
                    self.life[i] -= 1;
                    if self.life[i] == 0 {
                        self.explode(x, y, 5);
                        return true;
                    }
                } else if self.spark[i] == SPARK_LEN || self.near_flame(x, y) {
                    self.life[i] = 24;
                }
            }
            DECAY_CRYSTAL => {
                if self.rnd() < 0.002 && let Some(j) = self.empty_port(i) {
                    self.place(j, DECAY_MOTE);
                    if self.rnd() < 0.05 {
                        self.change_material(i, GLOWSTONE);
                    }
                }
            }
            DECAY_MOTE | CHARGE_MOTE | RADIANT_MOTE => {
                self.move_energy_mote(x, y, i, e);
                return true;
            }
            POWER_MOVER | POWER_DRAIN | POWER_FOUNT | THERMAL_BRIDGE => {
                self.react_device(x, y, i, e);
                return true;
            }
            BEAM => {
                let angle = [0.0, std::f32::consts::PI, std::f32::consts::FRAC_PI_2, -std::f32::consts::FRAC_PI_2];
                self.emit_photon(i, angle[usize::from(self.meta[i] & 3)], 7, self.life[i]);
                self.change_material(i, ERASE);
                return true;
            }
            LIGHT_SOURCE => self.emit_light(i),
            GLOWSTONE => {
                if self.life[i] > 0 {
                    self.life[i] -= 1;
                    if self.life[i].is_multiple_of(3)
                        && let Some(j) = self.index(x + 1, y)
                        && self.el[j] == ERASE && !self.wall_blocks_particles(j)
                    {
                        self.emit_photon(j, 0.0, 7, 150);
                    }
                }
            }
            SUGAR | PIGMENT => {
                if let Some(j) = self.adjacent(x, y, |j| self.el[j] == WATER)
                    && self.rnd() < 0.18
                {
                    self.change_material(j, if e == SUGAR { GLYCEROL } else { INK });
                    self.change_material(i, ERASE);
                    return true;
                }
            }
            LIMESTONE => {
                if let Some(j) = self.adjacent(x, y, |j| self.el[j] == ACID) {
                    self.change_material(j, WATER);
                    self.change_material(i, CARBON_DIOXIDE);
                    return true;
                }
            }
            LATHER => {
                let b = self.air_index(x, y);
                let (wx, wy) = self.wind_at(b);
                if wx.abs() + wy.abs() > 1.4 && self.rnd() < 0.08 {
                    self.change_material(i, FOAM);
                    return true;
                }
            }
            ALKALINE => {
                if let Some(j) = self.adjacent(x, y, |j| self.el[j] == ACID) {
                    self.change_material(j, BRINE);
                    self.change_material(i, WATER);
                    return true;
                }
            }
            _ => {}
        }
        let t = self.temp[i];
        let material = self.mat(e);
        let pressure_offset = if matches!(e, WATER | BRINE | STEAM) {
            self.pressure[self.air_index(x, y)] * 0.22
        } else {
            0.0
        };

        if e == MAGMA {
            let into = if self.meta[i] == 0 {
                STONE
            } else {
                self.meta[i]
            };
            if t < self.mat(into).high - 60.0 {
                self.change_material(i, into);
                return false;
            }
        } else if material.high_to != NONE && t > material.high + pressure_offset {
            let into = material.high_to;
            let next = if e == BRINE && self.rnd() < 0.3 {
                SALT
            } else {
                into
            };
            self.change_material(i, next);
            if into == MAGMA {
                self.meta[i] = material.solidifies_to;
            }
            e = self.el[i];
        } else if material.low_to != NONE
            && t < material.low + if e == STEAM { pressure_offset } else { 0.0 }
            && (e != STEAM || self.rnd() < 0.01)
        {
            self.change_material(i, material.low_to);
            e = self.el[i];
        }

        if e > FIRE && self.react_new_material(e, x, y, i) {
            return true;
        }
        match e {
            FIRE => {
                if let Some(j) = self.adjacent(x, y, |j| matches!(self.el[j], WATER | BRINE | FOAM)) {
                    if self.rnd() < 0.5 {
                        self.change_material(j, STEAM);
                        self.temp[j] = 110.0;
                    }
                    self.change_material(i, SMOKE);
                    self.temp[i] = 120.0;
                    return true;
                }
                self.temp[i] = t.max(850.0);
                for (dx, dy) in NEIGHBORS[..4].iter().copied() {
                    if let Some(j) = self.index(x + dx, y + dy)
                        && !matches!(self.el[j], ERASE | FIRE | WALL)
                        && self.mat(self.el[j]).kind != GAS
                    {
                        self.temp[j] = (self.temp[j] + FLAME_HEAT).min(850.0).max(self.temp[j]);
                    }
                }
                self.life[i] = self.life[i].saturating_sub(1);
                if self.life[i] == 0 {
                    let residue = if self.rnd() < 0.35 { SMOKE } else { ERASE };
                    self.change_material(i, residue);
                    return true;
                }
            }
            SMOKE => {
                self.life[i] = self.life[i].saturating_sub(1);
                if self.life[i] == 0 {
                    self.change_material(i, ERASE);
                    return true;
                }
            }
            HEATER | COOLER => {
                self.temp[i] = self.mat(e).initial_temp;
                return true;
            }
            FOUNT => {
                if self.meta[i] == 0 {
                    for (dx, dy) in NEIGHBORS {
                        let Some(j) = self.index(x + dx, y + dy) else {
                            continue;
                        };
                        let other = self.el[j];
                        if !matches!(other, ERASE | FOUNT | DRAIN | WALL) {
                            self.meta[i] = other;
                            break;
                        }
                    }
                } else if let Some(j) = self.neighbor(x, y, false)
                    && self.el[j] == ERASE && !self.wall_blocks_particles(j)
                    && self.rnd() < 0.5
                {
                    self.place(j, self.meta[i]);
                }
                return true;
            }
            DRAIN => {
                for (dx, dy) in NEIGHBORS {
                    let Some(j) = self.index(x + dx, y + dy) else {
                        continue;
                    };
                    if self.el[j] != ERASE && self.mat(self.el[j]).kind != SOLID {
                        self.change_material(j, ERASE);
                        self.temp[j] = AMBIENT as f32;
                    }
                }
                return true;
            }
            ACID => {
                if let Some(j) = self.neighbor(x, y, true) {
                    let other = self.el[j];
                    if !matches!(
                        other,
                        ERASE
                            | ACID
                            | WATER
                            | ALKALINE
                            | WALL
                            | GLASS
                            | DRAIN
                            | FOUNT
                            | GOLD
                            | CERAMIC
                            | DIAMOND
                            | LIMESTONE
                    ) && self.mat(other).kind != GAS
                        && self.rnd() < 0.05
                    {
                        let residue = if self.rnd() < 0.3 { SMOKE } else { ERASE };
                        self.change_material(j, residue);
                        self.temp[i] += 15.0;
                        if self.rnd() < 0.3 {
                            self.change_material(i, ERASE);
                            return true;
                        }
                    }
                }
            }
            PLANT => {
                if let Some(j) = self.neighbor(x, y, true)
                    && self.el[j] == WATER
                    && self.rnd() < 0.015
                {
                    self.change_material(j, PLANT);
                }
            }
            SALT => {
                if let Some(j) = self.neighbor(x, y, true) {
                    if self.el[j] == WATER && self.rnd() < 0.05 {
                        self.change_material(j, BRINE);
                        self.change_material(i, ERASE);
                        return true;
                    }
                    if matches!(self.el[j], ICE | SNOW) && self.rnd() < 0.03 {
                        self.change_material(j, BRINE);
                        self.temp[j] = self.temp[j].max(-10.0);
                        if self.rnd() < 0.3 {
                            self.change_material(i, ERASE);
                            return true;
                        }
                    }
                }
            }
            BRINE => {
                if let Some(j) = self.neighbor(x, y, true)
                    && matches!(self.el[j], ICE | SNOW)
                    && self.rnd() < 0.01
                {
                    self.change_material(j, BRINE);
                    self.temp[j] = self.temp[j].max(-10.0);
                    if self.rnd() < 0.3 {
                        self.change_material(i, WATER);
                        self.temp[i] = self.temp[i].max(0.5);
                    }
                }
            }
            METAL => {
                if let Some(j) = self.neighbor(x, y, false)
                    && ((self.el[j] == WATER && self.rnd() < 0.0005)
                        || (self.el[j] == BRINE && self.rnd() < 0.004))
                {
                    self.change_material(i, RUST);
                    return true;
                }
            }
            MAGMA => {
                if let Some(j) = self.neighbor(x, y, false) {
                    match self.el[j] {
                        WATER | BRINE => {
                            self.change_material(j, STEAM);
                            self.temp[j] = 130.0;
                            self.temp[i] -= 150.0;
                        }
                        ICE | SNOW => {
                            self.change_material(j, WATER);
                            self.temp[i] -= 60.0;
                        }
                        _ => {}
                    }
                }
            }
            _ => {}
        }

        let material = self.mat(e);
        if material.flammability != 0 {
            // water stops solid fuel from burning, oil still burns
            if material.kind != LIQUID
                && let Some(j) = self.adjacent(x, y, |j| matches!(self.el[j], WATER | BRINE | FOAM))
            {
                if self.life[i] != 0 || self.temp[i] > material.ignition {
                    self.life[i] = 0;
                    self.temp[i] = self.temp[i].min((material.ignition - 40.0).max(AMBIENT as f32));
                    if self.rnd() < 0.3 {
                        self.change_material(j, STEAM);
                        self.temp[j] = 110.0;
                    }
                }
                return material.kind == SOLID;
            }
            if self.life[i] != 0 {
                self.temp[i] = self.temp[i].max(750.0);
                // sealed fuel smoulders without burning down
                let breathes = NEIGHBORS[..4].iter().any(|&(dx, dy)| {
                    self.index(x + dx, y + dy).is_some_and(|k| {
                        let o = self.el[k];
                        o == ERASE || (self.mat(o).kind == GAS && o != CARBON_DIOXIDE)
                    })
                });
                if !breathes {
                    return material.kind == SOLID;
                }
                self.life[i] -= 1;
                if self.life[i] == 0 {
                    let residue = if material.burns_to != NONE && self.rnd() < 0.4 {
                        material.burns_to
                    } else {
                        FIRE
                    };
                    self.change_material(i, residue);
                    return true;
                }
                if let Some(j) = self.neighbor(x, y, true)
                    && self.el[j] == ERASE && !self.wall_blocks_particles(j)
                    && self.rnd() < 0.3
                {
                    self.change_material(j, FIRE);
                    self.temp[j] = 900.0;
                }
            } else if self.temp[i] > material.ignition
                || (self.near_flame(x, y) && self.rnd() < f64::from(material.flammability) / 100.0)
            {
                if material.blast != 0 {
                    self.change_material(i, FIRE);
                    self.explode(x, y, material.blast.into());
                    return true;
                }
                if material.burn != 0 {
                    self.life[i] = (f64::from(material.burn) * (0.6 + self.rnd() * 0.8)) as u16;
                    self.temp[i] = self.temp[i].max(750.0);
                } else {
                    self.change_material(i, FIRE);
                    self.temp[i] = self.temp[i].max(800.0);
                    return true;
                }
            }
        }
        material.kind == SOLID || e == ERASE
    }

    fn direction(&mut self) -> i32 {
        if self.rnd() < 0.5 { -1 } else { 1 }
    }

    fn move_particle(&mut self, x: i32, y: i32, i: usize) {
        let e = self.el[i];
        let material = self.mat(e);
        let b = self.air_index(x, y);
        let (wx, _) = self.wind_at(b);
        let vertical = if material.kind == GAS && !matches!(e, CARBON_DIOXIDE | DENSE_MIST) {
            -1
        } else {
            1
        };
        if !matches!(material.kind, POWDER | LIQUID | GAS) {
            return;
        }
        if self.cross_barrier(i, x, y, 0, vertical) {
            return;
        }
        if let Some(dx) = if wx.abs() > 0.6 {
            Some(wx.signum() as i32)
        } else {
            None
        } && self.cross_barrier(i, x, y, dx, 0)
        {
            return;
        }
        if self.move_under_gravity(x, y, i) {
            return;
        }
        let d = self.direction();
        // sideways flow lets filters work as walls
        if self.stamp[i] != self.clock[0] as u8 && self.el[i] == e {
            let (dy, ok) = match material.kind {
                LIQUID | GAS => (0, true),
                POWDER => (1, true),
                _ => (0, false),
            };
            if ok && !self.cross_barrier(i, x, y, d, dy) {
                self.cross_barrier(i, x, y, -d, dy);
            }
        }
    }


    fn wall_blocks_particles(&self, i: usize) -> bool {
        matches!(self.walls[i], CONDUCTIVE_WALL | FAN_WALL | GRAVITY_WALL)
    }

    fn air_blocks(&self, i: usize) -> bool {
        let e = self.el[i];
        matches!(self.walls[i], CONDUCTIVE_WALL | GRAVITY_WALL)
            || !matches!(e, AIR_GRATE | GAS_FILTER | VENT | SUCTION | FAN)
            && self.mat(e).kind == SOLID
    }

    /// a face seals when every lane hits a solid
    fn face_blocked(&self, cx: i32, cy: i32, along: (i32, i32)) -> bool {
        for lane in 0..BLOCK {
            let mut sealed = false;
            for step in 2..2 + BLOCK {
                let (x, y) = if along.0 == 1 {
                    (cx * BLOCK + step, cy * BLOCK + lane)
                } else {
                    (cx * BLOCK + lane, cy * BLOCK + step)
                };
                if let Some(i) = self.index(x, y)
                    && self.air_blocks(i)
                {
                    sealed = true;
                    break;
                }
            }
            if !sealed {
                return false;
            }
        }
        true
    }

    fn wind_at(&self, b: usize) -> (f64, f64) {
        let stride = self.bw as usize;
        let x = (b % stride) as i32;
        let left = if x > 0 { self.wind_x[b - 1] } else { 0.0 };
        let up = if b >= stride { self.wind_y[b - stride] } else { 0.0 };
        (
            f64::from(self.wind_x[b] + left) * 0.5,
            f64::from(self.wind_y[b] + up) * 0.5,
        )
    }

    // pressure at cell centers, wind on right and bottom faces
    fn step_air(&mut self) {
        self.blocked.fill(0);
        self.gravity_source.fill(0.0);
        self.gravity_shield.fill(0);
        for y in 0..self.h {
            for x in 0..self.w {
                let i = self.index(x, y).unwrap();
                let b = self.air_index(x, y);
                match self.walls[i] {
                    FAN_WALL => {
                        let (dx, dy) = self.facing(i);
                        self.wind_x[b] = (self.wind_x[b] + dx as f32 * 0.12).clamp(-12.0, 12.0);
                        self.wind_y[b] = (self.wind_y[b] + dy as f32 * 0.12).clamp(-12.0, 12.0);
                    }
                    GRAVITY_WALL => self.gravity_shield[b] = 1,
                    _ => {}
                }
                match self.el[i] {
                    VENT => self.pressure[b] = (self.pressure[b] + 0.75).min(200.0),
                    SUCTION => self.pressure[b] = (self.pressure[b] - 0.75).max(-200.0),
                    FAN => self.wind_x[b] = (self.wind_x[b] + 0.55).min(12.0),
                    AIR_GRATE | GAS_FILTER => {}
                    ATTRACTOR | REPELLER => {
                        self.gravity_enabled = true;
                        self.gravity_source[b] += if self.el[i] == ATTRACTOR { 1.0 } else { -1.0 };
                        self.blocked[b] += 1;
                    }
                    MASS_GRAIN | NEGATIVE_GRAIN => {
                        self.gravity_enabled = true;
                        self.gravity_source[b] += if self.el[i] == MASS_GRAIN {
                            0.45
                        } else {
                            -0.45
                        };
                    }
                    GRAVITY_PUMP => {
                        if self.spark[i] > 0 {
                            self.gravity_enabled = true;
                            self.gravity_source[b] +=
                                ((self.temp[i] - AMBIENT as f32) / 45.0).clamp(-4.0, 4.0);
                        }
                        self.blocked[b] += 1;
                    }
                    GRAVITY_SHIELD => {
                        self.gravity_shield[b] = 1;
                        self.blocked[b] += 1;
                    }
                    _ if self.air_blocks(i) => self.blocked[b] += 1,
                    _ => {}
                }
            }
        }
        let (bw, bh) = (self.bw, self.bh);
        let stride = bw as usize;
        for cy in 0..bh {
            for cx in 0..bw {
                let b = (cx + cy * bw) as usize;
                if cx + 1 < bw && self.face_blocked(cx, cy, (1, 0)) {
                    self.blocked[b] |= SHUT_RIGHT;
                }
                if cy + 1 < bh && self.face_blocked(cx, cy, (0, 1)) {
                    self.blocked[b] |= SHUT_DOWN;
                }
            }
        }
        let solid = |world: &Self, b: usize| world.blocked[b] & SOLID_COUNT >= 8;
        let old_x = self.wind_x.to_vec();
        let old_y = self.wind_y.to_vec();
        for cy in 0..bh {
            for cx in 0..bw {
                let b = (cx + cy * bw) as usize;
                let open_x = cx + 1 < bw
                    && self.blocked[b] & SHUT_RIGHT == 0
                    && !solid(self, b)
                    && !solid(self, b + 1);
                let open_y = cy + 1 < bh
                    && self.blocked[b] & SHUT_DOWN == 0
                    && !solid(self, b)
                    && !solid(self, b + stride);
                self.wind_x[b] = if open_x {
                    let w = old_x[b];
                    let upstream = if w > 0.0 && cx > 0 {
                        old_x[b - 1]
                    } else if w < 0.0 && cx + 2 < bw {
                        old_x[b + 1]
                    } else {
                        w
                    };
                    let carried = w + (upstream - w) * (w.abs() * AIR_CARRY).min(0.5);
                    ((carried + (self.pressure[b] - self.pressure[b + 1]) * AIR_PUSH) * AIR_KEEP)
                        .clamp(-AIR_MAX_WIND, AIR_MAX_WIND)
                } else {
                    0.0
                };
                self.wind_y[b] = if open_y {
                    let w = old_y[b];
                    let upstream = if w > 0.0 && cy > 0 {
                        old_y[b - stride]
                    } else if w < 0.0 && cy + 2 < bh {
                        old_y[b + stride]
                    } else {
                        w
                    };
                    let carried = w + (upstream - w) * (w.abs() * AIR_CARRY).min(0.5);
                    ((carried + (self.pressure[b] - self.pressure[b + stride]) * AIR_PUSH)
                        * AIR_KEEP)
                        .clamp(-AIR_MAX_WIND, AIR_MAX_WIND)
                } else {
                    0.0
                };
            }
        }
        // air leaks faster at the edges
        let old_p = self.pressure.to_vec();
        for cy in 0..bh {
            for cx in 0..bw {
                let b = (cx + cy * bw) as usize;
                if solid(self, b) {
                    self.pressure[b] = 0.0;
                    continue;
                }
                let left = if cx > 0 { self.wind_x[b - 1] } else { 0.0 };
                let up = if cy > 0 { self.wind_y[b - stride] } else { 0.0 };
                let inflow = left - self.wind_x[b] + up - self.wind_y[b];
                let own = old_p[b];
                let mut sum = 0.0;
                let mut open = 0.0;
                let neighbors = [
                    (cx > 0 && self.blocked[b - 1] & SHUT_RIGHT == 0, b.wrapping_sub(1)),
                    (cx + 1 < bw && self.blocked[b] & SHUT_RIGHT == 0, b + 1),
                    (cy > 0 && self.blocked[b.wrapping_sub(stride)] & SHUT_DOWN == 0, b.wrapping_sub(stride)),
                    (cy + 1 < bh && self.blocked[b] & SHUT_DOWN == 0, b + stride),
                ];
                for (is_open, n) in neighbors {
                    if is_open && !solid(self, n) {
                        sum += old_p[n];
                        open += 1.0;
                    }
                }
                let smooth = if open > 0.0 { (sum / open - own) * AIR_SMOOTH } else { 0.0 };
                let edge = cx == 0 || cy == 0 || cx + 1 == bw || cy + 1 == bh;
                let keep = if edge { AIR_EDGE_KEEP } else { AIR_PRESSURE_KEEP };
                self.pressure[b] = ((own + inflow * AIR_FLOW + smooth) * keep).clamp(-200.0, 200.0);
            }
        }
    }

    fn circuit_element(&self, i: usize) -> u8 {
        match self.walls[i] {
            CONDUCTIVE_WALL => CONDUCTIVE_WALL,
            DETECTOR_WALL if self.mat(self.el[i]).kind != SOLID => DETECTOR_WALL,
            _ => self.el[i],
        }
    }

    fn output_allows(&self, e: u8, i: usize, direction: (i32, i32)) -> bool {
        match e {
            DIODE | LATCH | INVERTER | AND_GATE | CAPACITOR | ONE_SHOT => self.facing(i) == direction,
            SWITCH => self.meta[i] != 0,
            _ => true,
        }
    }

    fn delay_steps(&self, i: usize) -> u16 {
        (14.0 + ((self.temp[i] - AMBIENT as f32) / 75.0).round() * 6.0)
            .clamp(1.0, 250.0) as u16
    }

    fn emits_power(&self, e: u8, i: usize, x: i32, y: i32, channels: [bool; 2]) -> bool {
        match e {
            BATTERY => true,
            DETECTOR_WALL => matches!(self.mat(self.el[i]).kind, POWDER | LIQUID | GAS),
            GRAVITY_SENSOR => {
                let b = self.air_index(x, y);
                self.gravity_enabled && self.gravity_x[b].hypot(self.gravity_y[b]) > 0.42
            }
            OSCILLATOR => self.life[i] == 0,
            LATCH => self.meta[i] != 0,
            INVERTER => self.life[i] == 0,
            AND_GATE => self.life[i] != 0 && self.meta[i] != 0,
            RECV_A => channels[0],
            RECV_B => channels[1],
            LIGHT_SENSOR => self.life[i] == 1,
            // life and meta each hold one pulse
            CAPACITOR => self.life[i] == 1 || self.meta[i] == 1,
            SEND_A | SEND_B | LIGHT_SOURCE => false,
            THERMAL_SENSOR => self.temp[i] >= 80.0,
            PRESSURE_SENSOR => self.pressure[self.air_index(x, y)].abs() >= 9.0,
            PROXIMITY_SENSOR => self
                .adjacent(x, y, |j| matches!(self.mat(self.el[j]).kind, POWDER | LIQUID))
                .is_some(),
            HEAT_SWITCH => self.spark[i] == SPARK_LEN && self.temp[i] >= 70.0,
            _ => self.spark[i] == SPARK_LEN,
        }
    }

    fn step_power(&mut self) {
        self.queued.fill(0);
        let mut channels = [false; 2];
        for (i, &e) in self.el.iter().enumerate() {
            if self.spark[i] == SPARK_LEN && matches!(e, SEND_A | SEND_B) {
                channels[usize::from(e == SEND_B)] = true;
            }
        }
        let mut instant = std::collections::VecDeque::new();
        for i in 0..self.el.len() {
            let e = self.circuit_element(i);
            if self.spark[i] != SPARK_LEN
                && !matches!(
                    e,
                    BATTERY
                        | DETECTOR_WALL
                        | THERMAL_SENSOR
                        | PRESSURE_SENSOR
                        | PROXIMITY_SENSOR
                        | RECV_A
                        | RECV_B
                        | LIGHT_SENSOR
                        | CAPACITOR
                        | GRAVITY_SENSOR
                        | OSCILLATOR
                        | LATCH
                        | INVERTER
                        | AND_GATE
                )
            {
                continue;
            }
            let x = (i % self.w as usize) as i32;
            let y = (i / self.w as usize) as i32;
            let (fx, fy) = self.facing(i);
            let input = |dx: i32, dy: i32, fresh: bool| {
                self.index(x + dx, y + dy).is_some_and(|j| {
                    let source = self.circuit_element(j);
                    self.output_allows(source, j, (-dx, -dy))
                        && (self.emits_power(source, j, x + dx, y + dy, channels)
                            || (!fresh && self.mat(source).conductive && source != CAPACITOR
                                && self.spark[j] != 0))
                })
            };
            match e {
                LATCH if input(-fy, fx, true) => self.meta[i] = 0,
                LATCH if input(fy, -fx, true) => self.meta[i] = 1,
                INVERTER if input(-fx, -fy, false) => self.life[i] = GATE_HOLD,
                AND_GATE => {
                    let top = input(fy, -fx, false);
                    let bottom = input(-fy, fx, false);
                    if top { self.life[i] = GATE_HOLD; }
                    if bottom { self.meta[i] = GATE_HOLD as u8; }
                }
                _ => {}
            }
            if e == INSTANT_WIRE && self.spark[i] == SPARK_LEN { instant.push_back(i); }
            if !self.emits_power(e, i, x, y, channels) {
                continue;
            }
            for (dx, dy) in NEIGHBORS[..4].iter().copied() {
                if !self.output_allows(e, i, (dx, dy)) {
                    continue;
                }
                let Some(j) = self.index(x + dx, y + dy) else { continue };
                let target = self.circuit_element(j);
                if self.queue_power(e, j, (dx, dy), &mut instant) {
                    continue;
                }
                let other = self.mat(target);
                if self.spark[i] == SPARK_LEN {
                    if matches!(target, ARGON | NEON) {
                        self.place(j, PLASMA);
                        self.meta[j] = target;
                    } else if other.flammability != 0 {
                        self.temp[j] = self.temp[j].max(other.ignition + 50.0);
                    }
                }
            }
        }
        while let Some(i) = instant.pop_front() {
            for ((dx, dy), j) in [(1, 0), (-1, 0), (0, 1), (0, -1)].into_iter().zip(self.cardinal(i)) {
                if let Some(j) = j {
                    self.queue_power(INSTANT_WIRE, j, (dx, dy), &mut instant);
                }
            }
        }
        for i in 0..self.el.len() {
            if self.el[i] == OSCILLATOR {
                self.life[i] = if self.life[i] == 0 {
                    29
                } else {
                    self.life[i] - 1
                };
            }
            // steady pulses blow the fuse
            if self.el[i] == FUSE {
                if self.life[i] >= FUSE_LIMIT {
                    self.change_material(i, ASH);
                    self.temp[i] = 400.0;
                    continue;
                }
                self.life[i] = self.life[i].saturating_sub(1);
            }
            if matches!(self.el[i], INVERTER | AND_GATE) {
                self.life[i] = self.life[i].saturating_sub(1);
                self.meta[i] = self.meta[i].saturating_sub(1);
            }
            if matches!(self.el[i], LIGHT_SENSOR | CAPACITOR) {
                self.life[i] = self.life[i].saturating_sub(1);
            }
            if self.el[i] == CAPACITOR {
                self.meta[i] = self.meta[i].saturating_sub(1);
            }
            if self.spark[i] != 0 {
                self.spark[i] -= 1;
                if self.spark[i] == 0 {
                    self.cool[i] = SPARK_COOL;
                }
            } else if self.cool[i] != 0 {
                self.cool[i] -= 1;
            }
            if self.queued[i] != 0 {
                self.spark[i] = SPARK_LEN;
                if self.el[i] == CAPACITOR {
                    if self.life[i] == 0 {
                        self.life[i] = self.delay_steps(i);
                    } else {
                        self.meta[i] = self.delay_steps(i) as u8;
                    }
                }
                if self.el[i] == FUSE {
                    self.life[i] = self.life[i].saturating_add(FUSE_PULSE);
                }
                let heat = match self.el[i] {
                    LAMP => 0.2,
                    CAPACITOR | CONDUCTIVE_WALL => 0.0,
                    _ => 1.0,
                };
                self.temp[i] = (f64::from(self.temp[i]) + heat) as f32;
            }
        }
    }

    fn queue_power(
        &mut self,
        source: u8,
        j: usize,
        direction: (i32, i32),
        instant: &mut std::collections::VecDeque<usize>,
    ) -> bool {
        let target = self.circuit_element(j);
        if target == SWITCH {
            if source == POSITIVE_SEMI { self.meta[j] = 1; }
            if source == NEGATIVE_SEMI { self.meta[j] = 0; }
        }
        if !self.mat(target).conductive
            || (target == HEAT_SWITCH && self.temp[j] < 70.0)
            || (matches!(target, DIODE | CAPACITOR) && self.facing(j) != direction)
            || (target == CAPACITOR && self.life[j] != 0 && self.meta[j] != 0)
            || (source == NEGATIVE_SEMI && target == POSITIVE_SEMI)
            || (target == SWITCH && self.meta[j] == 0)
        {
            return false;
        }
        if self.spark[j] == 0 && self.cool[j] == 0 && self.queued[j] == 0 {
            self.queued[j] = 1;
            if target == INSTANT_WIRE {
                instant.push_back(j);
            }
        }
        true
    }

    fn conduct_heat(&mut self, i: usize, j: usize, ca: f64) {
        if self.wall_blocks_particles(i) || self.wall_blocks_particles(j)
            || (self.clock[2] & AIR_HEAT == 0 && (self.el[i] == ERASE || self.el[j] == ERASE))
        {
            return;
        }
        // Equal temperatures exchange nothing: skip the arithmetic. Still air and settled
        // material are mostly like this.
        if self.temp[i] == self.temp[j] {
            return;
        }
        let cb = f64::from(self.mat(self.el[j]).conductivity);
        if cb > 0.0 {
            let k = ca * cb / (ca + cb);
            let d = (f64::from(self.temp[j]) - f64::from(self.temp[i])) * k;
            let (scale_i, scale_j) = match (self.el[i] == ERASE, self.el[j] == ERASE) {
                (true, false) => (1.0, AIR_CONTACT),
                (false, true) => (AIR_CONTACT, 1.0),
                _ => (1.0, 1.0),
            };
            self.temp[i] = (f64::from(self.temp[i]) + d * scale_i) as f32;
            self.temp[j] = (f64::from(self.temp[j]) - d * scale_j) as f32;
        }
    }

    fn air_carries_heat(&self, i: usize) -> bool {
        let e = self.el[i];
        e == ERASE || (!matches!(e, BEAM | CHARGE_MOTE | RADIANT_MOTE | DECAY_MOTE) && self.mat(e).kind == GAS)
    }

    fn step_air_heat(&mut self) {
        if !self
            .wind_x
            .iter()
            .chain(self.wind_y.iter())
            .any(|v| v.abs() >= 0.2)
        {
            return;
        }
        // snapshot keeps heat flow symmetric
        self.air_temp.copy_from_slice(self.temp);
        for y in 0..self.h {
            for x in 0..self.w {
                let i = self.index(x, y).unwrap();
                if !self.air_carries_heat(i) {
                    continue;
                }
                let b = self.air_index(x, y);
                let own = self.air_temp[i];
                let mut next = own;
                let (wx, wy) = self.wind_at(b);
                let (wx, wy) = (wx as f32, wy as f32);
                for (upstream, wind) in [
                    (self.index(x - wx.signum() as i32, y), wx),
                    (self.index(x, y - wy.signum() as i32), wy),
                ] {
                    if wind.abs() >= 0.2
                        && let Some(j) = upstream
                        && self.air_carries_heat(j)
                    {
                        next += (self.air_temp[j] - own) * (wind.abs() * 0.035).min(0.24);
                    }
                }
                self.temp[i] = next;
            }
        }
    }

    fn step_heat(&mut self) {
        for y in 0..self.h {
            for x in 0..self.w {
                let i = self.index(x, y).unwrap();
                let e = self.el[i];
                let material = self.mat(e);
                let ca = f64::from(material.conductivity);
                if ca > 0.0 {
                    if x + 1 < self.w {
                        self.conduct_heat(i, i + 1, ca);
                    }
                    if y + 1 < self.h {
                        self.conduct_heat(i, i + self.w as usize, ca);
                    }
                }
                let t = f64::from(self.temp[i]);
                if e == ERASE {
                    self.temp[i] = (t + (AMBIENT - t) * AIR_DRIFT) as f32;
                } else if material.kind == GAS && !matches!(e, FIRE | BEAM) {
                    self.temp[i] = (t + (AMBIENT - t) * 0.004) as f32;
                }
            }
        }
    }

    pub fn step(&mut self) {
        let tick = (self.clock[0] as u8).wrapping_add(1).max(1);
        if tick == 1 {
            self.stamp.fill(0);
        }
        self.clock[0] = tick.into();
        self.step_air();
        self.step_gravity();
        self.step_power();
        self.step_transport();
        self.step_photons();
        for y in (0..self.h).rev() {
            for c in 0..self.w {
                let x = if tick & 1 == 0 { c } else { self.w - 1 - c };
                let i = self.index(x, y).unwrap();
                if self.el[i] == ERASE || self.stamp[i] == tick {
                    continue;
                }
                if !self.react(x, y, i) && self.el[i] != ERASE && self.stamp[i] != tick {
                    self.move_particle(x, y, i);
                }
            }
        }
        self.step_heat();
        if self.clock[2] & AIR_HEAT != 0 {
            self.step_air_heat();
        }
        for t in self.temp.iter_mut() {
            *t = t.clamp(MIN_TEMP, MAX_TEMP);
        }
    }
}
