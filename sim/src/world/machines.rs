use super::*;
use std::collections::VecDeque;

const CARDINAL: [(i32, i32); 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];
const VALVE_REACH: i32 = 12;
const PUSH_REACH: i32 = 16;
const MOTE_REACH: i32 = 12;

impl World<'_> {
    pub(super) fn cardinal(&self, i: usize) -> [Option<usize>; 4] {
        let x = (i % self.w as usize) as i32;
        let y = (i / self.w as usize) as i32;
        CARDINAL.map(|(dx, dy)| self.index(x + dx, y + dy))
    }

    pub(super) fn empty_port(&self, machine: usize) -> Option<usize> {
        self.cardinal(machine)
            .into_iter()
            .flatten()
            .find(|&i| self.el[i] == ERASE && !self.wall_blocks_particles(i))
    }

    fn cargo(&self, machine: usize) -> Option<usize> {
        let tick = self.clock[0] as u8;
        self.cardinal(machine).into_iter().flatten().find(|&i| {
            self.stamp[i] != tick
                && !matches!(self.el[i], BEAM | CHARGE_MOTE | RADIANT_MOTE | DECAY_MOTE)
                && matches!(self.mat(self.el[i]).kind, POWDER | LIQUID | GAS)
        })
    }

    pub(super) fn facing(&self, i: usize) -> (i32, i32) {
        let offset = if self.el[i] == ONE_SHOT { 3 } else { 0 };
        [(1, 0), (0, 1), (-1, 0), (0, -1)][(usize::from(self.orientation[i]) + offset) & 3]
    }

    fn portal_channel(&self, i: usize) -> usize {
        (((self.temp[i] - AMBIENT as f32) / 75.0 + 0.5).floor().clamp(-4.0, 129.0) as i32 + 4) as usize
    }

    pub(super) fn neighbors_of(&self, i: usize) -> [Option<usize>; 8] {
        let x = (i % self.w as usize) as i32;
        let y = (i / self.w as usize) as i32;
        NEIGHBORS.map(|(dx, dy)| self.index(x + dx, y + dy))
    }

    pub(super) fn step_transport(&mut self) {
        let mut pipe_inlets = Vec::new();
        let mut pipe_outlets = Vec::new();
        let mut portal_inlets = Vec::new();
        let mut portal_outlets: [VecDeque<usize>; 134] = std::array::from_fn(|_| VecDeque::new());
        let tick = self.clock[0] as u8;
        for (i, &e) in self.el.iter().enumerate() {
            match e {
                PIPE_IN => pipe_inlets.push(i),
                PIPE_OUT => pipe_outlets.push(i),
                PORTAL_IN => portal_inlets.push(i),
                PORTAL_OUT if self.empty_port(i).is_some() => {
                    portal_outlets[self.portal_channel(i)].push_back(i);
                }
                _ => {}
            }
        }

        for outlets in &mut portal_outlets {
            if !outlets.is_empty() {
                let turn = usize::from(tick) % outlets.len();
                outlets.rotate_left(turn);
            }
        }
        for inlet in portal_inlets {
            let Some(cargo) = self.cargo(inlet) else {
                continue;
            };
            let outlets = &mut portal_outlets[self.portal_channel(inlet)];
            while let Some(outlet) = outlets.pop_front() {
                if let Some(dest) = self.empty_port(outlet) {
                    self.swap(cargo, dest);
                    if self.empty_port(outlet).is_some() {
                        outlets.push_back(outlet);
                    }
                    break;
                }
            }
        }

        if pipe_outlets.is_empty() {
            return;
        }
        let turn = usize::from(tick) % pipe_outlets.len();
        pipe_outlets.rotate_left(turn);
        for &outlet in &pipe_outlets {
            if self.meta[outlet] != 0 && let Some(dest) = self.empty_port(outlet) {
                self.place(dest, self.meta[outlet]);
                self.temp[dest] = self.cargo_temp[outlet];
                self.life[dest] = self.life[outlet];
                self.meta[dest] = self.cargo_meta[outlet];
                self.meta[outlet] = 0;
                self.stamp[dest] = tick;
            }
        }
        // move away from inlets, use outlet distance to break ties
        let from_inlet = self.pipe_distances(&pipe_inlets, PIPE_OUT);
        let to_outlet = self.pipe_distances(&pipe_outlets, PIPE_IN);
        let mut order: Vec<usize> = (0..self.el.len())
            .filter(|&i| from_inlet[i] != u32::MAX && to_outlet[i] != u32::MAX)
            .collect();
        // move the front first so each grain moves once
        order.sort_unstable_by_key(|&i| (std::cmp::Reverse(from_inlet[i]), to_outlet[i]));
        let mut leads = vec![false; self.el.len()];
        for &i in &order {
            leads[i] = self.el[i] == PIPE_OUT
                || self
                    .pipe_neighbors(i)
                    .into_iter()
                    .flatten()
                    .any(|j| leads[j] && Self::onward(i, j, &from_inlet, &to_outlet));
        }
        for &i in &order {
            if self.meta[i] != 0 && !matches!(self.el[i], PIPE_OUT | PIPE_IN) {
                self.advance_cargo(i, &from_inlet, &to_outlet, &leads, tick);
            }
        }
        for inlet in pipe_inlets {
            if leads[inlet] && self.meta[inlet] == 0
                && let Some(cargo) = self.cargo(inlet)
            {
                self.meta[inlet] = self.el[cargo];
                self.life[inlet] = self.life[cargo];
                self.cargo_meta[inlet] = self.meta[cargo];
                self.cargo_temp[inlet] = self.temp[cargo];
                self.place(cargo, ERASE);
            }
            if self.meta[inlet] != 0 {
                self.advance_cargo(inlet, &from_inlet, &to_outlet, &leads, tick);
            }
        }
    }

    /// join diagonals only when there is no bend
    fn pipe_neighbors(&self, i: usize) -> [Option<usize>; 8] {
        let x = (i % self.w as usize) as i32;
        let y = (i / self.w as usize) as i32;
        let piped = |x: i32, y: i32| self.index(x, y).filter(|&j| matches!(self.el[j], PIPE | PIPE_IN | PIPE_OUT));
        NEIGHBORS.map(|(dx, dy)| {
            let j = piped(x + dx, y + dy)?;
            if dx != 0 && dy != 0 && (piped(x + dx, y).is_some() || piped(x, y + dy).is_some()) {
                return None;
            }
            Some(j)
        })
    }

    /// count stop tiles without crossing them
    fn pipe_distances(&self, starts: &[usize], stop: u8) -> Vec<u32> {
        let mut distance = vec![u32::MAX; self.el.len()];
        let mut queue = VecDeque::new();
        for &start in starts {
            distance[start] = 0;
            queue.push_back(start);
        }
        while let Some(i) = queue.pop_front() {
            if self.el[i] == stop && distance[i] != 0 {
                continue;
            }
            for j in self.pipe_neighbors(i).into_iter().flatten() {
                if distance[j] == u32::MAX {
                    distance[j] = distance[i] + 1;
                    queue.push_back(j);
                }
            }
        }
        distance
    }

    fn onward(i: usize, j: usize, from_inlet: &[u32], to_outlet: &[u32]) -> bool {
        from_inlet[j] != u32::MAX
            && to_outlet[j] != u32::MAX
            && to_outlet[i] != 0
            && from_inlet[j] != 0
            && (from_inlet[j] == from_inlet[i] + 1
                || (from_inlet[j] == from_inlet[i] && to_outlet[j] < to_outlet[i]))
    }

    fn advance_cargo(&mut self, i: usize, from_inlet: &[u32], to_outlet: &[u32], leads: &[bool], tick: u8) {
        let mut options = [usize::MAX; 8];
        let mut count = 0;
        for j in self.pipe_neighbors(i).into_iter().flatten() {
            if leads[j] && self.meta[j] == 0 && Self::onward(i, j, from_inlet, to_outlet) {
                options[count] = j;
                count += 1;
            }
        }
        if count == 0 {
            return;
        }
        let j = options[(usize::from(tick) + i) % count];
        self.meta[j] = self.meta[i];
        self.life[j] = self.life[i];
        self.cargo_meta[j] = self.cargo_meta[i];
        self.cargo_temp[j] = self.cargo_temp[i];
        self.meta[i] = 0;
    }

    /// sample past the valve, its own cell blocks air
    fn valve_pressure(&self, index: usize) -> f32 {
        let x = (index % self.w as usize) as i32;
        let y = (index / self.w as usize) as i32;
        let mut most: f32 = 0.0;
        for (dx, dy) in CARDINAL {
            for distance in 1..=VALVE_REACH {
                let Some(j) = self.index(x + dx * distance, y + dy * distance) else {
                    break;
                };
                if self.el[j] != PRESSURE_VALVE {
                    let p = self.pressure[self.air_index(x + dx * distance, y + dy * distance)];
                    most = most.max(p.abs());
                    break;
                }
            }
        }
        most
    }

    pub(super) fn cross_barrier(&mut self, i: usize, x: i32, y: i32, dx: i32, dy: i32) -> bool {
        let Some(mut j) = self.index(x + dx, y + dy) else {
            return false;
        };
        let kind = self.mat(self.el[i]).kind;
        let allowed = |world: &Self, index| match world.el[index] {
            LIQUID_FILTER => kind == LIQUID,
            POWDER_FILTER => kind == POWDER,
            GAS_FILTER => kind == GAS,
            POWER_GATE => world.spark[index] != 0,
            PRESSURE_VALVE => world.valve_pressure(index) > 12.0,
            _ => false,
        };
        if !allowed(self, j) {
            return false;
        }
        let (mut tx, mut ty) = (x + dx, y + dy);
        while allowed(self, j) {
            tx += dx;
            ty += dy;
            let Some(next) = self.index(tx, ty) else {
                return false;
            };
            j = next;
        }
        if self.el[j] == ERASE && !self.wall_blocks_particles(j) {
            self.swap(i, j);
            return true;
        }
        false
    }

    pub(super) fn react_device(&mut self, x: i32, y: i32, i: usize, e: u8) {
        if e == POWER_FOUNT && self.meta[i] == 0 {
            if let Some(sample) = self.adjacent(x, y, |k| {
                matches!(self.mat(self.el[k]).kind, POWDER | LIQUID | GAS)
                    && !matches!(self.el[k], BEAM | CHARGE_MOTE | RADIANT_MOTE | DECAY_MOTE)
            }) {
                self.meta[i] = self.el[sample];
            }
            return;
        }
        if self.spark[i] == 0 {
            return;
        }
        match e {
            POWER_FOUNT if self.spark[i] == SPARK_LEN => {
                if let Some(j) = self.empty_port(i) {
                    self.place(j, self.meta[i]);
                    self.stamp[j] = self.clock[0] as u8;
                }
            }
            POWER_MOVER if self.spark[i] == SPARK_LEN => {
                let mut end = x + 1;
                while end - x <= PUSH_REACH
                    && self.index(end, y).is_some_and(|j| {
                        !matches!(self.el[j], BEAM | CHARGE_MOTE | RADIANT_MOTE | DECAY_MOTE)
                            && matches!(self.mat(self.el[j]).kind, POWDER | LIQUID | GAS)
                    })
                {
                    end += 1;
                }
                if end > x + 1 && self.index(end, y).is_some_and(|k| self.el[k] == ERASE) {
                    for from in (x + 1..end).rev() {
                        let (a, b) = (self.index(from, y).unwrap(), self.index(from + 1, y).unwrap());
                        self.swap(a, b);
                    }
                }
            }
            POWER_DRAIN => {
                for j in self.cardinal(i).into_iter().flatten() {
                    if matches!(self.mat(self.el[j]).kind, POWDER | LIQUID | GAS) {
                        self.change_material(j, ERASE);
                    }
                }
            }
            THERMAL_BRIDGE => {
                if let (Some(left), Some(right)) = (self.index(x - 1, y), self.index(x + 1, y)) {
                    let amount = (self.temp[left] + 273.15)
                        .clamp(0.0, 12.0)
                        .min((MAX_TEMP - self.temp[right]).max(0.0));
                    self.temp[left] -= amount;
                    self.temp[right] += amount;
                }
            }
            _ => {}
        }
    }

    pub(super) fn move_energy_mote(&mut self, x: i32, y: i32, i: usize, e: u8) {
        self.life[i] = self.life[i].saturating_sub(1);
        if self.life[i] == 0 {
            self.change_material(i, ERASE);
            return;
        }
        if e == CHARGE_MOTE {
            if let Some(j) = self.adjacent(x, y, |j| self.mat(self.el[j]).conductive) {
                if self.spark[j] == 0 && self.cool[j] == 0 {
                    // extra spark tick keeps it fresh in either update order
                    self.spark[j] = SPARK_LEN + 1;
                }
                self.change_material(i, ERASE);
                return;
            }
            let mut nearest: Option<(i32, i32)> = None;
            for oy in -MOTE_REACH..=MOTE_REACH {
                for ox in -MOTE_REACH..=MOTE_REACH {
                    if let Some(j) = self.index(x + ox, y + oy)
                        && self.mat(self.el[j]).conductive
                        && nearest.is_none_or(|(nx, ny)| ox.abs() + oy.abs() < nx.abs() + ny.abs())
                    {
                        nearest = Some((ox, oy));
                    }
                }
            }
            let moves: [(i32, i32); 4] = if let Some((ox, oy)) = nearest {
                let (sx, sy) = (ox.signum(), oy.signum());
                if ox.abs() >= oy.abs() {
                    [(sx, 0), (0, if sy == 0 { 1 } else { sy }), (0, if sy == 0 { -1 } else { -sy }), (-sx, 0)]
                } else {
                    [(0, sy), (if sx == 0 { 1 } else { sx }, 0), (if sx == 0 { -1 } else { -sx }, 0), (0, -sy)]
                }
            } else {
                let k = (self.rnd() * 4.0) as usize;
                [CARDINAL[k], CARDINAL[(k + 1) % 4], CARDINAL[(k + 2) % 4], CARDINAL[(k + 3) % 4]]
            };
            for (dx, dy) in moves {
                if let Some(j) = self.index(x + dx, y + dy)
                    && self.el[j] == ERASE && !self.wall_blocks_particles(j)
                {
                    self.swap(i, j);
                    return;
                }
            }
            // boxed in, keep the mote alive
            return;
        } else {
            if self.meta[i] & 4 == 0 {
                self.meta[i] = 4 | (self.rnd() * 4.0) as u8;
            }
            let (dx, dy) = CARDINAL[usize::from(self.meta[i] & 3)];
            for distance in 1..=self.w.max(self.h) {
                let Some(j) = self.index(x + dx * distance, y + dy * distance) else {
                    break;
                };
                if self.wall_blocks_particles(j) {
                    break;
                }
                match self.el[j] {
                    FUSION_DUST if e == DECAY_MOTE => {
                        self.change_material(j, GLOWSTONE);
                        self.temp[j] = (self.temp[j] + 180.0).min(MAX_TEMP);
                        self.emit_photon(j, (dy as f32).atan2(dx as f32), 7, 30);
                        break;
                    }
                    ERASE => {
                        self.swap(i, j);
                        return;
                    }
                    GLOWSTONE => {
                        self.life[j] = 12;
                        break;
                    }
                    e if matches!(self.mat(e).kind, POWDER | LIQUID | GAS) => {}
                    _ => break,
                }
            }
        }
        self.change_material(i, ERASE);
    }
}
