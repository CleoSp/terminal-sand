use super::*;

const GRAVITY_SCALE: f32 = 6.0;
const MAX_SPEED: f32 = 8.0;
const POWDER_GRIP: f32 = 0.55;
const LIQUID_GRIP: f32 = 0.97;
const IMPACT_SHARE: f32 = 0.5;
// Below this speed, and in less wind than this, a settled grain counts as at rest.
const REST_SPEED: f32 = 0.05;
const REST_WIND: f64 = 0.05;
const SHOCK_TRIGGER: f32 = 3.0;
const MINE_TRIGGER: f32 = 2.0;
// start right and turn clockwise
const COMPASS: [(i32, i32); 8] = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)];
const CUSTOM_GRAVITY: [(i32, i32); 8] = [
    (1, 0),
    (1, 1),
    (0, 1),
    (-1, 1),
    (-1, 0),
    (-1, -1),
    (0, -1),
    (1, -1),
];

#[derive(Clone, Copy, Default)]
struct Complex {
    re: f32,
    im: f32,
}

impl Complex {
    fn mul(self, other: Self) -> Self {
        Self {
            re: self.re * other.re - self.im * other.im,
            im: self.re * other.im + self.im * other.re,
        }
    }
}

fn roots(length: usize, inverse: bool) -> Vec<Complex> {
    let delta = std::f32::consts::TAU / length as f32 * if inverse { 1.0 } else { -1.0 };
    (0..length / 2)
        .map(|step| {
            let (sin, cos) = (delta * step as f32).sin_cos();
            Complex { re: cos, im: sin }
        })
        .collect()
}

fn fft(values: &mut [Complex], roots: &[Complex]) {
    let n = values.len();
    let mut j = 0;
    for i in 1..n {
        let mut bit = n >> 1;
        while j & bit != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j ^= bit;
        if i < j {
            values.swap(i, j);
        }
    }
    let mut size = 2;
    while size <= n {
        let stride = n / size;
        for group in values.chunks_exact_mut(size) {
            let (low, high) = group.split_at_mut(size / 2);
            for (i, (a, b)) in low.iter_mut().zip(high.iter_mut()).enumerate() {
                let even = *a;
                let odd = b.mul(roots[i * stride]);
                *a = Complex {
                    re: even.re + odd.re,
                    im: even.im + odd.im,
                };
                *b = Complex {
                    re: even.re - odd.re,
                    im: even.im - odd.im,
                };
            }
        }
        size *= 2;
    }
}

fn transform_grid(values: &mut [Complex], width: usize, inverse: bool) {
    let row_roots = roots(width, inverse);
    for row in values.chunks_exact_mut(width) {
        fft(row, &row_roots);
    }
    let mut column = vec![Complex::default(); values.len() / width];
    let column_roots = roots(column.len(), inverse);
    for x in 0..width {
        for (entry, row) in column.iter_mut().zip(values.chunks_exact(width)) {
            *entry = row[x];
        }
        fft(&mut column, &column_roots);
        for (entry, row) in column.iter().zip(values.chunks_exact_mut(width)) {
            row[x] = *entry;
        }
    }
}

fn force(dx: i32, dy: i32) -> Complex {
    let x = dx as f32;
    let y = dy as f32;
    let r2 = x * x + y * y;
    if r2 == 0.0 {
        return Complex::default();
    }
    let factor = GRAVITY_SCALE / (r2 * r2.sqrt());
    Complex {
        re: x * factor,
        im: y * factor,
    }
}

// pad with zeros so gravity never wraps
fn convolve(width: usize, height: usize, mass: &[f32], field_x: &mut [f32], field_y: &mut [f32]) {
    let stride = (2 * width).next_power_of_two();
    let rows = (2 * height).next_power_of_two();
    let size = stride * rows;
    let mut density = vec![Complex::default(); size];
    let mut kernel = vec![Complex::default(); size];
    for y in 0..height {
        for x in 0..width {
            density[y * stride + x].re = mass[y * width + x];
        }
    }
    for y in 1 - height as i32..height as i32 {
        for x in 1 - width as i32..width as i32 {
            let index = (y.rem_euclid(rows as i32) as usize) * stride
                + x.rem_euclid(stride as i32) as usize;
            kernel[index] = force(-x, -y);
        }
    }
    transform_grid(&mut density, stride, false);
    transform_grid(&mut kernel, stride, false);
    for (value, filter) in density.iter_mut().zip(kernel) {
        *value = value.mul(filter);
    }
    transform_grid(&mut density, stride, true);
    for y in 0..height {
        for x in 0..width {
            let value = density[y * stride + x];
            field_x[y * width + x] = value.re / size as f32;
            field_y[y * width + x] = value.im / size as f32;
        }
    }
}

fn sum_sources(width: usize, sources: &[(usize, f32)], field_x: &mut [f32], field_y: &mut [f32]) {
    for (source, mass) in sources.iter().copied() {
        let sx = (source % width) as i32;
        let sy = (source / width) as i32;
        for (i, (gx, gy)) in field_x.iter_mut().zip(field_y.iter_mut()).enumerate() {
            let acceleration = force(sx - (i % width) as i32, sy - (i / width) as i32);
            *gx += acceleration.re * mass;
            *gy += acceleration.im * mass;
        }
    }
}

impl World<'_> {
    fn mask_gravity(&mut self) {
        if !self.gravity_shield.contains(&1) {
            return;
        }
        // gravity skips shields and enclosed cells
        let mut outside = std::collections::VecDeque::new();
        for y in 0..self.bh {
            for x in 0..self.bw {
                if x != 0 && x + 1 != self.bw && y != 0 && y + 1 != self.bh {
                    continue;
                }
                let i = (x + y * self.bw) as usize;
                if self.gravity_shield[i] == 0 {
                    self.gravity_shield[i] = 2;
                    outside.push_back((x, y));
                }
            }
        }
        while let Some((x, y)) = outside.pop_front() {
            for &(dx, dy) in &NEIGHBORS[..4] {
                let (nx, ny) = (x + dx, y + dy);
                if nx >= 0 && nx < self.bw && ny >= 0 && ny < self.bh {
                    let i = (nx + ny * self.bw) as usize;
                    if self.gravity_shield[i] == 0 {
                        self.gravity_shield[i] = 2;
                        outside.push_back((nx, ny));
                    }
                }
            }
        }
        for cell in self.gravity_shield.iter_mut() {
            *cell = u8::from(*cell != 2);
        }
        for (mass, shield) in self
            .gravity_source
            .iter_mut()
            .zip(self.gravity_shield.iter())
        {
            if *shield != 0 {
                *mass = 0.0;
            }
        }
    }

    pub(super) fn step_gravity(&mut self) {
        if self.clock[2] & 1 == 0 {
            self.gravity_enabled = false;
            if self.prev_gravity_source.iter().any(|&mass| mass != 0.0) {
                self.prev_gravity_source.fill(0.0);
                self.gravity_x.fill(0.0);
                self.gravity_y.fill(0.0);
            }
            return;
        }
        if self.gravity_enabled {
            self.mask_gravity();
        }
        self.gravity_enabled = self.gravity_source.iter().any(|&mass| mass != 0.0);
        if self.gravity_source == self.prev_gravity_source
            && self.gravity_shield == self.prev_gravity_shield
        {
            return;
        }
        self.prev_gravity_source
            .copy_from_slice(self.gravity_source);
        self.prev_gravity_shield
            .copy_from_slice(self.gravity_shield);
        self.gravity_x.fill(0.0);
        self.gravity_y.fill(0.0);
        if !self.gravity_enabled {
            return;
        }
        let sources: Vec<_> = self
            .gravity_source
            .iter()
            .copied()
            .enumerate()
            .filter(|&(_, mass)| mass != 0.0)
            .collect();
        let (width, height) = (self.bw as usize, self.bh as usize);
        let padded = (2 * width).next_power_of_two() * (2 * height).next_power_of_two();
        if sources.len() * width * height > 4 * padded * padded.ilog2() as usize {
            convolve(
                width,
                height,
                self.gravity_source,
                self.gravity_x,
                self.gravity_y,
            );
        } else {
            sum_sources(width, &sources, self.gravity_x, self.gravity_y);
        }
        for (i, &shield) in self.gravity_shield.iter().enumerate() {
            if shield != 0 {
                self.gravity_x[i] = 0.0;
                self.gravity_y[i] = 0.0;
            }
        }
    }

    pub(super) fn move_under_gravity(&mut self, x: i32, y: i32, i: usize) -> bool {
        let mode = (self.clock[2] & GRAVITY_MODE) >> 1;
        let kind = self.mat(self.el[i]).kind;
        if self.at_rest(x, y, i, kind, mode) {
            return false;
        }
        let b = self.air_index(x, y);
        let (mut ax, mut ay) = if self.gravity_enabled {
            (self.gravity_x[b], self.gravity_y[b])
        } else {
            (0.0, 0.0)
        };
        let base = match kind {
            LIQUID => 0.25,
            GAS if !matches!(self.el[i], CARBON_DIOXIDE | DENSE_MIST) => -0.06,
            GAS => 0.08,
            _ => 0.3,
        };
        match mode {
            0 => ay += base,
            2 => {
                let dx = (self.w as f32 - 1.0) * 0.5 - x as f32;
                let dy = (self.h as f32 - 1.0) * 0.5 - y as f32;
                let length = dx.hypot(dy).max(1.0);
                ax += dx / length * base;
                ay += dy / length * base;
            }
            3..=10 => {
                let (dx, dy) = CUSTOM_GRAVITY[(mode - 3) as usize];
                let length = (dx as f32).hypot(dy as f32);
                ax += (dx as f32 / length) * base;
                ay += (dy as f32 / length) * base;
            }
            _ => {}
        }

        let (wx, wy) = self.wind_at(b);
        let coupling = match kind {
            GAS => 0.18,
            LIQUID => 0.045,
            _ => 0.025,
        };
        ax += wx as f32 * coupling;
        ay += wy as f32 * coupling;
        if kind == GAS {
            ax += (self.rnd() as f32 - 0.5) * 0.9;
            ay += (self.rnd() as f32 - 0.5) * 0.65;
        }
        let drag = match kind {
            GAS => 0.83,
            LIQUID => 0.93,
            _ => 0.99,
        };
        let mut vx = ((self.momentum_x[i] + ax) * drag).clamp(-MAX_SPEED, MAX_SPEED);
        let mut vy = ((self.momentum_y[i] + ay) * drag).clamp(-MAX_SPEED, MAX_SPEED);
        let mut rx = self.remainder_x[i] + vx;
        let mut ry = self.remainder_y[i] + vy;
        let (mut cx, mut cy, mut current) = (x, y, i);
        let mut hardest_stop: f32 = 0.0;
        for _ in 0..MAX_SPEED as u32 {
            let dx = if rx.abs() >= 1.0 {
                rx.signum() as i32
            } else {
                0
            };
            let dy = if ry.abs() >= 1.0 {
                ry.signum() as i32
            } else {
                0
            };
            if dx == 0 && dy == 0 {
                break;
            }
            if (dx == 0 || dy == 0) && self.cross_barrier(current, cx, cy, dx, dy) {
                return true;
            }
            if dx != 0
                && dy != 0
                && let Some(diagonal) = self.index(cx + dx, cy + dy)
                && (self.index(cx + dx, cy).is_some_and(|j| self.el[j] == ERASE && !self.wall_blocks_particles(j))
                    || self.index(cx, cy + dy).is_some_and(|j| self.el[j] == ERASE && !self.wall_blocks_particles(j)))
                && self.el[diagonal] == ERASE && !self.wall_blocks_particles(diagonal)
            {
                self.swap(current, diagonal);
                current = diagonal;
                cx += dx;
                cy += dy;
                rx -= dx as f32;
                ry -= dy as f32;
                continue;
            }
            if dx != 0 {
                if self.try_move(current, cx + dx, cy, kind == GAS) {
                    cx += dx;
                    current = self.index(cx, cy).unwrap();
                    rx -= dx as f32;
                } else {
                    hardest_stop = hardest_stop.max(vx.abs());
                    vx = self.share_momentum(cx + dx, cy, vx, true);
                    vx = if vx.abs() > 1.4 { -vx * 0.24 } else { 0.0 };
                    rx = 0.0;
                }
            }
            if dy != 0 {
                if self.try_move(current, cx, cy + dy, kind == GAS) {
                    cy += dy;
                    current = self.index(cx, cy).unwrap();
                    ry -= dy as f32;
                } else {
                    hardest_stop = hardest_stop.max(vy.abs());
                    vy = self.share_momentum(cx, cy + dy, vy, false);
                    if kind == LIQUID && vy.abs() > 1.4 {
                        vx += self.direction() as f32 * vy.abs() * 0.32;
                    }
                    vy = if vy.abs() > 1.4 { -vy * 0.26 } else { 0.0 };
                    ry = 0.0;
                }
            }
        }
        // resting powders grip more than liquids
        if matches!(kind, POWDER | LIQUID) && ax.abs() + ay.abs() > 0.00001 {
            let e = self.el[current];
            let k = ((ay.atan2(ax) / std::f32::consts::FRAC_PI_4).round() as i32).rem_euclid(8) as usize;
            let (gx, gy) = COMPASS[k];
            let supported = self
                .index(cx + gx, cy + gy)
                .is_none_or(|j| !self.can_enter(e, j, false));
            if supported {
                let length = ax.hypot(ay);
                let (ux, uy) = (ax / length, ay / length);
                let along = vx * ux + vy * uy;
                let grip = if kind == POWDER { POWDER_GRIP } else { LIQUID_GRIP };
                vx = along * ux + (vx - along * ux) * grip;
                vy = along * uy + (vy - along * uy) * grip;
                if kind == POWDER {
                    rx *= grip;
                    ry *= grip;
                }
            }
        }
        if self.el[current] == SHOCK_OIL && hardest_stop > SHOCK_TRIGGER {
            self.change_material(current, FIRE);
            self.explode(cx, cy, 10);
            return true;
        }
        self.momentum_x[current] = vx;
        self.momentum_y[current] = vy;
        self.remainder_x[current] = rx;
        self.remainder_y[current] = ry;
        if current != i {
            return true;
        }
        self.settle_along(x, y, i, kind, ax, ay)
    }

    /// Whether a powder or liquid grain is settled with nowhere to go: still, under plain
    /// downward gravity and no wind or gravity field to speak of, with every cell it could fall,
    /// slide or (for a liquid) spread into blocked. Such a grain would stay put this step, so it
    /// skips the work of finding that out. Piles and pools are mostly grains like this.
    fn at_rest(&self, x: i32, y: i32, i: usize, kind: u8, mode: u32) -> bool {
        if mode != 0 || !matches!(kind, POWDER | LIQUID) {
            return false;
        }
        if self.momentum_x[i].abs() + self.momentum_y[i].abs() > REST_SPEED {
            return false;
        }
        // Cheapest first: the cell below is open or holds something it would sink through.
        let e = self.el[i];
        let blocked = |dx: i32, dy: i32| {
            self.index(x + dx, y + dy).is_none_or(|j| {
                let o = self.el[j];
                o == e || self.wall_blocks_particles(j) || (o != ERASE && !self.can_enter(e, j, false))
            })
        };
        if !(blocked(0, 1) && blocked(-1, 1) && blocked(1, 1)) {
            return false;
        }
        if kind == LIQUID && !(blocked(-1, 0) && blocked(1, 0)) {
            return false;
        }
        let b = self.air_index(x, y);
        if self.gravity_enabled && self.gravity_x[b].abs() + self.gravity_y[b].abs() > 0.0001 {
            return false;
        }
        let (wx, wy) = self.wind_at(b);
        wx.abs() + wy.abs() <= REST_WIND
    }

    /// hand off some speed to the grain hit
    fn share_momentum(&mut self, x: i32, y: i32, v: f32, across: bool) -> f32 {
        let Some(j) = self.index(x, y) else {
            return v;
        };
        if self.el[j] == PRESSURE_MINE && v.abs() > MINE_TRIGGER {
            self.life[j] = 1;
        }
        if !matches!(self.mat(self.el[j]).kind, POWDER | LIQUID) || v.abs() < 0.5 {
            return v;
        }
        let given = v * IMPACT_SHARE;
        if across {
            self.momentum_x[j] += given;
        } else {
            self.momentum_y[j] += given;
        }
        v - given
    }

    fn settle_along(&mut self, x: i32, y: i32, i: usize, kind: u8, ax: f32, ay: f32) -> bool {
        if !matches!(kind, POWDER | LIQUID) || ax.abs() + ay.abs() < 0.00001 {
            return false;
        }
        let e = self.el[i];
        let k = ((ay.atan2(ax) / std::f32::consts::FRAC_PI_4).round() as i32).rem_euclid(8) as usize;
        let (gx, gy) = COMPASS[k];
        // still falling between cells
        if self.index(x + gx, y + gy).is_some_and(|j| self.can_enter(e, j, false)) {
            return false;
        }
        let hand = if self.rnd() < 0.5 { 1 } else { 7 };
        for turn in [hand, 8 - hand] {
            let (dx, dy) = COMPASS[(k + turn) % 8];
            if (self.index(x + dx, y).is_some_and(|j| !self.wall_blocks_particles(j) && self.mat(self.el[j]).kind != SOLID)
                || self.index(x, y + dy).is_some_and(|j| !self.wall_blocks_particles(j) && self.mat(self.el[j]).kind != SOLID))
                && self.try_move(i, x + dx, y + dy, false)
            {
                let j = self.index(x + dx, y + dy).unwrap();
                self.momentum_x[j] += dx as f32 * 0.45;
                self.momentum_y[j] += dy as f32 * 0.45;
                return true;
            }
        }
        if kind != LIQUID {
            return false;
        }
        let flow = self.mat(e).flow;
        let side = if self.rnd() < 0.5 { 2 } else { 6 };
        for turn in [side, 8 - side] {
            let (dx, dy) = COMPASS[(k + turn) % 8];
            let mut best = None;
            for distance in 1..=flow {
                let Some(j) = self.index(x + dx * distance, y + dy * distance) else {
                    break;
                };
                if !self.can_enter(e, j, false) {
                    break;
                }
                best = Some(j);
                if self.el[j] != ERASE {
                    break;
                }
            }
            if let Some(j) = best {
                self.swap(i, j);
                self.momentum_x[j] += dx as f32 * 0.65;
                self.momentum_y[j] += dy as f32 * 0.65;
                return true;
            }
        }
        false
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gravity_is_inverse_square() {
        assert_eq!(force(1, 0).re / force(2, 0).re, 4.0);
        assert_eq!(force(0, -3).im, -force(0, 3).im);
    }

    #[test]
    fn convolution_matches_direct_sum_without_wrapping() {
        let (width, height) = (13, 7);
        let mass: Vec<_> = (0..width * height).map(|i| (i % 11) as f32 - 5.0).collect();
        let sources: Vec<_> = mass.iter().copied().enumerate().collect();
        let mut actual_x = vec![0.0; mass.len()];
        let mut actual_y = actual_x.clone();
        let mut expected_x = actual_x.clone();
        let mut expected_y = actual_x.clone();
        convolve(width, height, &mass, &mut actual_x, &mut actual_y);
        sum_sources(width, &sources, &mut expected_x, &mut expected_y);
        for (actual, expected) in actual_x
            .into_iter()
            .chain(actual_y)
            .zip(expected_x.into_iter().chain(expected_y))
        {
            assert!((actual - expected).abs() < 0.0002, "{actual} != {expected}");
        }
    }
}
