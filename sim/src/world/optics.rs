use super::*;
use std::f32::consts::TAU;

// pack life, direction, and offsets per color
#[derive(Clone, Copy)]
struct Photon {
    life: u8,
    angle: f32,
    x: f32,
    y: f32,
}

impl Photon {
    fn read(word: u32, x: i32, y: i32) -> Self {
        Self {
            life: word as u8,
            angle: ((word >> 8) & 4095) as f32 * TAU / 4096.0,
            x: x as f32 + ((word >> 20) & 63) as f32 / 64.0,
            y: y as f32 + (word >> 26) as f32 / 64.0,
        }
    }

    fn pack(self) -> u32 {
        let direction = (self.angle.rem_euclid(TAU) * 4096.0 / TAU).round() as u32 & 4095;
        let subcell = |p: f32| ((p - p.floor()) * 64.0) as u32;
        u32::from(self.life) | (direction << 8) | (subcell(self.x) << 20) | (subcell(self.y) << 26)
    }
}

impl World<'_> {
    pub(super) fn emit_photon(&mut self, i: usize, angle: f32, colors: u8, life: u16) {
        let word = Photon {
            life: life.min(255) as u8,
            angle,
            x: 0.5,
            y: 0.5,
        }
        .pack();
        for color in 0..3 {
            if colors & (1 << color) != 0 {
                self.photons[i * 3 + color] = word;
            }
        }
    }

    pub(super) fn emit_light(&mut self, i: usize) {
        if self.spark[i] == SPARK_LEN {
            let (dx, dy) = self.facing(i);
            self.emit_photon(i, (dy as f32).atan2(dx as f32), 7, 150);
        }
    }

    fn mirror_angle(&self, x: i32, y: i32) -> f32 {
        let kind = self.el[self.index(x, y).unwrap()];
        let same = |dx, dy| {
            self.index(x + dx, y + dy)
                .is_some_and(|j| self.el[j] == kind)
        };
        if (same(1, 1) || same(-1, -1)) && !same(1, -1) && !same(-1, 1) {
            TAU / 8.0
        } else {
            -TAU / 8.0
        }
    }

    fn refractive_index(&self, i: usize, color: usize) -> f32 {
        match self.el[i] {
            GLASS | LENS => [1.43, 1.57, 1.72][color],
            QUARTZ => 1.48,
            DIAMOND => 2.1,
            _ => 1.0,
        }
    }

    fn advance_photon(&mut self, i: usize, color: usize, word: u32, next: &mut [u32]) {
        let x = (i % self.w as usize) as i32;
        let y = (i / self.w as usize) as i32;
        let mut photon = Photon::read(word, x, y);
        photon.life = photon.life.saturating_sub(1);
        if photon.life == 0 {
            return;
        }
        let mut cell = i;
        let mut distance = BEAM_SPEED;
        // use the first face normal to refract corners correctly
        for _ in 0..24 {
            let (dy, dx) = photon.angle.sin_cos();
            let cx = (cell % self.w as usize) as i32;
            let cy = (cell / self.w as usize) as i32;
            let exit = |coordinate: f32, origin: i32, direction: f32| {
                if direction.abs() < 0.00001 {
                    f32::INFINITY
                } else {
                    let edge = origin + i32::from(direction > 0.0);
                    ((edge as f32 - coordinate) / direction).max(0.0)
                }
            };
            let x_face = exit(photon.x, cx, dx);
            let y_face = exit(photon.y, cy, dy);
            let travel = x_face.min(y_face);
            if travel > distance {
                photon.x += dx * distance;
                photon.y += dy * distance;
                break;
            }
            photon.x += dx * travel;
            photon.y += dy * travel;
            distance -= travel;
            let (sx, sy, normal) = if x_face <= y_face {
                if dx > 0.0 {
                    (1, 0, 0.0)
                } else {
                    (-1, 0, TAU / 2.0)
                }
            } else if dy > 0.0 {
                (0, 1, TAU / 4.0)
            } else {
                (0, -1, -TAU / 4.0)
            };
            let (nx, ny) = (cx + sx, cy + sy);
            let Some(j) = self.index(nx, ny) else { return };
            let reflection = 2.0 * normal + TAU / 2.0 - photon.angle;
            let target = self.el[j];
            let mut enter = !self.wall_blocks_particles(j);
            let mut angle = photon.angle;
            let angled_reflector = target == MIRROR || (target == PRISM && color == 2);
            if enter {
                match target {
                    LIGHT_SENSOR => {
                        self.life[j] = 2;
                        return;
                    }
                    LIGHT_ABSORBER => {
                        self.temp[j] = (self.temp[j] + 15.0).min(MAX_TEMP);
                        return;
                    }
                    _ if angled_reflector => {
                        angle = 2.0 * self.mirror_angle(nx, ny) - photon.angle;
                        enter = (angle - normal).cos() > 0.00001;
                    }
                    COLOR_FILTER => {
                        let selected = usize::from(self.orientation[j] & 3);
                        if selected != 3 && color != selected {
                            return;
                        }
                    }
                    ERASE | BEAM | GLASS | LENS | QUARTZ | DIAMOND | PRISM => {}
                    _ if self.mat(target).kind == SOLID => {
                        enter = false;
                        angle = reflection;
                    }
                    _ => {}
                }
            } else {
                angle = reflection;
            }
            if enter && !angled_reflector {
                let old = self.refractive_index(cell, color);
                let new = self.refractive_index(j, color);
                if old != new {
                    let refracted = (photon.angle - normal).sin() * old / new;
                    enter = refracted.abs() <= 1.0;
                    angle = if enter {
                        normal + refracted.asin()
                    } else {
                        reflection
                    };
                }
            }
            photon.angle = angle;
            let (px, py) = if enter {
                cell = j;
                (nx, ny)
            } else {
                (cx, cy)
            };
            photon.x = photon.x.clamp(px as f32 + 0.0001, px as f32 + 0.9999);
            photon.y = photon.y.clamp(py as f32 + 0.0001, py as f32 + 0.9999);
            if distance <= 0.0001 {
                break;
            }
        }
        let slot = &mut next[cell * 3 + color];
        if photon.life > *slot as u8 {
            *slot = photon.pack();
        }
    }

    pub(super) fn step_photons(&mut self) {
        if !self.photons.iter().any(|&word| word != 0) {
            return;
        }
        let mut next = vec![0; self.photons.len()];
        for i in 0..self.el.len() {
            for color in 0..3 {
                let word = self.photons[i * 3 + color];
                if word != 0 {
                    self.advance_photon(i, color, word, &mut next);
                }
            }
        }
        self.photons.copy_from_slice(&next);
    }
}
