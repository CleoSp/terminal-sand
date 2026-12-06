# terminal-sand guide

## Explore

- The palette groups open and close: click a group's header, or press **Tab** or **Shift+Tab** to open the next group. Click an item or use **↑** and **↓** to choose a material.
- Press **/** (or click the search line at the top of the palette) to search materials by name or description. **Enter** picks, **Esc** cancels.
- Left-drag to paint, right-drag to erase, and middle-click to pick a particle. Press **Space** to pause, **.** to step, **<** and **>** to change speed (¼× to 4×), and **?** for the full controls.
- Tools: **1** brush, **2** line, **3** rectangle, **4** filled rectangle, **5** flood fill, or **t** to cycle. Lines and rectangle outlines take the brush size. A right-drag erases with any tool.
- Press **z** and **Z** to zoom in and out at the mouse (up to 8×), and **Shift+arrows** to pan. Zoom only changes the view: the world keeps its size.
- Press **v** to inspect temperature and pressure, and **b** to switch between half blocks, Braille and, in terminals with the kitty graphics protocol (kitty and Ghostty, outside tmux), real pixels at one grain each. terminal-sand starts in pixels where the terminal supports them and in half blocks elsewhere. Start with `--blocks` or `--braille` to choose.
- Wet cement to make concrete, heat a waterlogged sponge to release steam, or put a diode between a battery and a lamp. Press **o** before painting a diode to change its output direction.
- Fire needs air: water puts it out, a burning block burns from the outside in, and oxygen feeds a flame while burning away. Oil still burns floating on water. Salt melts ice into brine, which stays liquid down to -21°C.
- Magma stays molten for a long time in open air, and cools faster in water. Sand and other powders sink into it and melt, then cool into glass. A Fuse burns through after a few pulses of steady current.
- Press **s** and **l** to save and load `terminal-sand.sav`.

## Build with the simulation systems

- **Transport.** Connect a Pipe inlet and Pipe outlet with Pipe tiles. Tiles connect side by side or corner to corner. Each pipe tile holds one particle, displays its color, and advances it one tile per step toward the closest outlet. A blocked outlet holds its cargo until there is an empty tile beside it. For portals, heat or cool both ends to the same channel. Each 75°C change moves one channel from the default channel 0. Hover over a portal to read its channel.
- **Circuits.** Press **o** before painting a diode, pulse delay, memory switch, inverter, AND gate, or pulse relay to rotate it. A Pulse delay takes 14 steps at room temperature. Heat or cool it to adjust the delay by six steps per brush application, from 1 to 250 steps. Positive semiconductors pass sparks to negative semiconductors in any direction. Instant wire carries a pulse through an entire connected run in one step. Use Spark on a Power switch to toggle it or wire the two semiconductors to its inputs. Positive turns it on and negative turns it off. Senders and Receivers keep their independent A and B channels.
- **Barriers and walls.** Liquid, Powder, and Gas filters pass their own particle type. Powered hatches open during a spark. Air grates hold particles back and pass wind. A Pressure valve opens when pressure on either side reaches 12. The **Walls** palette paints a separate layer. Conductive walls carry power, Fan walls move air along the direction chosen with **o**, and Gravity walls shield enclosed rooms from Newtonian gravity. Detector walls let particles through and pulse touching conductors when occupied.
- **Optics.** Spark a Light source or paint Light pulse directly. For painted pulses, use **o** to change the heading by 15° and **O** to change it by 1°. Solid surfaces generally reflect, with diagonal mirrors steering light along their slope. Glass refracts oblique light and disperses its colors. Set a Color filter to red, green, blue, or clear with **o** before painting it. Light sensors spark when hit and Light absorbers warm up.
- **Forces and air.** Falling particles accelerate, loose material keeps momentum after being thrown, and fast liquids can splash on impact. Newtonian sources pull or repel loose grains. Press **a** to enable air heat, which starts off. The Heat brush can reach about 9,726°C. Pressure can fracture glass, ice, brick, quartz, ceramic, stone, concrete, and metal.
- **Bursts.** The **Bursts** palette includes Blastpowder and Volatile, plus Flash crystal for a burst of light and smoke, Pulse gel for a pressure pulse and foam, and Burst pods that blink before bursting.
- **Radiation.** Decay crystals emit passing motes. When one hits Fusion dust, the dust becomes Luminous crystal and gives off heat and light.

Use **[** to shrink the brush to size 0 when building circuits and pipe paths, and zoom in to place single grains exactly. The line tool draws one-grain-wide paths at size 0.

## Motion and explosives

Every loose grain carries its own velocity. Grains fly in arcs, splash, and hand some of their speed to grains they run into. Powders grip what they rest on, so they stop where they land and pile at about 40°. Liquids barely grip, so they run and level out.

The Bursts group holds the explosives:

- **Blastpowder** and **Volatile** explode when lit.
- **Thermite** is hard to light, then burns at 2800°C and melts through metal.
- **Shock oil** detonates from a hard knock, so drop it or throw it, as well as from flame or strong pressure.
- **Frag charge** bursts and flings red-hot shrapnel.
- **Frost charge** freezes everything near it.
- **Surge charge** sparks every conductor within 16 grains at once.
- **Implosion charge** collapses the air around it and pulls loose material in.
- **Firework**, once lit, rockets upward trailing flame and bursts into colored light.
- **Pressure mine** goes off under strong air pressure or when something hits it hard.

Charges go off when sparked, touched by flame, or heated past 400°C.

## Newtonian gravity

Press **n** to toggle Newtonian gravity. It starts enabled. Press **g** to cycle downward, zero, and center-directed base gravity, or **Shift+G** to rotate a custom base direction. The Newtonian field adds to whichever base mode is active.

Gravity sources act at any distance, add together, and accelerate particles over successive steps. Gravity wells and repellers stay in place. Mass grit and Repulsion grit move while generating their own fields. Surround a region with Gravity shield tiles to isolate its interior. For an easy test, turn base gravity off, place a Gravity well, and scatter a few grains far from it.

The Rust solver uses a direct inverse-square sum for sparse sources and a zero-padded FFT convolution for denser ones. Those are terminal-sand implementations of the same force law, with terminal-sand's own gravity strengths, material motion, and collision rules.


## Attribution

terminal-sand is inspired by [The Powder Toy](https://powdertoy.co.uk/) and its [community-developed sandbox](https://github.com/The-Powder-Toy/The-Powder-Toy). The Powder Toy team and contributors inspired the material palette and the interplay of heat, air pressure, and electronics. terminal-sand uses its own Rust simulation rules, material descriptions, and terminal artwork.
