// terminal sandbox, cells hold matter, walls, and light

import { readFileSync, writeFileSync } from "node:fs"
import { explodeWorld, stepWorld } from "#sim"
import { createState } from "./sim/layout.ts"
import {
  createImage,
  drawImage,
  fill,
  type Frame,
  type Image,
  type Key,
  matchesShortcut,
  type Rect,
  runApp,
  setCell,
  split,
  text,
} from "tui"


const K_EMPTY = 0
const K_SOLID = 1
const K_POWDER = 2
const K_LIQUID = 3
const K_GAS = 4

const NONE = 255
const BRUSH_SPARK = 5
const AMBIENT = 22
const MAX_TEMP = 9725.85
const GRAVITY_MODE = 0x1e
const AIR_HEAT = 0x20

interface Def {
  name: string
  kind: number
  color: number
  desc: string
  dens?: number // heavier sinks through lighter
  cond?: number
  temp?: number
  flam?: number // chance out of 100 per frame when lit
  ign?: number
  expl?: number
  conductive?: boolean
  high?: [number, number] // changes above this temp
  low?: [number, number] // changes below this temp
  solid?: number
  burnsTo?: number
  burn?: number
  flow?: number
  alpha?: number
  lifetime?: number
}

const ERASE = 0,
  WALL = 1,
  STONE = 2,
  METAL = 3,
  GLASS = 4,
  WOOD = 5,
  ICE = 6,
  PLANT = 7,
  RUST = 8,
  BATTERY = 9,
  LAMP = 10,
  HEATER = 11,
  COOLER = 12,
  FOUNT = 13,
  DRAIN = 14,
  SAND = 15,
  SALT = 16,
  SNOW = 17,
  ASH = 18,
  BLAST = 19,
  COAL = 20,
  WATER = 21,
  BRINE = 22,
  OIL = 23,
  ACID = 24,
  MAGMA = 25,
  VOLATILE = 26,
  STEAM = 27,
  SMOKE = 28,
  MARSH = 29,
  FIRE = 30,
  COPPER = 31,
  SILVER = 32,
  GOLD = 33,
  TUNGSTEN = 34,
  CERAMIC = 35,
  BRICK = 36,
  QUARTZ = 37,
  CONCRETE = 38,
  WAX = 39,
  SPONGE = 40,
  RUBBER = 41,
  INSULATOR = 42,
  ALLOY = 43,
  SHARDS = 44,
  GRAVEL = 45,
  CLAY = 46,
  CEMENT = 47,
  YEAST = 48,
  PROPAGULE = 49,
  FERTILIZER = 50,
  DRY_ICE = 51,
  WET_CLAY = 52,
  SLURRY = 53,
  MOLTEN_WAX = 54,
  GEL = 55,
  CRYOFLUID = 56,
  LIQUID_METAL = 57,
  FOAM = 58,
  OXYGEN = 59,
  CARBON_DIOXIDE = 60,
  ARGON = 61,
  PLASMA = 62,
  VENT = 63,
  SUCTION = 64,
  FAN = 65,
  THERMAL_SENSOR = 66,
  PRESSURE_SENSOR = 67,
  PROXIMITY_SENSOR = 68,
  DIODE = 69,
  FUSE = 70,
  HEAT_SWITCH = 71,
  PIPE_IN = 72,
  PIPE = 73,
  PIPE_OUT = 74,
  PORTAL_IN = 75,
  PORTAL_OUT = 76,
  SEND_A = 77,
  RECV_A = 78,
  SEND_B = 79,
  RECV_B = 80,
  CAPACITOR = 81,
  LIQUID_FILTER = 82,
  POWDER_FILTER = 83,
  GAS_FILTER = 84,
  POWER_GATE = 85,
  AIR_GRATE = 86,
  BEAM = 87,
  MIRROR = 88,
  LENS = 89,
  LIGHT_SOURCE = 90,
  LIGHT_SENSOR = 91,
  LIGHT_ABSORBER = 92,
  ATTRACTOR = 93,
  REPELLER = 94,
  GRAVITY_SHIELD = 95,
  TIN = 96,
  SOLDER = 97,
  BASALT = 98,
  PORCELAIN = 99,
  RESIN = 100,
  FROST = 101,
  SILT = 102,
  PUMICE = 103,
  CHARCOAL = 104,
  IRON_FILINGS = 105,
  AMBER_DUST = 106,
  MOLTEN_TIN = 107,
  SAP = 108,
  GLYCEROL = 109,
  ALKALINE = 110,
  HELIUM = 111,
  MIST = 112,
  GRAVITY_PUMP = 113,
  MASS_GRAIN = 114,
  NEGATIVE_GRAIN = 115,
  GRAVITY_SENSOR = 116,
  LATCH = 117,
  INVERTER = 118,
  AND_GATE = 119,
  OSCILLATOR = 120,
  ONE_SHOT = 121,
  POWER_MOVER = 122,
  POWER_DRAIN = 123,
  POWER_FOUNT = 124,
  THERMAL_BRIDGE = 125,
  PRESSURE_VALVE = 126,
  PRISM = 127,
  CHARGE_MOTE = 128,
  RADIANT_MOTE = 129,
  GLOWSTONE = 130,
  ALUMINUM = 131,
  TITANIUM = 132,
  ZINC = 133,
  GRAPHITE = 134,
  DIAMOND = 135,
  CORK = 136,
  LIMESTONE = 137,
  SAWDUST = 138,
  SUGAR = 139,
  PIGMENT = 140,
  INK = 141,
  BRACKISH_SLUDGE = 142,
  ETHANOL = 143,
  LATHER = 144,
  FUEL_VAPOR = 145,
  NEON = 146,
  NITROGEN = 147,
  DENSE_MIST = 148,
  COLOR_FILTER = 149,
  POSITIVE_SEMI = 150,
  NEGATIVE_SEMI = 151,
  INSTANT_WIRE = 152,
  SWITCH = 153,
  CONDUCTIVE_WALL = 154,
  FAN_WALL = 155,
  GRAVITY_WALL = 156,
  DETECTOR_WALL = 157,
  FLASH_CRYSTAL = 158,
  PULSE_GEL = 159,
  BURST_POD = 160,
  DECAY_CRYSTAL = 161,
  DECAY_MOTE = 162,
  FUSION_DUST = 163,
  THERMITE = 164,
  SHOCK_OIL = 165,
  FRAG_CHARGE = 166,
  FROST_CHARGE = 167,
  SURGE_CHARGE = 168,
  FIREWORK = 169,
  PRESSURE_MINE = 170,
  IMPLOSION_CHARGE = 171,
  HEAT_BRUSH = 172,
  COOL_BRUSH = 173,
  PRESSURE_BRUSH = 174,
  VACUUM_BRUSH = 175,
  SPARK_BRUSH = 176

const DEFS: Def[] = [
  { name: "Erase", kind: K_EMPTY, color: 0x0b0c10, cond: 0.04, desc: "Clears what the brush touches." },
  { name: "Wall", kind: K_SOLID, color: 0x5d6270, cond: 0, desc: "Indestructible. Blocks heat and air." },
  { name: "Stone", kind: K_SOLID, color: 0x8a8580, cond: 0.1, high: [950, MAGMA], solid: STONE, desc: "Sturdy rock. Melts into magma." },
  { name: "Metal", kind: K_SOLID, color: 0xa3afbe, cond: 0.45, conductive: true, high: [1450, MAGMA], solid: METAL, desc: "Conducts heat and power. Rusts when wet." },
  { name: "Glass", kind: K_SOLID, color: 0x8fc6cf, cond: 0.1, high: [1400, MAGMA], solid: GLASS, desc: "Acid-proof. Made by melting sand." },
  { name: "Wood", kind: K_SOLID, color: 0x8b5a2b, cond: 0.05, flam: 4, ign: 280, burnsTo: ASH, burn: 260, desc: "Burns slowly, leaves ash." },
  { name: "Ice", kind: K_SOLID, color: 0xb8e6ff, cond: 0.2, temp: -20, high: [1, WATER], desc: "Frozen water. Salt melts it." },
  { name: "Plant", kind: K_SOLID, color: 0x3fa34d, cond: 0.1, flam: 12, ign: 200, burnsTo: ASH, burn: 50, desc: "Grows into water. Burns." },
  { name: "Rust", kind: K_SOLID, color: 0x9c4a1a, cond: 0.15, high: [1450, MAGMA], solid: METAL, desc: "Corroded metal. Won't conduct." },
  { name: "Battery", kind: K_SOLID, color: 0xd4c22b, cond: 0.1, desc: "Pulses power into touching conductors." },
  { name: "Lamp", kind: K_SOLID, color: 0x5a5236, cond: 0.3, conductive: true, desc: "Conductor that lights up when powered." },
  { name: "Heater", kind: K_SOLID, color: 0xc0392b, cond: 0.4, temp: 600, desc: "Holds itself at 600°C." },
  { name: "Cooler", kind: K_SOLID, color: 0x2e86de, cond: 0.4, temp: -100, desc: "Holds itself at -100°C." },
  { name: "Fount", kind: K_SOLID, color: 0xc48bd6, cond: 0.1, desc: "Copies the first material to touch it, forever." },
  { name: "Drain", kind: K_SOLID, color: 0x3b2f4a, cond: 0.1, desc: "Swallows loose material that touches it." },
  { name: "Sand", kind: K_POWDER, color: 0xe2c27a, dens: 50, cond: 0.1, high: [1300, MAGMA], solid: GLASS, desc: "Piles up. Melts in magma and cools into glass." },
  { name: "Salt", kind: K_POWDER, color: 0xeeeeea, dens: 45, cond: 0.1, high: [800, MAGMA], solid: SALT, desc: "Dissolves in water. Melts ice." },
  { name: "Snow", kind: K_POWDER, color: 0xf4fbff, dens: 20, cond: 0.15, temp: -10, high: [1, WATER], desc: "Light and cold. Melts above 0°C." },
  { name: "Ash", kind: K_POWDER, color: 0x7d7a78, dens: 25, cond: 0.05, desc: "What fire leaves behind." },
  { name: "Blastpowder", kind: K_POWDER, color: 0x45454e, dens: 40, cond: 0.1, flam: 60, ign: 250, expl: 7, desc: "Explodes when lit or sparked." },
  { name: "Coal", kind: K_POWDER, color: 0x262626, dens: 42, cond: 0.08, flam: 1, ign: 350, burnsTo: ASH, burn: 700, desc: "Burns long and hot." },
  { name: "Water", kind: K_LIQUID, color: 0x2f6fe0, dens: 30, cond: 0.3, conductive: true, high: [100, STEAM], low: [-2, ICE], flow: 8, desc: "Boils, freezes, conducts power." },
  { name: "Brine", kind: K_LIQUID, color: 0x4f8fc8, dens: 32, cond: 0.3, conductive: true, high: [104, STEAM], low: [-21, ICE], flow: 8, desc: "Salt water. Stays liquid down to -21°C, melts ice, and boils off leaving salt." },
  { name: "Oil", kind: K_LIQUID, color: 0x5a3d14, dens: 20, cond: 0.1, flam: 30, ign: 220, flow: 3, desc: "Floats on water. Very flammable." },
  { name: "Acid", kind: K_LIQUID, color: 0x9be22b, dens: 33, cond: 0.2, flow: 4, desc: "Eats almost anything but glass." },
  { name: "Magma", kind: K_LIQUID, color: 0xff6a00, dens: 40, cond: 0.25, temp: 1500, flow: 1, desc: "Molten rock. Cools back into solid." },
  { name: "Volatile", kind: K_LIQUID, color: 0xd8e05a, dens: 35, cond: 0.2, flam: 100, ign: 120, expl: 12, flow: 6, desc: "Unstable liquid. Huge blast." },
  { name: "Steam", kind: K_GAS, color: 0xc9d3dd, dens: 3, cond: 0.02, temp: 110, low: [95, WATER], alpha: 0.45, desc: "Rises, cools, rains back down." },
  { name: "Smoke", kind: K_GAS, color: 0x4d4d4d, dens: 4, cond: 0.05, alpha: 0.6, desc: "Drifts up and fades." },
  { name: "Marsh gas", kind: K_GAS, color: 0x8fbf8f, dens: 5, cond: 0.05, flam: 70, ign: 300, alpha: 0.4, desc: "Rises. Burns in a flash." },
  { name: "Fire", kind: K_GAS, color: 0xffa030, dens: 2, cond: 0.2, temp: 900, alpha: 1, desc: "Hot. Spreads to anything flammable." },
  { name: "Copper", kind: K_SOLID, color: 0xc07852, cond: 0.5, conductive: true, high: [1080, MAGMA], solid: COPPER, desc: "Conductive metal that transfers heat quickly." },
  { name: "Silver", kind: K_SOLID, color: 0xbfd5e6, cond: 0.5, conductive: true, high: [960, MAGMA], solid: SILVER, desc: "A fast heat conductor for wires and heat sinks." },
  { name: "Gold", kind: K_SOLID, color: 0xe3b84f, cond: 0.44, conductive: true, high: [1060, MAGMA], solid: GOLD, desc: "Conductive metal that resists corrosion." },
  { name: "Tungsten", kind: K_SOLID, color: 0x8995a6, cond: 0.38, conductive: true, high: [2650, MAGMA], solid: TUNGSTEN, desc: "Conducts electricity and stays solid at high heat." },
  { name: "Ceramic", kind: K_SOLID, color: 0xe1cbb4, cond: 0.014, high: [1700, MAGMA], solid: CERAMIC, desc: "Fired clay that slows the spread of heat." },
  { name: "Brick", kind: K_SOLID, color: 0xa95d49, cond: 0.05, desc: "Masonry that breaks into gravel under pressure." },
  { name: "Quartz", kind: K_SOLID, color: 0xd0accf, cond: 0.11, high: [1650, MAGMA], solid: QUARTZ, desc: "Pressure fractures it into loose crystal grains." },
  { name: "Concrete", kind: K_SOLID, color: 0x89938a, cond: 0.07, desc: "Hardened cement that holds its shape." },
  { name: "Wax", kind: K_SOLID, color: 0xe2d59b, cond: 0.035, high: [64, MOLTEN_WAX], flam: 3, ign: 240, burn: 50, desc: "Softens into flowing wax when heated." },
  { name: "Sponge", kind: K_SOLID, color: 0xc7a66b, cond: 0.06, flam: 5, ign: 260, burn: 80, burnsTo: ASH, desc: "Stores nearby water and releases steam when heated." },
  { name: "Rubber", kind: K_SOLID, color: 0x4f555f, cond: 0.018, flam: 6, ign: 290, burn: 140, burnsTo: ASH, desc: "Flexible electrical insulation that can burn." },
  { name: "Insulator", kind: K_SOLID, color: 0xa883c0, cond: 0.002, desc: "Separates wires and greatly slows heat transfer." },
  { name: "Soft alloy", kind: K_SOLID, color: 0xa9b1ae, cond: 0.36, conductive: true, high: [85, LIQUID_METAL], desc: "A conductor that melts well below ordinary metal." },
  { name: "Shards", kind: K_POWDER, color: 0xb8a8c4, dens: 51, cond: 0.09, high: [1350, MAGMA], solid: GLASS, desc: "Loose quartz fragments that melt into glass." },
  { name: "Gravel", kind: K_POWDER, color: 0x9b8179, dens: 58, cond: 0.12, high: [1020, MAGMA], solid: STONE, desc: "Heavy rubble that settles beneath sand." },
  { name: "Clay", kind: K_POWDER, color: 0xb88b72, dens: 47, cond: 0.055, high: [530, CERAMIC], desc: "Soaks up water and fires into ceramic." },
  { name: "Cement", kind: K_POWDER, color: 0xb0b3a7, dens: 43, cond: 0.06, desc: "Water turns this powder into a setting slurry." },
  { name: "Yeast", kind: K_POWDER, color: 0xcfad80, dens: 19, cond: 0.06, high: [80, ASH], desc: "Warm water feeds it and releases carbon dioxide." },
  { name: "Seed", kind: K_POWDER, color: 0xa8894e, dens: 15, cond: 0.04, flam: 8, ign: 170, burnsTo: ASH, burn: 25, desc: "Germinates beside water and clay." },
  { name: "Compost", kind: K_POWDER, color: 0x72583e, dens: 34, cond: 0.08, flam: 3, ign: 280, burnsTo: ASH, burn: 60, desc: "Feeds plants: a plant touching it grows into it." },
  { name: "Dry ice", kind: K_POWDER, color: 0xc5dfeb, dens: 36, cond: 0.13, temp: -100, high: [-65, CARBON_DIOXIDE], desc: "Warms into dense carbon dioxide gas." },
  { name: "Wet clay", kind: K_LIQUID, color: 0x8d6e5a, dens: 41, cond: 0.1, flow: 1, high: [82, CLAY], desc: "A slow paste that dries into clay." },
  { name: "Slurry", kind: K_LIQUID, color: 0x87958a, dens: 41, cond: 0.11, flow: 2, lifetime: 85, desc: "Flows briefly before setting into concrete." },
  { name: "Molten wax", kind: K_LIQUID, color: 0xe3ba76, dens: 25, cond: 0.038, temp: 78, flow: 2, low: [56, WAX], flam: 12, ign: 190, desc: "A slow fuel that hardens as it cools." },
  { name: "Gel", kind: K_LIQUID, color: 0x7caca5, dens: 38, cond: 0.06, flow: 1, high: [125, FOAM], desc: "A thick liquid that spreads slowly and dries when heated." },
  { name: "Cryofluid", kind: K_LIQUID, color: 0x88d9ed, dens: 37, cond: 0.3, temp: -180, high: [-92, NITROGEN], flow: 7, desc: "Liquid nitrogen. Chills nearby materials before boiling back into nitrogen." },
  { name: "Liquid metal", kind: K_LIQUID, color: 0xc0c8c9, dens: 67, cond: 0.44, conductive: true, temp: 120, low: [75, ALLOY], flow: 4, desc: "Carries current while flowing and sets into soft alloy." },
  { name: "Foam", kind: K_GAS, color: 0xb4dec8, dens: 5, cond: 0.04, alpha: 0.55, high: [96, STEAM], desc: "Light bubbles that cool into water or pop in heat." },
  { name: "Oxygen", kind: K_GAS, color: 0x91b9eb, dens: 5, cond: 0.045, alpha: 0.43, desc: "Feeds flames, burning away as it does." },
  { name: "Carbon dioxide", kind: K_GAS, color: 0xa5a4b1, dens: 9, cond: 0.045, alpha: 0.5, low: [-84, DRY_ICE], desc: "Dense gas that smothers nearby flames." },
  { name: "Argon", kind: K_GAS, color: 0xba98e2, dens: 7, cond: 0.03, alpha: 0.46, desc: "Inert gas that briefly glows as plasma near sparks." },
  { name: "Plasma", kind: K_GAS, color: 0xda9dfb, dens: 1, cond: 0.23, temp: 2200, alpha: 0.88, lifetime: 18, desc: "Short-lived hot gas that cools back into argon." },
  { name: "Vent", kind: K_SOLID, color: 0xe19573, cond: 0.08, desc: "Continuously raises nearby air pressure." },
  { name: "Suction port", kind: K_SOLID, color: 0x758bb3, cond: 0.08, desc: "Continuously lowers nearby air pressure." },
  { name: "Fan", kind: K_SOLID, color: 0x8aafbd, cond: 0.08, desc: "Blows air to the right." },
  { name: "Heat sensor", kind: K_SOLID, color: 0xa8525d, cond: 0.28, desc: "Sparks adjacent wires while it is 80°C or hotter." },
  { name: "Pressure sensor", kind: K_SOLID, color: 0x8f63ad, cond: 0.11, desc: "Sparks adjacent wires in high or low air pressure." },
  { name: "Motion sensor", kind: K_SOLID, color: 0x73ab80, cond: 0.11, desc: "Sparks adjacent wires while powder or liquid touches it." },
  { name: "Diode", kind: K_SOLID, color: 0xc38793, cond: 0.14, conductive: true, desc: "Accepts current on the left and sends it to the right." },
  { name: "Fuse", kind: K_SOLID, color: 0xb58a61, cond: 0.16, conductive: true, high: [170, ASH], desc: "Passes current, but steady current heats it until it burns through." },
  { name: "Thermal gate", kind: K_SOLID, color: 0x7d9f99, cond: 0.18, conductive: true, desc: "Carries current only above 70°C. Keep it on a heater." },
  { name: "Pipe inlet", kind: K_SOLID, color: 0x997bac, cond: 0.055, desc: "Feeds loose particles into connected pipe tiles." },
  { name: "Pipe", kind: K_SOLID, color: 0x75698f, cond: 0.055, desc: "Carries particles between a connected inlet and outlet." },
  { name: "Pipe outlet", kind: K_SOLID, color: 0xa188ba, cond: 0.055, desc: "Releases particles from a connected pipe." },
  { name: "Portal inlet", kind: K_SOLID, color: 0xa46cda, cond: 0, desc: "Sends loose particles to outlets on the same temperature channel." },
  { name: "Portal outlet", kind: K_SOLID, color: 0x72a8df, cond: 0, desc: "Receives particles on its temperature channel. Use Heat or Cool to change it." },
  { name: "Sender A", kind: K_SOLID, color: 0xe39d68, cond: 0.08, conductive: true, desc: "A fresh electrical pulse activates receivers on channel A." },
  { name: "Receiver A", kind: K_SOLID, color: 0xca8057, cond: 0.08, desc: "Pulses wires when any sender on channel A is active." },
  { name: "Sender B", kind: K_SOLID, color: 0x7a9ee8, cond: 0.08, conductive: true, desc: "A fresh electrical pulse activates receivers on channel B." },
  { name: "Receiver B", kind: K_SOLID, color: 0x6487c6, cond: 0.08, desc: "Pulses wires when any sender on channel B is active." },
  { name: "Pulse delay", kind: K_SOLID, color: 0xdfc77b, cond: 0, conductive: true, desc: "Delays pulses 14 steps at room temperature. Use Heat or Cool to set the delay." },
  { name: "Liquid filter", kind: K_SOLID, color: 0x5596a8, cond: 0.018, desc: "Lets liquids cross while holding back other particles." },
  { name: "Powder filter", kind: K_SOLID, color: 0xb6a078, cond: 0.018, desc: "Lets powders cross while holding back other particles." },
  { name: "Gas filter", kind: K_SOLID, color: 0x91b3ad, cond: 0.018, desc: "Lets gas and air cross while holding back grains and liquids." },
  { name: "Powered hatch", kind: K_SOLID, color: 0xa8876e, cond: 0.08, conductive: true, desc: "Lets loose particles through while it carries current." },
  { name: "Air grate", kind: K_SOLID, color: 0x718893, cond: 0.02, desc: "Stops particles while air pressure and wind flow through." },
  { name: "Light pulse", kind: K_GAS, color: 0xfaf099, dens: 0, cond: 0, lifetime: 150, desc: "Paints white light. Press o to turn 15° or O to turn 1°. Glass bends its colors by different amounts." },
  { name: "Mirror", kind: K_SOLID, color: 0xd8def6, cond: 0.035, desc: "Turns a light pulse through a right angle, the way its diagonal leans: draw / or \\." },
  { name: "Optical glass", kind: K_SOLID, color: 0x86cee3, cond: 0.05, desc: "Refracts and disperses light. Stops loose particles." },
  { name: "Light source", kind: K_SOLID, color: 0xead7a0, cond: 0.08, conductive: true, desc: "Emits light when sparked. Press o to rotate before painting." },
  { name: "Light sensor", kind: K_SOLID, color: 0x7fa5a4, cond: 0.08, desc: "Turns incoming light into a pulse on neighboring wires." },
  { name: "Light absorber", kind: K_SOLID, color: 0x4d4158, cond: 0.19, desc: "Absorbs light and warms up." },
  { name: "Gravity well", kind: K_SOLID, color: 0x7563ac, cond: 0.02, desc: "Pulls nearby loose particles toward it." },
  { name: "Gravity repeller", kind: K_SOLID, color: 0xbb88bd, cond: 0.02, desc: "Pushes nearby loose particles outward." },
  { name: "Gravity shield", kind: K_SOLID, color: 0x818eae, cond: 0.02, desc: "Cancels artificial gravity in its immediate area." },
  { name: "Tin", kind: K_SOLID, color: 0xa8aab6, cond: 0.26, conductive: true, high: [230, MOLTEN_TIN], desc: "Low-melting metal that carries current." },
  { name: "Solder", kind: K_SOLID, color: 0xa4a4a1, cond: 0.34, conductive: true, high: [145, LIQUID_METAL], desc: "A soft electrical conductor that melts easily." },
  { name: "Basalt", kind: K_SOLID, color: 0x565460, cond: 0.08, high: [1050, MAGMA], solid: BASALT, desc: "Dark rock that softens at high temperature." },
  { name: "Porcelain", kind: K_SOLID, color: 0xe7dbd9, cond: 0.012, high: [2200, MAGMA], solid: PORCELAIN, desc: "A hard, heat-resistant insulator." },
  { name: "Resin", kind: K_SOLID, color: 0xb9885e, cond: 0.04, flam: 4, ign: 250, high: [80, SAP], desc: "Softens into a thick liquid when warmed." },
  { name: "Frost", kind: K_SOLID, color: 0xd1e4ef, cond: 0.10, temp: -35, high: [0, WATER], desc: "Fine ice crystals that melt when warmed." },
  { name: "Silt", kind: K_POWDER, color: 0x978669, dens: 29, cond: 0.05, high: [1250, MAGMA], solid: GLASS, desc: "Fine, light sediment that settles over heavier sand." },
  { name: "Pumice", kind: K_POWDER, color: 0xc5b9ac, dens: 12, cond: 0.04, high: [1040, MAGMA], solid: BASALT, desc: "Light porous rock that floats on water." },
  { name: "Charcoal", kind: K_POWDER, color: 0x3e3a43, dens: 30, cond: 0.055, flam: 9, ign: 220, burnsTo: ASH, burn: 230, desc: "A fine fuel that slowly burns down to ash." },
  { name: "Iron filings", kind: K_POWDER, color: 0x84808c, dens: 72, cond: 0.31, conductive: true, high: [1350, MAGMA], solid: METAL, desc: "Heavy conductive specks that melt into metal." },
  { name: "Amber dust", kind: K_POWDER, color: 0xd79562, dens: 27, cond: 0.042, flam: 8, ign: 190, high: [74, SAP], desc: "Loose resin grains that become sap when heated." },
  { name: "Molten tin", kind: K_LIQUID, color: 0xc1bdc6, dens: 68, cond: 0.28, conductive: true, temp: 265, low: [208, TIN], flow: 5, desc: "Dense, conductive liquid that cools into tin." },
  { name: "Sap", kind: K_LIQUID, color: 0xc79569, dens: 25, cond: 0.04, flow: 1, temp: 92, low: [50, RESIN], flam: 7, ign: 190, desc: "Flows slowly until it cools back into resin." },
  { name: "Syrup", kind: K_LIQUID, color: 0xa57b5a, dens: 34, cond: 0.10, flow: 1, high: [175, SMOKE], desc: "Thick liquid that breaks down into smoke in strong heat." },
  { name: "Alkaline wash", kind: K_LIQUID, color: 0x8ebdb0, dens: 34, cond: 0.20, flow: 7, desc: "Neutralizes acid on contact." },
  { name: "Helium", kind: K_GAS, color: 0xd1b5e9, dens: 1, cond: 0.06, alpha: 0.44, desc: "Very light inert gas." },
  { name: "Mist", kind: K_GAS, color: 0xb3c2dc, dens: 6, cond: 0.05, alpha: 0.54, low: [-10, FROST], high: [65, STEAM], desc: "Cool droplets that gather into frost in the cold." },
  { name: "Gravity pump", kind: K_SOLID, color: 0x9877c7, cond: 0.22, conductive: true, desc: "When sparked, heat attracts particles and cold repels them." },
  { name: "Mass grit", kind: K_POWDER, color: 0xa08aca, dens: 53, cond: 0.05, desc: "A moving grain that contributes attractive gravity." },
  { name: "Repulsion grit", kind: K_POWDER, color: 0xc798ba, dens: 38, cond: 0.05, desc: "A moving grain that contributes repulsive gravity." },
  { name: "Gravity sensor", kind: K_SOLID, color: 0xb6a1de, cond: 0.09, desc: "Pulses wires where the Newtonian field is strong." },
  { name: "Memory switch", kind: K_SOLID, color: 0xcc9c69, cond: 0.11, desc: "A pulse above turns it on, and a pulse below turns it off. While on, it pulses right." },
  { name: "Inverter", kind: K_SOLID, color: 0xa78297, cond: 0.08, desc: "Pulses right while its left input is off." },
  { name: "AND gate", kind: K_SOLID, color: 0xad9272, cond: 0.08, desc: "Pulses right while the inputs above and below are both on." },
  { name: "Oscillator", kind: K_SOLID, color: 0xbdb668, cond: 0.08, desc: "Sends a timing pulse every 30 steps." },
  { name: "Pulse relay", kind: K_SOLID, color: 0xad7e78, cond: 0.08, conductive: true, desc: "Receives a spark and sends its next pulse upward." },
  { name: "Powered pusher", kind: K_SOLID, color: 0xa9af7a, cond: 0.06, conductive: true, desc: "When sparked, shoves the row of loose grains to its right one cell along." },
  { name: "Powered drain", kind: K_SOLID, color: 0x785c86, cond: 0.06, conductive: true, desc: "Clears loose particles from its neighbors while powered." },
  { name: "Powered fount", kind: K_SOLID, color: 0xa37fa2, cond: 0.06, conductive: true, desc: "Samples a touching particle and copies it when sparked." },
  { name: "Heat relay", kind: K_SOLID, color: 0xaf8787, cond: 0.014, conductive: true, desc: "Pumps heat from its left side to its right while sparked." },
  { name: "Pressure valve", kind: K_SOLID, color: 0x799cac, cond: 0.06, desc: "Allows loose particles through under strong air pressure." },
  { name: "Prism", kind: K_SOLID, color: 0xb0bdea, cond: 0.055, desc: "Splits a light pulse into a forward beam and a reflected beam." },
  { name: "Charge mote", kind: K_GAS, color: 0xeecfb4, dens: 1, cond: 0, lifetime: 36, desc: "Heads for the nearest conductor within 12 grains and sparks it." },
  { name: "Radiant mote", kind: K_GAS, color: 0xb7df92, dens: 1, cond: 0, lifetime: 65, desc: "Flies in a straight line through loose matter and wakes luminous crystals it hits." },
  { name: "Luminous crystal", kind: K_SOLID, color: 0x94b289, cond: 0.09, desc: "Absorbs radiant motes and emits short bursts of light." },
  { name: "Aluminum", kind: K_SOLID, color: 0xb0bac3, cond: 0.42, conductive: true, high: [640, MAGMA], solid: ALUMINUM, desc: "Light-colored metal with good electrical and heat conduction." },
  { name: "Titanium", kind: K_SOLID, color: 0xa3a5bd, cond: 0.20, conductive: true, high: [1660, MAGMA], solid: TITANIUM, desc: "Heat-resistant conductive metal." },
  { name: "Zinc", kind: K_SOLID, color: 0xb5b0ae, cond: 0.30, conductive: true, high: [400, MAGMA], solid: ZINC, desc: "Conductor that melts readily into a metal liquid." },
  { name: "Graphite", kind: K_SOLID, color: 0x6e6874, cond: 0.34, conductive: true, flam: 1, ign: 830, burn: 220, burnsTo: ASH, desc: "Brittle carbon conductor that tolerates strong heat." },
  { name: "Diamond", kind: K_SOLID, color: 0xa5dfeb, cond: 0.23, desc: "Hard, transparent crystal that resists heat and corrosion." },
  { name: "Cork", kind: K_SOLID, color: 0xbd9a74, cond: 0.016, flam: 9, ign: 195, burn: 95, burnsTo: CHARCOAL, desc: "Porous thermal insulation that slowly chars." },
  { name: "Limestone dust", kind: K_POWDER, color: 0xc7bca3, dens: 41, cond: 0.07, high: [1200, MAGMA], solid: STONE, desc: "Chalky powder that fizzes when it touches acid." },
  { name: "Sawdust", kind: K_POWDER, color: 0xb98e60, dens: 13, cond: 0.045, flam: 25, ign: 165, burn: 23, burnsTo: ASH, desc: "Light wood particles that burn into ash." },
  { name: "Sugar", kind: K_POWDER, color: 0xded1af, dens: 29, cond: 0.06, high: [135, GLYCEROL], desc: "Dissolves in water or melts into a thick syrup." },
  { name: "Pigment", kind: K_POWDER, color: 0xbc6d8e, dens: 34, cond: 0.07, desc: "Fine particles that tint water to form ink." },
  { name: "Ink", kind: K_LIQUID, color: 0x725070, dens: 35, cond: 0.12, high: [105, PIGMENT], flow: 4, desc: "A slow, dark liquid that leaves pigment when heated." },
  { name: "Sludge", kind: K_LIQUID, color: 0x787664, dens: 43, cond: 0.14, high: [113, SILT], flow: 1, desc: "Thick sediment that dries into fine silt." },
  { name: "Alcohol", kind: K_LIQUID, color: 0xbccbb0, dens: 22, cond: 0.09, high: [78, FUEL_VAPOR], flam: 28, ign: 210, flow: 7, desc: "A light volatile liquid that gives off fuel vapor when heated." },
  { name: "Soap solution", kind: K_LIQUID, color: 0x99c3af, dens: 31, cond: 0.13, flow: 5, desc: "Bubbles into foam around fast-moving air." },
  { name: "Fuel vapor", kind: K_GAS, color: 0xc8b791, dens: 4, cond: 0.05, alpha: 0.4, flam: 32, ign: 180, low: [56, ETHANOL], desc: "A flammable vapor that condenses into alcohol." },
  { name: "Neon", kind: K_GAS, color: 0xe09da9, dens: 3, cond: 0.05, alpha: 0.48, desc: "Light noble gas that makes plasma near an electrical pulse." },
  { name: "Nitrogen", kind: K_GAS, color: 0x9faccc, dens: 5, cond: 0.06, alpha: 0.43, low: [-167, CRYOFLUID], desc: "Inert gas that condenses into cryofluid in extreme cold." },
  { name: "Heavy fog", kind: K_GAS, color: 0xadb6c0, dens: 8, cond: 0.06, alpha: 0.62, low: [2, WATER], desc: "Low-lying fog that settles into water." },
  { name: "Color filter", kind: K_SOLID, color: 0xce6763, cond: 0.04, desc: "Passes red, green, blue or all light. Press o to choose before painting." },
  { name: "Positive semiconductor", kind: K_SOLID, color: 0xc76a80, conductive: true, desc: "Sends current to the negative semiconductor in any direction. Turns switches on." },
  { name: "Negative semiconductor", kind: K_SOLID, color: 0x6d91c9, conductive: true, desc: "Receives current from the positive semiconductor. Turns switches off." },
  { name: "Instant wire", kind: K_SOLID, color: 0xd1a358, conductive: true, desc: "Carries a pulse across a connected run in one step." },
  { name: "Power switch", kind: K_SOLID, color: 0x67826c, conductive: true, desc: "Toggle with the Spark brush, or drive with positive and negative semiconductors." },
  { name: "Conductive wall", kind: K_SOLID, color: 0xa28d68, conductive: true, cond: 0, desc: "A separate wall layer that blocks air and particles and carries current." },
  { name: "Fan wall", kind: K_SOLID, color: 0x6680a7, cond: 0, desc: "Blocks particles and drives air. Press o to rotate before painting." },
  { name: "Gravity wall", kind: K_SOLID, color: 0x8c77a9, cond: 0, desc: "Blocks particles, air and Newtonian gravity. Enclose a room to shield its interior." },
  { name: "Detector wall", kind: K_SOLID, color: 0x67918d, cond: 0, desc: "Lets particles pass and powers nearby conductors while occupied." },
  { name: "Flash crystal", kind: K_SOLID, color: 0xf3e183, conductive: true, desc: "Bursts into colored light and smoke when sparked." },
  { name: "Pulse gel", kind: K_LIQUID, color: 0x976ae0, dens: 35, flow: 3, desc: "Turns into foam with a pressure pulse when squeezed." },
  { name: "Burst pod", kind: K_SOLID, color: 0xe27549, conductive: true, desc: "Starts blinking near flame or when sparked, then bursts." },
  { name: "Decay crystal", kind: K_SOLID, color: 0xa4c56d, desc: "Occasionally releases a decay mote and eventually becomes luminous crystal." },
  { name: "Decay mote", kind: K_GAS, color: 0xd2f68d, lifetime: 46, desc: "Ray that passes through loose particles and energizes fusion dust." },
  { name: "Fusion dust", kind: K_POWDER, color: 0x5bd0ad, dens: 27, desc: "A decay mote turns it into luminous crystal and releases heat and light." },
  { name: "Thermite", kind: K_POWDER, color: 0x9a6a52, dens: 55, cond: 0.1, flam: 6, ign: 600, burn: 90, burnsTo: LIQUID_METAL, desc: "Hard to light. Burns at 2800°C, melting through metal." },
  { name: "Shock oil", kind: K_LIQUID, color: 0xc9d873, dens: 38, cond: 0.15, flam: 100, ign: 150, expl: 10, flow: 4, desc: "Detonates from a hard knock, a flame, or strong pressure." },
  { name: "Frag charge", kind: K_SOLID, color: 0x6f7a5a, cond: 0.1, conductive: true, desc: "Sparked, lit or heated, bursts and flings red-hot shrapnel." },
  { name: "Frost charge", kind: K_SOLID, color: 0x9fd6e8, cond: 0.1, conductive: true, desc: "Sparked or lit, bursts into a blast of cold that freezes everything near." },
  { name: "Surge charge", kind: K_SOLID, color: 0xd6c26a, cond: 0.1, conductive: true, desc: "Sparked or lit, sparks every conductor within 16 grains at once." },
  { name: "Firework", kind: K_POWDER, color: 0xd9577a, dens: 30, cond: 0.08, desc: "Lit, it rockets up trailing flame, then bursts into colored light." },
  { name: "Pressure mine", kind: K_SOLID, color: 0x5d5a52, cond: 0.1, desc: "Explodes under strong air pressure or when something hits it hard." },
  { name: "Implosion charge", kind: K_SOLID, color: 0x5a5a8a, cond: 0.1, conductive: true, desc: "Sparked or lit, collapses the air around it and pulls everything in." },
  { name: "Heat", kind: K_EMPTY, color: 0xf89a53, desc: "Raises the temperature under the brush." },
  { name: "Cool", kind: K_EMPTY, color: 0x82bcf5, desc: "Lowers the temperature under the brush." },
  { name: "Pressure", kind: K_EMPTY, color: 0xe86868, desc: "Adds air pressure and pushes loose grains away." },
  { name: "Vacuum", kind: K_EMPTY, color: 0x6395f1, desc: "Lowers air pressure and pulls loose grains inward." },
  { name: "Spark", kind: K_EMPTY, color: 0xfcf2a1, desc: "Pulses current directly into conductors." },
]

const MATERIAL_COUNT = HEAT_BRUSH
const N = DEFS.length
const KIND = new Uint8Array(N)
const TEMP0 = new Float32Array(N)
const FLAM = new Uint8Array(N)
const ALPHA = new Float32Array(N)
const HEX: `#${string}`[] = []

// keep slots in sync with rust
const materialBytes = 36
const materials = new Uint8Array(MATERIAL_COUNT * materialBytes)
const properties16 = new Int16Array(materials.buffer)
const properties32 = new Float32Array(materials.buffer)
DEFS.forEach((d, id) => {
  KIND[id] = d.kind
  TEMP0[id] = d.temp ?? AMBIENT
  FLAM[id] = d.flam ?? 0
  ALPHA[id] = d.alpha ?? 1
  HEX[id] = `#${d.color.toString(16).padStart(6, "0")}`

  if (id >= MATERIAL_COUNT) return
  const b = id * materialBytes
  materials[b] = d.kind
  materials[b + 1] = d.flam ?? 0
  materials[b + 2] = d.expl ?? 0
  materials[b + 3] = d.conductive ? 1 : 0
  materials[b + 4] = d.high?.[1] ?? NONE
  materials[b + 5] = d.low?.[1] ?? NONE
  materials[b + 6] = d.solid ?? STONE
  materials[b + 7] = d.burnsTo ?? NONE
  materials[b + 8] = d.flow ?? 0
  properties16[b / 2 + 5] = d.burn ?? 0
  properties32[b / 4 + 3] = d.cond ?? 0.1
  properties32[b / 4 + 4] = d.ign ?? 99999
  properties32[b / 4 + 5] = d.high?.[0] ?? 0
  properties32[b / 4 + 6] = d.low?.[0] ?? 0
  properties32[b / 4 + 7] = TEMP0[id]!
  properties16[b / 2 + 17] = d.lifetime ?? 0
  properties16[b / 2 + 16] = d.dens ?? (d.kind === K_SOLID ? 1000 : 0)
})

const PALETTE: [string, number[]][] = [
  ["Tools", [ERASE, HEAT_BRUSH, COOL_BRUSH, PRESSURE_BRUSH, VACUUM_BRUSH, SPARK_BRUSH]],
  ["Solids", [WALL, STONE, METAL, GLASS, WOOD, ICE, PLANT, RUST, COPPER, SILVER, GOLD, TUNGSTEN, CERAMIC, BRICK, QUARTZ, CONCRETE, WAX, SPONGE, RUBBER, INSULATOR, ALLOY, TIN, SOLDER, BASALT, PORCELAIN, RESIN, FROST, ALUMINUM, TITANIUM, ZINC, GRAPHITE, DIAMOND, CORK]],
  ["Powders", [SAND, SALT, SNOW, ASH, COAL, SHARDS, GRAVEL, CLAY, CEMENT, YEAST, PROPAGULE, FERTILIZER, DRY_ICE, SILT, PUMICE, CHARCOAL, IRON_FILINGS, AMBER_DUST, LIMESTONE, SAWDUST, SUGAR, PIGMENT]],
  ["Liquids", [WATER, BRINE, OIL, ACID, MAGMA, WET_CLAY, SLURRY, MOLTEN_WAX, GEL, CRYOFLUID, LIQUID_METAL, MOLTEN_TIN, SAP, GLYCEROL, ALKALINE, INK, BRACKISH_SLUDGE, ETHANOL, LATHER]],
  ["Gases", [STEAM, SMOKE, MARSH, FIRE, FOAM, OXYGEN, CARBON_DIOXIDE, ARGON, PLASMA, HELIUM, MIST, FUEL_VAPOR, NEON, NITROGEN, DENSE_MIST]],
  ["Devices", [BATTERY, LAMP, HEATER, COOLER, FOUNT, DRAIN, VENT, SUCTION, FAN, THERMAL_SENSOR, PRESSURE_SENSOR, PROXIMITY_SENSOR, DIODE, FUSE, HEAT_SWITCH, POWER_MOVER, POWER_DRAIN, POWER_FOUNT, THERMAL_BRIDGE, PRESSURE_VALVE]],
  ["Transport", [PIPE_IN, PIPE, PIPE_OUT, PORTAL_IN, PORTAL_OUT]],
  ["Circuits", [SEND_A, RECV_A, SEND_B, RECV_B, CAPACITOR, LATCH, INVERTER, AND_GATE, OSCILLATOR, ONE_SHOT, POSITIVE_SEMI, NEGATIVE_SEMI, INSTANT_WIRE, SWITCH]],
  ["Barriers", [LIQUID_FILTER, POWDER_FILTER, GAS_FILTER, POWER_GATE, AIR_GRATE]],
  ["Walls", [CONDUCTIVE_WALL, FAN_WALL, GRAVITY_WALL, DETECTOR_WALL]],
  ["Bursts", [BLAST, VOLATILE, FLASH_CRYSTAL, PULSE_GEL, BURST_POD, THERMITE, SHOCK_OIL, FRAG_CHARGE, FROST_CHARGE, SURGE_CHARGE, FIREWORK, PRESSURE_MINE, IMPLOSION_CHARGE]],
  ["Radiation", [DECAY_CRYSTAL, DECAY_MOTE, FUSION_DUST]],
  ["Optics", [BEAM, MIRROR, LENS, LIGHT_SOURCE, LIGHT_SENSOR, LIGHT_ABSORBER, PRISM, CHARGE_MOTE, RADIANT_MOTE, GLOWSTONE, COLOR_FILTER]],
  ["Forces", [ATTRACTOR, REPELLER, GRAVITY_SHIELD, GRAVITY_PUMP, MASS_GRAIN, NEGATIVE_GRAIN, GRAVITY_SENSOR]],
]
const ORDER = PALETTE.flatMap(([, ids]) => ids)


let W = 0
let H = 0
const BLOCK = 4
let BW = 0
let state = createState(0, 0)
state.clock[1] = 0x9e3779b9
state.clock[2] = 1
let { el, meta, life, temp, spark, cool, seed, pres } = state

function rnd() {
  let rng = state.clock[1]!
  rng ^= rng << 13
  rng ^= rng >>> 17
  rng ^= rng << 5
  state.clock[1] = rng
  return (rng >>> 0) / 4294967296
}

function resize(w: number, h: number) {
  w = Math.max(1, w)
  h = Math.max(1, h)
  if (w === W && h === H) return
  const old = state
  const oldW = W
  const oldH = H
  W = w
  H = h
  const size = W * H
  const clock = state.clock
  BW = Math.ceil(W / BLOCK)
  state = createState(size, BW * Math.ceil(H / BLOCK))
  state.clock.set(clock)
  ;({ el, meta, life, temp, spark, cool, seed, pres } = state)
  temp.fill(AMBIENT)
  for (let i = 0; i < size; i++) seed[i] = (rnd() * 256) | 0
  // keep piles anchored to the floor
  const shift = H - oldH
  for (let y = 0; y < oldH; y++) {
    const ny = y + shift
    if (ny < 0 || ny >= H) continue
    for (let x = 0; x < Math.min(oldW, W); x++) {
      const a = x + y * oldW
      const b = x + ny * W
      el[b] = old.el[a]!
      meta[b] = old.meta[a]!
      life[b] = old.life[a]!
      temp[b] = old.temp[a]!
      spark[b] = old.spark[a]!
      cool[b] = old.cool[a]!
      seed[b] = old.seed[a]!
      state.walls[b] = old.walls[a]!
      state.orientation[b] = old.orientation[a]!
      state.cargoTemp[b] = old.cargoTemp[a]!
      state.cargoMeta[b] = old.cargoMeta[a]!
      state.momentumX[b] = old.momentumX[a]!
      state.momentumY[b] = old.momentumY[a]!
      state.remainderX[b] = old.remainderX[a]!
      state.remainderY[b] = old.remainderY[a]!
      for (let color = 0; color < 3; color++) {
        state.photons[b * 3 + color] = old.photons[a * 3 + color]!
      }
    }
  }
}

function clearWorld() {
  el.fill(0)
  meta.fill(0)
  life.fill(0)
  state.walls.fill(0)
  state.orientation.fill(0)
  state.photons.fill(0)
  state.cargoTemp.fill(0)
  state.cargoMeta.fill(0)
  state.momentumX.fill(0)
  state.momentumY.fill(0)
  state.remainderX.fill(0)
  state.remainderY.fill(0)
  temp.fill(AMBIENT)
  spark.fill(0)
  cool.fill(0)
  pres.fill(0)
  state.windX.fill(0)
  state.windY.fill(0)
  state.stamp.fill(0)
}

function initLife(e: number) {
  if (e === FIRE) return 12 + ((rnd() * 30) | 0)
  if (e === SMOKE) return 80 + ((rnd() * 120) | 0)
  return DEFS[e]!.lifetime ?? 0
}

function become(i: number, e: number) {
  el[i] = e
  meta[i] = 0
  life[i] = initLife(e)
  spark[i] = 0
  cool[i] = 0
  state.orientation[i] = 0
  state.cargoMeta[i] = 0
  state.cargoTemp[i] = 0
  state.momentumX[i] = state.momentumY[i] = 0
  state.remainderX[i] = state.remainderY[i] = 0
}

function place(i: number, e: number) {
  become(i, e)
  temp[i] = TEMP0[e]!
  seed[i] = (rnd() * 256) | 0
  if (KIND[e] === K_POWDER || KIND[e] === K_LIQUID || KIND[e] === K_GAS) {
    state.momentumX[i] = rnd() * 0.4 - 0.2
    state.momentumY[i] = rnd() * 0.5
  }
  if (e === MAGMA) meta[i] = STONE
}

function step() {
  if (W > 0) stepWorld(state.bytes, materials, W, H)
}

function explode(x: number, y: number, radius: number) {
  if (W > 0) explodeWorld(state.bytes, materials, W, H, x, y, radius)
}


const VIEWS = ["normal", "heat", "pressure"] as const
let view = 0
const RENDERS = ["braille", "blocks", "pixels"] as const
const BRAILLE_RENDER = 0
const BLOCKS_RENDER = 1
const PIXELS_RENDER = 2
let render = process.argv.includes("--braille") ? BRAILLE_RENDER : BLOCKS_RENDER
let renderChosen = process.argv.includes("--braille") || process.argv.includes("--blocks")
let canDrawPixels = false

const ZOOMS = [1, 2, 4, 8]
let zoom = 1
let viewX = 0
let viewY = 0

function clampView() {
  if (zoom === 1) {
    viewX = viewY = 0
    return
  }
  viewX = Math.max(0, Math.min(Math.floor(viewX), W - Math.ceil(W / zoom)))
  viewY = Math.max(0, Math.min(Math.floor(viewY), H - Math.ceil(H / zoom)))
}

/** keep the same grain under the cursor */
function setZoom(next: number, gx = viewX + W / zoom / 2, gy = viewY + H / zoom / 2) {
  const fx = (gx - viewX) / (W / zoom)
  const fy = (gy - viewY) / (H / zoom)
  zoom = next
  viewX = gx - fx * (W / zoom)
  viewY = gy - fy * (H / zoom)
  clampView()
}

function mix(a: number, b: number, t: number) {
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255
  return (
    ((ar + (br - ar) * t) << 16) |
    ((ag + (bg - ag) * t) << 8) |
    (ab + (bb - ab) * t)
  )
}

const BACKGROUND = 0x0b0c10
const HEAT_STOPS: [number, number][] = [
  [-100, 0x2a1aff],
  [-10, 0x1f8fff],
  [22, 0x0e2a2a],
  [100, 0x1fbf5f],
  [300, 0xe8d32a],
  [800, 0xff5a1a],
  [1500, 0xff2a2a],
  [3200, 0xffdbc6],
  [MAX_TEMP, 0xffffff],
]

function heatColor(t: number) {
  if (t <= HEAT_STOPS[0]![0]) return HEAT_STOPS[0]![1]
  for (let s = 1; s < HEAT_STOPS.length; s++) {
    const [t1, c1] = HEAT_STOPS[s]!
    if (t <= t1) {
      const [t0, c0] = HEAT_STOPS[s - 1]!
      return mix(c0, c1, (t - t0) / (t1 - t0))
    }
  }
  return 0xffffff
}

const isWall = (e: number) => e >= CONDUCTIVE_WALL && e <= DETECTOR_WALL
const blocksParticles = (i: number) => state.walls[i] !== 0 && state.walls[i] !== DETECTOR_WALL
const hasPhoton = (i: number) => (state.photons[i * 3]! | state.photons[i * 3 + 1]! | state.photons[i * 3 + 2]!) !== 0
const visibleMaterial = (i: number) => state.walls[i]! || el[i]! || (hasPhoton(i) ? BEAM : ERASE)
const portalChannel = (i: number) => Math.floor((temp[i]! - AMBIENT) / 75 + 0.5)
const delaySteps = (i: number) => Math.max(1, Math.min(250, 14 + portalChannel(i) * 6))
const filterColors = [0xef5356, 0x5dd878, 0x5888ef, 0xddd8ce]
let brushTurn = 0
let beamHeading = 0
const rotates = (e: number) => [DIODE, CAPACITOR, LATCH, INVERTER, AND_GATE, ONE_SHOT, LIGHT_SOURCE, FAN_WALL, BEAM, COLOR_FILTER].includes(e)

// hash flicker to keep drawing from changing simulation randomness
const FLICKER_RATE = 8

function flicker(i: number) {
  let h = Math.imul(i ^ Math.floor((now * FLICKER_RATE) / 1000), 0x9e3779b1)
  h ^= h >>> 15
  h = Math.imul(h, 0x85ebca77)
  return (h >>> 24) & 255
}

function materialColor(i: number) {
  if (hasPhoton(i)) {
    return (state.photons[i * 3] ? 0xff0000 : 0x260000)
      | (state.photons[i * 3 + 1] ? 0x00ff00 : 0x002600)
      | (state.photons[i * 3 + 2] ? 0x0000ff : 0x000026)
  }
  const e = visibleMaterial(i)
  if (e === ERASE) return BACKGROUND
  let c = DEFS[e]!.color
  const k = KIND[e]!
  if ((e === PIPE || e === PIPE_IN || e === PIPE_OUT) && meta[i]) {
    return mix(c, DEFS[meta[i]!]!.color, 0.8)
  }
  if (e === DETECTOR_WALL && el[i] !== ERASE) c = mix(c, DEFS[el[i]!]!.color, 0.65)
  if (e === COLOR_FILTER) return filterColors[state.orientation[i] & 3]!
  if (e === SWITCH && meta[i]) return 0x8cce94
  if (e === BURST_POD && life[i]) return life[i]! % 6 < 3 ? 0xffd17f : c
  if (e === FIRE) {
    const f = Math.min(1, life[i]! / 30)
    c = mix(0xb0200a, 0xffe08a, f)
  } else if (e === MAGMA) {
    c = mix(0x5a1200, 0xffa030, Math.max(0, Math.min(1, (temp[i]! - 700) / 1000)))
  } else if (e === LAMP && (spark[i] || cool[i])) {
    c = 0xffe78a
  } else {
    const spread = k === K_POWDER ? 0.14 : k === K_SOLID ? 0.06 : 0.04
    const v = ((seed[i]! - 128) / 128) * spread
    c = v > 0 ? mix(c, 0xffffff, v) : mix(c, 0x000000, -v)
    if (FLAM[e] && life[i]) {
      const h = flicker(i)
      if (h < 128) c = mix(c, 0xff7a1a, 0.5 + (h & 127) / 320)
    }
    const t = temp[i]!
    if (t > 450 && k !== K_GAS) c = mix(c, 0xff5a14, Math.min(0.85, (t - 450) / 900))
  }
  if (spark[i] && e !== LAMP) c = 0xfff2a8
  if (k === K_GAS && e !== FIRE) c = mix(BACKGROUND, c, ALPHA[e]!)
  return c
}

function pressureTint(x: number, y: number) {
  const p = pres[(x >> 2) + (y >> 2) * BW] ?? 0
  return mix(BACKGROUND, p > 0 ? 0xff3b3b : 0x3b7bff, Math.min(1, Math.abs(p) / 40) * 0.6)
}

const DOTS = [
  [0x01, 0x02, 0x04, 0x40],
  [0x08, 0x10, 0x20, 0x80],
]
const BRAILLE = 0x2800
const FULL_BLOCK = 0x2588
const SPACE = 0x20

// pack colors into style ids to avoid growing the cache
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

function cellStyle(frame: Frame, col: number, row: number, fg: number, bg: number) {
  const at = ((row & 3) << 2) | (col & 3)
  return frame.styles.rgb(fg, bg, BAYER[at]!, BAYER[(at + 6) & 15]!)
}

/** average dot colors, fill solid and liquid blocks */
function drawWorld(frame: Frame) {
  const cells = frame.cells
  for (let row = 0; row < stage.rows; row++) {
    for (let col = 0; col < stage.columns; col++) {
      let bits = 0
      let r = 0
      let g = 0
      let b = 0
      let n = 0
      let first = -1
      let mixed = false
      let airHeat = 0
      let air = 0
      for (let dx = 0; dx < 2; dx++) {
        const x = viewX + Math.floor((col * 2 + dx) / zoom)
        if (x >= W) continue
        for (let dy = 0; dy < 4; dy++) {
          const y = viewY + Math.floor((row * 4 + dy) / zoom)
          if (y >= H) continue
          const i = x + y * W
          const e = visibleMaterial(i)
          if (e === ERASE) {
            airHeat += temp[i]!
            air++
            continue
          }
          bits |= DOTS[dx]![dy]!
          const c = view === 1 ? heatColor(temp[i]!) : materialColor(i)
          r += (c >> 16) & 255
          g += (c >> 8) & 255
          b += c & 255
          n++
          if (first < 0) first = e
          else if (first !== e) mixed = true
        }
      }

      let bg = BACKGROUND
      if (view === 1 && air) bg = mix(BACKGROUND, heatColor(airHeat / air), 0.3)
      if (view === 2) {
        const gx = viewX + Math.floor((col * 2) / zoom)
        const gy = viewY + Math.floor((row * 4) / zoom)
        bg = pressureTint(gx, gy)
      }
      if (!n) {
        setCell(cells, stage.x + col, stage.y + row, SPACE, cellStyle(frame, col, row, bg, bg))
        continue
      }
      let fg = ((r / n) << 16) | ((g / n) << 8) | (b / n)
      if (view === 2) fg = mix(BACKGROUND, fg, 0.5)
      const k = KIND[first]!
      const solidLook = bits === 0xff && !mixed && (k === K_SOLID || k === K_LIQUID)
      setCell(
        cells,
        stage.x + col,
        stage.y + row,
        solidLook ? FULL_BLOCK : BRAILLE | bits,
        cellStyle(frame, col, row, fg, bg),
      )
    }
  }
}

const UPPER_HALF = 0x2580

function patchColor(x0: number, y0: number, x1: number, y1: number) {
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  let total = 0
  let airHeat = 0
  let air = 0
  for (let y = y0; y < y1 && y < H; y++) {
    for (let x = x0; x < x1 && x < W; x++) {
      total++
      const i = x + y * W
      if (visibleMaterial(i) === ERASE) {
        airHeat += temp[i]!
        air++
        continue
      }
      const c = view === 1 ? heatColor(temp[i]!) : materialColor(i)
      r += (c >> 16) & 255
      g += (c >> 8) & 255
      b += c & 255
      n++
    }
  }
  let bg = BACKGROUND
  if (view === 1 && air) bg = mix(BACKGROUND, heatColor(airHeat / air), 0.3)
  if (view === 2) {
    bg = pressureTint(x0, y0)
  }
  if (!n) return bg
  let fg = ((r / n) << 16) | ((g / n) << 8) | (b / n)
  if (view === 2) fg = mix(BACKGROUND, fg, 0.5)
  const share = n / total
  return share >= 0.75 ? fg : mix(bg, fg, share >= 0.5 ? 0.8 : 0.5)
}

function drawBlocks(frame: Frame) {
  const cells = frame.cells
  for (let row = 0; row < stage.rows; row++) {
    for (let col = 0; col < stage.columns; col++) {
      const x0 = viewX + Math.floor((col * 2) / zoom)
      const x1 = viewX + Math.floor((col * 2 + 1) / zoom) + 1
      const y0 = viewY + Math.floor((row * 4) / zoom)
      const y1 = viewY + Math.floor((row * 4 + 1) / zoom) + 1
      const y2 = viewY + Math.floor((row * 4 + 2) / zoom)
      const y3 = viewY + Math.floor((row * 4 + 3) / zoom) + 1
      const upper = patchColor(x0, y0, x1, y1)
      const lower = patchColor(x0, y2, x1, y3)
      setCell(cells, stage.x + col, stage.y + row, UPPER_HALF, cellStyle(frame, col, row, upper, lower))
    }
  }
}

function grainColor(x: number, y: number) {
  const i = x + y * W
  let bg = BACKGROUND
  if (view === 1) bg = mix(BACKGROUND, heatColor(temp[i]!), 0.3)
  else if (view === 2) bg = pressureTint(x, y)
  if (visibleMaterial(i) === ERASE) return bg
  if (view === 1) return heatColor(temp[i]!)
  const c = materialColor(i)
  return view === 2 ? mix(bg, c, 0.5) : c
}

// swap images to avoid flicker while the terminal loads them
const PIXEL_RATE = 30
const LIGHT_WEIGHTS = [0.18, 0.52, 1, 0.52, 0.18]
// The stage is cut into tiles of at most `PLACEHOLDER_MOST` cells a side, the most one kitty
// placement can address. Each tile has two images that take turns, `front` being on screen.
type PixelTile = { column: number; row: number; columns: number; rows: number; images: [Image, Image]; front: number }
let tiles: PixelTile[] = []
let tiledFor = ""
let canvas = new Uint8Array(0)
let imageSentAt = -Infinity
let backdrop = new Uint32Array(0)
let light = new Float32Array(0)

function preparePixelLighting(width: number, height: number) {
  backdrop = new Uint32Array(width * height)
  light = new Float32Array(width * height * 3)
  for (let y = 0; y < height; y++) {
    const dy = (y / height - 0.48) * 1.7
    for (let x = 0; x < width; x++) {
      const dx = (x / width - 0.5) * 1.6
      const falloff = Math.max(0, 1 - dx * dx - dy * dy)
      backdrop[x + y * width] = mix(0x080a12, 0x171f36, falloff * falloff)
    }
  }
}

function emission(i: number) {
  if (hasPhoton(i)) return 0.8
  if (spark[i] || (el[i] === LAMP && cool[i])) return 0.37
  const e = el[i]
  if (e === FIRE || e === PLASMA || e === RADIANT_MOTE) return 0.54
  if (e === MAGMA) return Math.max(0, Math.min(0.28, (temp[i]! - 700) / 3000))
  if (e === GLOWSTONE) return 0.16
  return 0
}

// Spread emission horizontally here and vertically during composition. The grain itself stays sharp.
function spreadLight(x: number, y: number, width: number, color: number, strength: number) {
  const red = ((color >> 16) & 255) * strength
  const green = ((color >> 8) & 255) * strength
  const blue = (color & 255) * strength
  for (let dx = Math.max(-2, -x); dx <= Math.min(2, width - 1 - x); dx++) {
    const at = (y * width + x + dx) * 3
    const weight = LIGHT_WEIGHTS[dx + 2]!
    light[at] += red * weight
    light[at + 1] += green * weight
    light[at + 2] += blue * weight
  }
}

function compositeLight(pixels: Uint8Array, width: number, height: number) {
  for (let y = 0; y < height; y++) {
    const top = Math.max(-2, -y)
    const bottom = Math.min(2, height - 1 - y)
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      let red = 0, green = 0, blue = 0
      for (let dy = top; dy <= bottom; dy++) {
        const at = (i + dy * width) * 3
        const weight = LIGHT_WEIGHTS[dy + 2]!
        red += light[at]! * weight
        green += light[at + 1]! * weight
        blue += light[at + 2]! * weight
      }
      const at = i * 4
      pixels[at] += (255 - pixels[at]!) * Math.min(0.52, red / 255)
      pixels[at + 1] += (255 - pixels[at + 1]!) * Math.min(0.52, green / 255)
      pixels[at + 2] += (255 - pixels[at + 2]!) * Math.min(0.52, blue / 255)
    }
  }
}

const deleteImage = (id: number) => `\x1b_Ga=d,d=I,i=${id},q=2\x1b\\`

function dropImage(frame: Frame) {
  for (const tile of tiles) for (const image of tile.images) frame.graphicsOut.push(deleteImage(image.id))
  tiles = []
  tiledFor = ""
}

/** Lets the terminal drop the images as the game quits: tui doesn't, and they'd linger in its memory. */
function releaseImages() {
  if (!tiles.length) return
  process.stdout.write(tiles.flatMap((tile) => tile.images.map((image) => deleteImage(image.id))).join(""))
}

function drawPixels(frame: Frame) {
  const width = stage.columns * 2
  const height = stage.rows * 4
  // tui can draw several frames before one paint (a key or mouse event draws at once), but
  // writes all their image data together with only the last frame's cells. Swap only once the
  // last swap has reached the terminal: otherwise a second swap resends the image on screen.
  let painted = frame.graphicsOut.length === 0
  const size = `${width}x${height}`
  if (tiledFor !== size) {
    painted = true
    dropImage(frame)
    canvas = new Uint8Array(width * height * 4)
    for (let row = 0; row < stage.rows; row += PLACEHOLDER_MOST) {
      for (let column = 0; column < stage.columns; column += PLACEHOLDER_MOST) {
        const columns = Math.min(PLACEHOLDER_MOST, stage.columns - column)
        const rows = Math.min(PLACEHOLDER_MOST, stage.rows - row)
        const [w, h] = [columns * 2, rows * 4]
        const images: [Image, Image] = [createImage(new Uint8Array(w * h * 4), w, h), createImage(new Uint8Array(w * h * 4), w, h)]
        tiles.push({ column, row, columns, rows, images, front: 0 })
      }
    }
    tiledFor = size
    preparePixelLighting(width, height)
    imageSentAt = -Infinity
  }
  // allow half a frame for early draws
  if (painted && frame.time - imageSentAt >= 1000 / PIXEL_RATE - 8) {
    const drawn = canvas
    const row = width * 4
    const normal = view === 0
    let hasLight = false
    if (normal) light.fill(0)
    let lastY = -1
    for (let py = 0; py < height; py++) {
      const y = viewY + Math.floor(py / zoom)
      const at = py * row
      if (!normal && y === lastY) {
        drawn.copyWithin(at, at - row, at)
        continue
      }
      lastY = y
      let lastX = -1
      let c = BACKGROUND
      let strength = 0
      let empty = true
      for (let px = 0; px < width; px++) {
        const x = viewX + Math.floor(px / zoom)
        if (x !== lastX) {
          const inside = x < W && y < H
          const i = x + y * W
          c = inside ? grainColor(x, y) : BACKGROUND
          empty = !inside || visibleMaterial(i) === ERASE
          strength = normal && !empty ? emission(i) : 0
          lastX = x
        }
        if (strength > 0) {
          spreadLight(px, py, width, c, strength)
          hasLight = true
        }
        const color = normal && empty ? backdrop[py * width + px]! : c
        const o = at + px * 4
        drawn[o] = (color >> 16) & 255
        drawn[o + 1] = (color >> 8) & 255
        drawn[o + 2] = color & 255
        drawn[o + 3] = 255
      }
    }
    if (hasLight) compositeLight(drawn, width, height)
    for (const tile of tiles) {
      const shown = tile.images[tile.front]!
      const back = tile.images[1 - tile.front]!
      const pixels = back.pixels
      const rowBytes = tile.columns * 2 * 4
      for (let y = 0; y < tile.rows * 4; y++) {
        const from = ((tile.row * 4 + y) * width + tile.column * 2) * 4
        pixels.set(drawn.subarray(from, from + rowBytes), y * rowBytes)
      }
      let changed = !shown.sent
      for (let o = 0; o < pixels.length && !changed; o++) changed = pixels[o] !== shown.pixels[o]
      if (changed) {
        // The image off screen takes the new picture under its own id and comes forward.
        frame.graphicsOut.push(transmitPixels(back, pixels, tile.columns, tile.rows))
        tile.front = 1 - tile.front
        imageSentAt = frame.time
      }
    }
  }
  for (const tile of tiles) {
    const rect = { x: stage.x + tile.column, y: stage.y + tile.row, columns: tile.columns, rows: tile.rows }
    drawImage(frame, rect, tile.images[tile.front]!)
  }
}

// The most rows or columns a kitty placeholder can address, as tui's `drawImage` caps them.
const PLACEHOLDER_MOST = 297
let rgb = Buffer.alloc(0)

/**
 * The kitty graphics commands that send `image` its new pixels and place it in `columns` by
 * `rows` cells. tui's `drawImage` would send them too, but builds its base64 a character at a
 * time; Node's is native, and sending RGB instead of RGBA is a quarter less to write. Marking the
 * image sent leaves `drawImage` only the placeholder cells to draw.
 */
function transmitPixels(image: Image, pixels: Uint8Array, columns: number, rows: number) {
  const count = image.width * image.height
  if (rgb.length !== count * 3) rgb = Buffer.alloc(count * 3)
  for (let p = 0, q = 0; p < count; p++, q += 3) {
    rgb[q] = pixels[p * 4]!
    rgb[q + 1] = pixels[p * 4 + 1]!
    rgb[q + 2] = pixels[p * 4 + 2]!
  }
  const data = rgb.toString("base64")
  const chunk = 4096
  let out = ""
  for (let at = 0; at < data.length; at += chunk) {
    const more = at + chunk < data.length ? 1 : 0
    const keys = at === 0 ? `a=t,f=24,s=${image.width},v=${image.height},i=${image.id},q=2,m=${more}` : `m=${more}`
    out += `\x1b_G${keys};${data.slice(at, at + chunk)}\x1b\\`
  }
  const c = Math.min(columns, PLACEHOLDER_MOST)
  const r = Math.min(rows, PLACEHOLDER_MOST)
  out += `\x1b_Ga=p,U=1,i=${image.id},p=1,c=${c},r=${r},q=2\x1b\\`
  image.sent = true
  image.columns = c
  image.rows = r
  return out
}


let selected = SAND
let brush = 4
let paused = false
let replace = false
let showHelp = false
let helpScroll = 0
let stepOnce = false
let message = ""
let messageUntil = 0
let now = 0
let stage: Rect = { x: 0, y: 0, columns: 1, rows: 1 }
let panel: Rect = { x: 0, y: 0, columns: 1, rows: 1 }
const SAVE_FILE = "terminal-sand.sav"

const SPEEDS = [0.25, 0.5, 1, 2, 4]
const SPEED_LABELS = ["¼×", "½×", "1×", "2×", "4×"]
let speed = 2
let stepDebt = 0

const TOOLS = ["brush", "line", "rectangle", "filled rectangle", "fill"] as const
const BRUSH_TOOL = 0
const LINE_TOOL = 1
const RECT_TOOL = 2
const BOX_TOOL = 3
const FILL_TOOL = 4
let tool = BRUSH_TOOL
const isShapeTool = () => tool === LINE_TOOL || tool === RECT_TOOL || tool === BOX_TOOL

const pointer = {
  x: -1,
  y: -1,
  down: "none" as "none" | "left" | "right",
  lastX: -1,
  lastY: -1,
  startX: -1,
  startY: -1,
}

function say(text: string) {
  message = text
  messageUntil = now + 2500
}

function paintPressure(cx: number, cy: number, radius: number, amount: number) {
  for (let by = Math.max(0, Math.floor((cy - radius) / BLOCK)); by < Math.ceil(H / BLOCK); by++) {
    const y = by * BLOCK
    if (y > cy + radius) break
    for (let bx = Math.max(0, Math.floor((cx - radius) / BLOCK)); bx < BW; bx++) {
      const x = bx * BLOCK
      if (x > cx + radius) break
      const dx = cx - Math.max(x, Math.min(cx, Math.min(W, x + BLOCK)))
      const dy = cy - Math.max(y, Math.min(cy, Math.min(H, y + BLOCK)))
      if (dx * dx + dy * dy > radius * radius) continue
      const b = bx + by * BW
      pres[b] = Math.max(-200, Math.min(200, pres[b]! + amount))
    }
  }
}

const isPressureTool = (e: number) => e === PRESSURE_BRUSH || e === VACUUM_BRUSH

function applyCell(i: number, e: number, force: boolean) {
  if (e === ERASE) {
    if (state.walls[i] !== ERASE) {
      state.walls[i] = ERASE
      if (el[i] === ERASE) {
        state.orientation[i] = 0
        spark[i] = cool[i] = 0
      }
    } else {
      state.photons.fill(0, i * 3, i * 3 + 3)
      place(i, ERASE)
    }
    return
  }
  if (isWall(e)) {
    if (!force && state.walls[i] !== ERASE) return
    if (e !== DETECTOR_WALL) place(i, ERASE)
    state.walls[i] = e
    if (e === FAN_WALL) state.orientation[i] = brushTurn
    return
  }
  if (e === HEAT_BRUSH || e === COOL_BRUSH) {
    if (el[i] !== WALL && !blocksParticles(i)) {
      const delta = e === HEAT_BRUSH ? 75 : -75
      temp[i] = Math.max(-273.15, Math.min(MAX_TEMP, temp[i]! + delta))
    }
    return
  }
  if (e === SPARK_BRUSH) {
    const material = state.walls[i] === CONDUCTIVE_WALL ? CONDUCTIVE_WALL : el[i]!
    if (material === SWITCH) {
      meta[i] = meta[i] ? 0 : 1
      spark[i] = meta[i] ? BRUSH_SPARK : 0
    } else if (DEFS[material]!.conductive && material !== DIODE && !spark[i] && !cool[i]) {
      if (material !== HEAT_SWITCH || temp[i]! >= 70) spark[i] = BRUSH_SPARK
      if (material === CAPACITOR && !life[i]) life[i] = delaySteps(i) + 1
    }
    return
  }
  if (blocksParticles(i)) return
  if (e === BEAM) {
    const direction = Math.round(beamHeading * 4096 / 360) & 4095
    state.photons.fill((150 | (direction << 8) | (32 << 20) | (32 << 26)) >>> 0, i * 3, i * 3 + 3)
    return
  }
  if (!force && el[i] !== ERASE) return
  place(i, e)
  if (rotates(e)) state.orientation[i] = brushTurn
}

/** push each air block once */
function applyCells(cells: Iterable<number>, e: number, force: boolean) {
  if (isPressureTool(e)) {
    const blocks = new Set<number>()
    for (const i of cells) blocks.add(((i % W) >> 2) + (((i / W) | 0) >> 2) * BW)
    const amount = e === PRESSURE_BRUSH ? 12 : -12
    for (const b of blocks) pres[b] = Math.max(-200, Math.min(200, pres[b]! + amount))
    return
  }
  for (const i of cells) applyCell(i, e, force)
}

function paintAt(cx: number, cy: number, e: number, density = 1) {
  const r = brush
  const radius = r + 0.75
  if (isPressureTool(e)) {
    paintPressure(cx, cy, radius, e === PRESSURE_BRUSH ? 12 : -12)
    return
  }
  const material = e !== ERASE && e !== BEAM && !isWall(e) && e < MATERIAL_COUNT
  const lim = radius * radius
  for (let py = Math.floor(cy - r - 1); py <= Math.ceil(cy + r + 1); py++) {
    if (py < 0 || py >= H) continue
    for (let px = Math.floor(cx - r - 1); px <= Math.ceil(cx + r + 1); px++) {
      if (px < 0 || px >= W) continue
      const dx = px + 0.5 - cx
      const dy = py + 0.5 - cy
      if (dx * dx + dy * dy > lim) continue
      const i = px + py * W
      if (material) {
        if (!replace && el[i] !== ERASE) continue
        const k = KIND[e]!
        if ((k === K_POWDER || k === K_GAS) && r > 0 && rnd() < 0.5) continue
        if (rnd() > density) continue
      }
      applyCell(i, e, replace)
    }
  }
}

function paintLine(x0: number, y0: number, x1: number, y1: number, e: number) {
  const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let s = 0; s <= steps; s++) {
    const t = s / steps
    paintAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, e)
  }
}


const clampX = (x: number) => Math.max(0, Math.min(W - 1, Math.floor(x)))
const clampY = (y: number) => Math.max(0, Math.min(H - 1, Math.floor(y)))

function linePoints(x0: number, y0: number, x1: number, y1: number) {
  const out: number[] = []
  const dx = Math.abs(x1 - x0)
  const dy = -Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1
  const sy = y0 < y1 ? 1 : -1
  let err = dx + dy
  for (;;) {
    out.push(x0 + y0 * W)
    if (x0 === x1 && y0 === y1) break
    const e2 = 2 * err
    if (e2 >= dy) {
      err += dy
      x0 += sx
    }
    if (e2 <= dx) {
      err += dx
      y0 += sy
    }
  }
  return out
}

function rectPoints(x0: number, y0: number, x1: number, y1: number, filled: boolean) {
  const out: number[] = []
  const left = Math.min(x0, x1)
  const right = Math.max(x0, x1)
  const top = Math.min(y0, y1)
  const bottom = Math.max(y0, y1)
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (filled || y === top || y === bottom || x === left || x === right) out.push(x + y * W)
    }
  }
  return out
}

function shapePoints(outline = false) {
  const x0 = clampX(pointer.startX)
  const y0 = clampY(pointer.startY)
  const x1 = clampX(pointer.lastX)
  const y1 = clampY(pointer.lastY)
  if (tool === LINE_TOOL) return linePoints(x0, y0, x1, y1)
  return rectPoints(x0, y0, x1, y1, tool === BOX_TOOL && !outline)
}

function shapeInfo() {
  const w = Math.abs(clampX(pointer.lastX) - clampX(pointer.startX)) + 1
  const h = Math.abs(clampY(pointer.lastY) - clampY(pointer.startY)) + 1
  return tool === LINE_TOOL ? `${TOOLS[tool]} ${Math.max(w, h)} grains` : `${TOOLS[tool]} ${w}×${h}`
}

function drawShape(e: number) {
  const points = shapePoints()
  if (tool === BOX_TOOL || brush === 0 || isPressureTool(e)) {
    applyCells(points, e, replace)
    return
  }
  for (const i of points) paintAt((i % W) + 0.5, ((i / W) | 0) + 0.5, e)
}

function fillAt(x: number, y: number, e: number) {
  const start = clampX(x) + clampY(y) * W
  const layer = isWall(e) || (e === ERASE && state.walls[start]) ? state.walls : el
  const target = layer[start]!
  if (e === target && e !== ERASE) {
    say(`That's already ${DEFS[e]!.name}`)
    return
  }
  const seen = new Uint8Array(W * H)
  const region: number[] = []
  const stack = [start]
  seen[start] = 1
  while (stack.length) {
    const i = stack.pop()!
    region.push(i)
    const cx = i % W
    const cy = (i / W) | 0
    if (cx > 0 && !seen[i - 1] && layer[i - 1] === target) (seen[i - 1] = 1), stack.push(i - 1)
    if (cx < W - 1 && !seen[i + 1] && layer[i + 1] === target) (seen[i + 1] = 1), stack.push(i + 1)
    if (cy > 0 && !seen[i - W] && layer[i - W] === target) (seen[i - W] = 1), stack.push(i - W)
    if (cy < H - 1 && !seen[i + W] && layer[i + W] === target) (seen[i + W] = 1), stack.push(i + W)
  }
  // fill ignores brush mode
  applyCells(region, e, true)
  say(`Filled ${region.length} grains of ${target === ERASE ? "air" : DEFS[target]!.name}`)
}


type PanelRow = { kind: "search" } | { kind: "group"; group: number } | { kind: "item"; id: number } | null
let panelRows: PanelRow[] = []
let panelScroll = 0
let scrolledTo = -1
const groupOf = (id: number) => PALETTE.findIndex(([, ids]) => ids.includes(id))
const openGroups = new Set<number>([groupOf(selected)])

let searching = false
let query = ""
let beforeSearch = selected

/** keyboard opens one group, clicks can open more */
function select(id: number) {
  selected = id
  const g = groupOf(id)
  if (!openGroups.has(g)) {
    openGroups.clear()
    openGroups.add(g)
  }
}

function moveSelection(by: number) {
  const list = searching ? searchMatches() : ORDER
  if (!list.length) return
  const at = list.indexOf(selected)
  const next = at < 0 ? (by > 0 ? 0 : list.length - 1) : (at + by + list.length) % list.length
  if (searching) selected = list[next]!
  else select(list[next]!)
}

function searchMatches() {
  const q = query.trim().toLowerCase()
  if (!q) return ORDER
  const byName = ORDER.filter((id) => DEFS[id]!.name.toLowerCase().includes(q))
  const byDesc = ORDER.filter((id) => !byName.includes(id) && DEFS[id]!.desc.toLowerCase().includes(q))
  return [...byName, ...byDesc]
}

function startSearch() {
  searching = true
  query = ""
  beforeSearch = selected
}

function endSearch(keep: boolean) {
  searching = false
  query = ""
  if (keep) select(selected)
  else selected = beforeSearch
}

function searchKey(key: Key) {
  if (key.text === "?") {
    showHelp = true
    helpScroll = 0
  } else if (key.name === "escape") endSearch(false)
  else if (key.name === "enter") {
    endSearch(true)
    say(`Selected ${DEFS[selected]!.name}`)
  } else if (key.name === "backspace") {
    query = query.slice(0, -1)
    selected = searchMatches()[0] ?? selected
  } else if (key.name === "down" || (key.name === "tab" && !key.shift)) moveSelection(1)
  else if (key.name === "up" || (key.name === "tab" && key.shift)) moveSelection(-1)
  else if (key.name === "char" && key.text && !key.ctrl && !key.alt) {
    query += key.text
    const first = searchMatches()[0]
    if (first !== undefined) selected = first
  }
  return true
}

function panelClick(row: number) {
  const hit = panelRows[row - panel.y]
  if (!hit) return
  if (hit.kind === "search") {
    if (!searching) startSearch()
  } else if (hit.kind === "group") {
    if (openGroups.has(hit.group)) openGroups.delete(hit.group)
    else openGroups.add(hit.group)
  } else {
    selected = hit.id
    if (searching) endSearch(true)
  }
}


function inRect(r: Rect, x: number, y: number) {
  return x >= r.x && y >= r.y && x < r.x + r.columns && y < r.y + r.rows
}

function toWorld(mx: number, my: number) {
  const x = viewX + ((mx - stage.x) * 2 + 1) / zoom
  const y = viewY + ((my - stage.y) * 4 + 2) / zoom
  // aim at the grain center while zoomed in
  return zoom > 1 ? { x: Math.floor(x) + 0.5, y: Math.floor(y) + 0.5 } : { x, y }
}

const SAVE_VERSION = 2
const SAVE_HEADER = 13
const SAVE_CELL = 46

function save(file = SAVE_FILE) {
  const buf = Buffer.alloc(SAVE_HEADER + W * H * SAVE_CELL)
  buf.write("GRNW", 0, "latin1")
  buf.writeUInt8(SAVE_VERSION, 4)
  buf.writeUInt16LE(W, 5)
  buf.writeUInt16LE(H, 7)
  buf.writeUInt32LE(state.clock[2]!, 9)
  for (let i = 0; i < W * H; i++) {
    const o = SAVE_HEADER + i * SAVE_CELL
    buf.writeUInt8(el[i]!, o)
    buf.writeUInt8(meta[i]!, o + 1)
    buf.writeUInt16LE(life[i]!, o + 2)
    buf.writeFloatLE(temp[i]!, o + 4)
    buf.writeUInt8(state.walls[i]!, o + 8)
    buf.writeUInt8(state.orientation[i]!, o + 9)
    buf.writeUInt8(state.cargoMeta[i]!, o + 10)
    buf.writeUInt8(spark[i]!, o + 11)
    buf.writeUInt8(cool[i]!, o + 12)
    buf.writeUInt8(seed[i]!, o + 13)
    buf.writeFloatLE(state.cargoTemp[i]!, o + 14)
    buf.writeFloatLE(state.momentumX[i]!, o + 18)
    buf.writeFloatLE(state.momentumY[i]!, o + 22)
    buf.writeFloatLE(state.remainderX[i]!, o + 26)
    buf.writeFloatLE(state.remainderY[i]!, o + 30)
    for (let color = 0; color < 3; color++) {
      buf.writeUInt32LE(state.photons[i * 3 + color]!, o + 34 + color * 4)
    }
  }
  writeFileSync(file, buf)
  say(`Saved to ${SAVE_FILE}`)
}

function load(file = SAVE_FILE) {
  let buf: Buffer
  try {
    buf = readFileSync(file)
  } catch {
    say(`No ${SAVE_FILE} here yet. Press s to save one.`)
    return
  }
  if (buf.length < 9 || buf.toString("latin1", 0, 4) !== "GRNW") {
    say(`${SAVE_FILE} isn't a terminal-sand save`)
    return
  }
  const version = buf.readUInt8(4)
  if (version !== 1 && version !== SAVE_VERSION) {
    say(`Unsupported terminal-sand save version ${version}`)
    return
  }
  const legacy = version === 1
  const header = legacy ? 9 : SAVE_HEADER
  const stride = legacy ? 8 : SAVE_CELL
  const w = buf.readUInt16LE(5)
  const h = buf.readUInt16LE(7)
  if (!w || !h || buf.length !== header + w * h * stride) {
    say(`${SAVE_FILE} is incomplete or damaged`)
    return
  }
  clearWorld()
  if (!legacy) state.clock[2] = buf.readUInt32LE(9) & (1 | GRAVITY_MODE | AIR_HEAT)
  const finiteFloat = (at: number, fallback: number) => {
    const n = buf.readFloatLE(at)
    return Number.isFinite(n) ? n : fallback
  }
  const shift = H - h
  for (let y = 0; y < h; y++) {
    const ny = y + shift
    if (ny < 0 || ny >= H) continue
    for (let x = 0; x < Math.min(w, W); x++) {
      const o = header + (x + y * w) * stride
      const i = x + ny * W
      const e = buf.readUInt8(o)
      const m = buf.readUInt8(o + 1)
      el[i] = e < (legacy ? COLOR_FILTER : MATERIAL_COUNT) && !isWall(e) ? e : ERASE
      meta[i] = el[i] === CAPACITOR || m < MATERIAL_COUNT ? m : ERASE
      life[i] = buf.readUInt16LE(o + 2)
      temp[i] = Math.max(-273.15, Math.min(MAX_TEMP, finiteFloat(o + 4, AMBIENT)))
      if (legacy) continue
      const wall = buf.readUInt8(o + 8)
      state.walls[i] = isWall(wall) ? wall : ERASE
      if (blocksParticles(i)) el[i] = ERASE
      state.orientation[i] = buf.readUInt8(o + 9) & 3
      state.cargoMeta[i] = buf.readUInt8(o + 10)
      spark[i] = Math.min(BRUSH_SPARK, buf.readUInt8(o + 11))
      cool[i] = buf.readUInt8(o + 12)
      seed[i] = buf.readUInt8(o + 13)
      state.cargoTemp[i] = finiteFloat(o + 14, AMBIENT)
      state.momentumX[i] = Math.max(-8, Math.min(8, finiteFloat(o + 18, 0)))
      state.momentumY[i] = Math.max(-8, Math.min(8, finiteFloat(o + 22, 0)))
      state.remainderX[i] = Math.max(-1, Math.min(1, finiteFloat(o + 26, 0)))
      state.remainderY[i] = Math.max(-1, Math.min(1, finiteFloat(o + 30, 0)))
      for (let color = 0; color < 3; color++) {
        state.photons[i * 3 + color] = buf.readUInt32LE(o + 34 + color * 4)
      }
    }
  }
  say(`Loaded ${SAVE_FILE}`)
}

function onMouse(m: NonNullable<Key["mouse"]>) {
  const onStage = inRect(stage, m.x, m.y)
  const p = toWorld(m.x, m.y)
  if (m.action === "move" || m.action === "drag") {
    pointer.x = onStage ? p.x : -1
    pointer.y = onStage ? p.y : -1
  }
  const erasing = () => pointer.down === "right"
  if (m.action === "press") {
    if (searching && !inRect(panel, m.x, m.y)) endSearch(true)
    if (onStage) {
      if (m.button === "middle") {
        const e = visibleMaterial(clampX(p.x) + clampY(p.y) * W)
        if (e !== ERASE) select(e)
        return true
      }
      pointer.down = m.button === "right" ? "right" : "left"
      pointer.x = pointer.lastX = pointer.startX = p.x
      pointer.y = pointer.lastY = pointer.startY = p.y
      const e = erasing() ? ERASE : selected
      if (tool === FILL_TOOL) {
        fillAt(p.x, p.y, e)
        pointer.down = "none"
      } else if (tool === BRUSH_TOOL) paintAt(p.x, p.y, e)
    } else if (inRect(panel, m.x, m.y)) panelClick(m.y)
    return true
  }
  if (m.action === "drag" && pointer.down !== "none" && onStage) {
    if (tool === BRUSH_TOOL) paintLine(pointer.lastX, pointer.lastY, p.x, p.y, erasing() ? ERASE : selected)
    pointer.lastX = p.x
    pointer.lastY = p.y
    return true
  }
  if (m.action === "release") {
    if (pointer.down !== "none" && isShapeTool()) drawShape(erasing() ? ERASE : selected)
    pointer.down = "none"
    return true
  }
  if (m.action === "scroll-up" || m.action === "scroll-down") {
    const up = m.action === "scroll-up"
    if (inRect(panel, m.x, m.y)) panelScroll = Math.max(0, panelScroll + (up ? -3 : 3))
    else brush = Math.max(0, Math.min(60, brush + (up ? 1 : -1)))
    return true
  }
  return true
}

function zoomBy(by: number) {
  const at = ZOOMS.indexOf(zoom)
  const next = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, at + by))]!
  if (next === zoom) {
    say(by > 0 ? `Zoomed in as far as it goes (${zoom}×)` : "Zoomed all the way out")
    return
  }
  if (pointer.x >= 0) setZoom(next, pointer.x, pointer.y)
  else setZoom(next)
  say(zoom === 1 ? "Zoom 1×, whole world" : `Zoom ${zoom}×  shift+arrows pan`)
}

function pan(dx: number, dy: number) {
  if (zoom === 1) {
    say("Zoom in with z to pan")
    return
  }
  viewX += dx * Math.max(1, Math.ceil(W / zoom / 8))
  viewY += dy * Math.max(1, Math.ceil(H / zoom / 8))
  clampView()
}

function onKey(key: Key) {
  if (key.mouse) return onMouse(key.mouse)

  if (matchesShortcut(key, "ctrl+c")) {
    releaseImages()
    process.exit(0)
  }
  if (showHelp) {
    if (key.name === "escape" || key.text === "?" || key.text === "q") showHelp = false
    else if (key.name === "down" || key.text === "j") helpScroll++
    else if (key.name === "up" || key.text === "k") helpScroll = Math.max(0, helpScroll - 1)
    return true
  }
  if (searching) return searchKey(key)

  if (key.shift && (key.name === "left" || key.name === "right" || key.name === "up" || key.name === "down")) {
    const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[key.name]
    pan(dx!, dy!)
    return true
  }

  switch (key.text) {
    case "q":
      releaseImages()
      process.exit(0)
    case " ":
      paused = !paused
      return true
    case ".":
      paused = true
      stepOnce = true
      return true
    case "<":
    case ">":
      speed = Math.max(0, Math.min(SPEEDS.length - 1, speed + (key.text === ">" ? 1 : -1)))
      say(`Speed ${SPEED_LABELS[speed]}`)
      return true
    case "[":
    case "-":
      brush = Math.max(0, brush - 1)
      return true
    case "]":
    case "=":
    case "+":
      brush = Math.min(60, brush + 1)
      return true
    case "1":
    case "2":
    case "3":
    case "4":
    case "5":
      tool = Number(key.text) - 1
      say(`Tool: ${TOOLS[tool]}`)
      return true
    case "t":
      tool = (tool + 1) % TOOLS.length
      say(`Tool: ${TOOLS[tool]}`)
      return true
    case "z":
      zoomBy(1)
      return true
    case "Z":
      zoomBy(-1)
      return true
    case "/":
      startSearch()
      return true
    case "b":
      render = (render + 1) % (canDrawPixels ? RENDERS.length : PIXELS_RENDER)
      say(["Drawing in braille dots", "Drawing in half blocks", "Drawing in pixels"][render]!)
      return true
    case "v":
      view = (view + 1) % VIEWS.length
      say(`View: ${VIEWS[view]}`)
      return true
    case "a":
      state.clock[2] = state.clock[2]! ^ AIR_HEAT
      say(state.clock[2]! & AIR_HEAT ? "Air heat on" : "Air heat off")
      return true
    case "O":
    case "o": {
      if (selected === BEAM) {
        beamHeading = (beamHeading + (key.text === "o" ? 15 : 1)) % 360
        say(`Light heading: ${beamHeading}°`)
        return true
      }
      brushTurn = (brushTurn + 1) % 4
      const directions = selected === ONE_SHOT ? ["up", "right", "down", "left"] : ["right", "down", "left", "up"]
      say(selected === COLOR_FILTER ? `Filter: ${["red", "green", "blue", "clear"][brushTurn]}` : `Brush direction: ${directions[brushTurn]}`)
      return true
    }
    case "n":
      state.clock[2] = state.clock[2]! ^ 1
      say(state.clock[2]! & 1 ? "Newtonian gravity on" : "Newtonian gravity off")
      return true
    case "g": {
      const previous = (state.clock[2]! & GRAVITY_MODE) >> 1
      const mode = previous >= 3 ? 0 : (previous + 1) % 3
      state.clock[2] = (state.clock[2]! & ~GRAVITY_MODE) | (mode << 1)
      say(`Base gravity: ${["down", "off", "center"][mode]}`)
      return true
    }
    case "G": {
      const directions = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"]
      const previous = (state.clock[2]! & GRAVITY_MODE) >> 1
      const direction = previous >= 3 ? (previous - 2) % directions.length : 0
      state.clock[2] = (state.clock[2]! & ~GRAVITY_MODE) | ((direction + 3) << 1)
      say(`Base gravity: ${directions[direction]}`)
      return true
    }
    case "r":
      replace = !replace
      say(replace ? "Brush paints over everything" : "Brush paints only into empty space")
      return true
    case "C":
      clearWorld()
      say("Cleared")
      return true
    case "s":
      save()
      return true
    case "l":
      load()
      return true
    case "?":
    case "h":
      showHelp = true
      helpScroll = 0
      return true
    case "j":
      moveSelection(1)
      return true
    case "k":
      moveSelection(-1)
      return true
  }
  if (key.name === "down") moveSelection(1)
  else if (key.name === "up") moveSelection(-1)
  else if (key.name === "tab") {
    const g = groupOf(selected)
    select(PALETTE[(g + (key.shift ? PALETTE.length - 1 : 1)) % PALETTE.length]![1][0]!)
  } else if (key.name === "escape") paused = false
  else return false
  return true
}


const UI_BG = "#12141a"
const UI_FG = "#c9ccd6"
const UI_MUTED = "#6b7080"
const UI_ACCENT = "#ffb347"

function wrap(s: string, width: number) {
  const lines: string[] = []
  let line = ""
  for (const word of s.split(" ")) {
    if (line && line.length + 1 + word.length > width) {
      lines.push(line)
      line = word
    } else line = line ? line + " " + word : word
  }
  if (line) lines.push(line)
  return lines
}

type ListLine = { kind: "group"; group: number } | { kind: "item"; id: number } | { kind: "label"; text: string } | null

function drawPanel(frame: Frame) {
  fill(frame.cells, panel, frame.styles.style({ bg: UI_BG }))
  const x = panel.x + 1
  const inner = panel.columns - 2
  const desc = wrap(DEFS[selected]!.desc, inner)

  panelRows = [{ kind: "search" }]
  if (searching) {
    const shown = query.length > inner - 3 ? "…" + query.slice(-(inner - 4)) : query
    text(frame, x, panel.y, `/ ${shown}▏`, { fg: UI_ACCENT, bg: "#1b1e27", bold: true }, panel)
  } else text(frame, x, panel.y, "/ search", { fg: UI_MUTED, bg: UI_BG }, panel)

  const lines: ListLine[] = []
  if (searching) {
    const matches = searchMatches()
    const n = matches.length
    lines.push({ kind: "label", text: n ? `${n} MATCH${n === 1 ? "" : "ES"}  ⏎ pick` : "NO MATCHES" })
    for (const id of matches) lines.push({ kind: "item", id })
  } else {
    PALETTE.forEach(([, ids], g) => {
      const open = openGroups.has(g)
      lines.push({ kind: "group", group: g })
      if (!open) return
      for (const id of ids) lines.push({ kind: "item", id })
      if (g < PALETTE.length - 1) lines.push(null)
    })
  }

  const listTop = panel.y + 1
  const listRows = Math.max(1, panel.rows - desc.length - 2)
  // keep clicked headers under the mouse
  const at = lines.findIndex((line) => line?.kind === "item" && line.id === selected)
  if (at >= 0 && (selected !== scrolledTo || searching)) {
    scrolledTo = selected
    if (at < panelScroll) panelScroll = Math.max(0, at - 1)
    if (at >= panelScroll + listRows) panelScroll = at - listRows + 1
  }
  panelScroll = Math.max(0, Math.min(panelScroll, Math.max(0, lines.length - listRows)))

  for (let r = 0; r < listRows; r++) {
    const n = panelScroll + r
    if (n >= lines.length) break
    const line = lines[n]
    const y = listTop + r
    if (!line) {
      panelRows[y - panel.y] = null
      continue
    }
    if (line.kind === "label") {
      panelRows[y - panel.y] = null
      text(frame, x, y, line.text, { fg: UI_MUTED, bg: UI_BG, bold: true }, panel)
      continue
    }
    if (line.kind === "group") {
      panelRows[y - panel.y] = line
      const [name, ids] = PALETTE[line.group]!
      const holds = ids.includes(selected)
      const open = openGroups.has(line.group)
      text(frame, x, y, `${open ? "▾" : "▸"} ${name.toUpperCase()}`, { fg: holds ? UI_ACCENT : UI_MUTED, bg: UI_BG, bold: true }, panel)
      const count = String(ids.length)
      text(frame, panel.x + panel.columns - 1 - count.length, y, count, { fg: "#3d4250", bg: UI_BG }, panel)
      continue
    }
    panelRows[y - panel.y] = line
    const on = line.id === selected
    const bg = on ? "#2a2f3d" : UI_BG
    if (on) fill(frame.cells, { x: panel.x, y, columns: panel.columns, rows: 1 }, frame.styles.style({ bg }))
    text(frame, x, y, on ? "▸" : " ", { fg: UI_ACCENT, bg }, panel)
    text(frame, x + 2, y, "██", { fg: HEX[line.id]!, bg }, panel)
    text(frame, x + 5, y, DEFS[line.id]!.name, { fg: on ? "#ffffff" : UI_FG, bg, bold: on }, panel)
  }

  const descTop = panel.y + panel.rows - desc.length
  text(frame, x, descTop - 1, "─".repeat(inner), { fg: "#2a2f3d", bg: UI_BG }, panel)
  desc.forEach((line, n) => text(frame, x, descTop + n, line, { fg: UI_MUTED, bg: UI_BG }, panel))
}

function drawShapePreview(frame: Frame) {
  if (pointer.down === "none" || !isShapeTool()) return
  const color = pointer.down === "right" ? 0xff6b6b : DEFS[selected]!.color
  const style = frame.styles.rgb(mix(color, 0xffffff, 0.25), 0x1b1e27)
  for (const i of shapePoints(true)) {
    const gx = (i % W) - viewX
    const gy = ((i / W) | 0) - viewY
    const c0 = Math.floor((gx * zoom) / 2)
    const c1 = Math.floor(((gx + 1) * zoom - 1) / 2)
    const r0 = Math.floor((gy * zoom) / 4)
    const r1 = Math.floor(((gy + 1) * zoom - 1) / 4)
    for (let r = Math.max(0, r0); r <= r1 && r < stage.rows; r++) {
      for (let c = Math.max(0, c0); c <= c1 && c < stage.columns; c++) {
        setCell(frame.cells, stage.x + c, stage.y + r, SMALL_SQUARE, style)
      }
    }
  }
}
const SMALL_SQUARE = 0x25aa

const HELP: string[] = [
  "PAINTING",
  "left drag      paint with the selected material or tool",
  "right drag     erase (with any tool)",
  "middle click   pick the material under the mouse",
  "wheel  [ ]     brush size; 0 paints single grains",
  "r              paint over things, or only into air",
  "",
  "TOOLS",
  "1  brush       paint freehand",
  "2  line        drag from one end to the other",
  "3  rectangle   drag corner to corner, an outline",
  "4  filled      drag corner to corner, solid",
  "5  fill        flood a connected region",
  "t              next tool",
  "",
  "MATERIALS",
  "↑ ↓  j k       choose a material",
  "tab  ⇧tab      next or previous group",
  "click a group  open or close it",
  "/              search: type, ↑ ↓, enter picks, esc",
  "",
  "SIMULATION",
  "space          pause or run",
  ".              one step",
  "< >            slower or faster (¼× to 4×)",
  "a              air heat on or off",
  "o              rotate devices or cycle filter color",
  "o  O           aim light pulses in 15° or 1° steps",
  "n              Newtonian gravity on or off",
  "g              base gravity: down, off, center",
  "G              rotate a custom gravity direction",
  "C              clear everything",
  "",
  "VIEW",
  "z  Z           zoom in or out at the mouse",
  "⇧ arrows       pan while zoomed",
  "v              normal, heat or pressure view",
  "b              half blocks, braille dots or pixels",
  "",
  "FILES",
  "s  l           save or load terminal-sand.sav",
  "q              quit",
  "",
  "Try: wood on a heater, salt on ice, magma into water,",
  "or a battery wired to a lamp with a line of copper.",
]
const HELP_SECTIONS = new Set(["PAINTING", "TOOLS", "MATERIALS", "SIMULATION", "VIEW", "FILES"])

function drawHelp(frame: Frame) {
  const BG = "#1b1e27"
  const middle = HELP.indexOf("SIMULATION")
  const twoColumns = frame.rect.columns >= 118
  const left = twoColumns ? HELP.slice(0, middle - 1) : HELP
  const right = twoColumns ? HELP.slice(middle) : []
  const columnWidth = 56
  const w = Math.min(frame.rect.columns - 2, twoColumns ? columnWidth * 2 + 6 : columnWidth + 4)
  const bodyRows = Math.max(left.length, right.length)
  const h = Math.min(frame.rect.rows - 2, bodyRows + 4)
  const visible = Math.max(1, h - 4)
  helpScroll = Math.max(0, Math.min(helpScroll, bodyRows - visible))
  const box = {
    x: Math.max(0, ((frame.rect.columns - w) / 2) | 0),
    y: Math.max(0, ((frame.rect.rows - h) / 2) | 0),
    columns: w,
    rows: h,
  }
  fill(frame.cells, box, frame.styles.style({ bg: BG }))
  text(frame, box.x + 3, box.y + 1, "terminal-sand", { fg: UI_ACCENT, bg: BG, bold: true }, box)
  const column = (lines: string[], cx: number) => {
    for (let n = 0; n < visible; n++) {
      const line = lines[helpScroll + n]
      if (line === undefined) break
      const heading = HELP_SECTIONS.has(line)
      text(frame, cx, box.y + 2 + n, line, heading ? { fg: UI_MUTED, bg: BG, bold: true } : { fg: UI_FG, bg: BG }, box)
    }
  }
  column(left, box.x + 3)
  if (twoColumns) column(right, box.x + 3 + columnWidth + 2)
  const more = bodyRows > visible ? "↑ ↓ scroll · " : ""
  text(frame, box.x + 3, box.y + h - 1, `${more}press ? or esc to close`, { fg: UI_MUTED, bg: BG }, box)
}

function hoverInfo() {
  if (pointer.down !== "none" && isShapeTool()) return shapeInfo()
  if (pointer.x < 0 || pointer.y < 0) return ""
  const x = Math.floor(pointer.x)
  const y = Math.floor(pointer.y)
  if (x >= W || y >= H) return ""
  const i = x + y * W
  const e = visibleMaterial(i)
  const name = e === ERASE ? "Air" : DEFS[e]!.name
  const extra = e === PORTAL_IN || e === PORTAL_OUT ? ` ch ${portalChannel(i)}`
    : e === CAPACITOR ? ` ${delaySteps(i)} steps`
    : rotates(e) && e !== BEAM && e !== COLOR_FILTER ? ` ${["→", "↓", "←", "↑"][(state.orientation[i]! + (e === ONE_SHOT ? 3 : 0)) % 4]}`
    : e === MAGMA ? ` → ${DEFS[meta[i] || STONE]!.name}` : e === FOUNT && meta[i] ? ` of ${DEFS[meta[i]!]!.name}` : ""
  const p = pres[(x >> 2) + (y >> 2) * BW]!
  return `${name}${extra}  ${Math.round(temp[i]!)}°C  ${p >= 0 ? "+" : ""}${p.toFixed(0)} pres`
}

function viewFrame(frame: Frame) {
  now = frame.time
  const [header, body, footer] = split(frame.rect, "rows", [1, -1, 1])
  const [world, side] = split(body!, "columns", [-1, 24])
  stage = DEMO ? body! : world!
  panel = side!
  resize(stage.columns * 2, stage.rows * 4)
  clampView()

  if (DEMO) {
    // catch up when draws run slow
    demoStart ??= frame.time
    const due = Math.min(demoDone + 4, Math.floor(((frame.time - demoStart) * 60) / 1000) + 1)
    while (demoDone < due) {
      const steps = demoTick()
      if (steps < 0) {
        releaseImages()
        process.exit(0)
      }
      for (let n = 0; n < steps; n++) step()
    }
    canDrawPixels = frame.graphics
    render = canDrawPixels && !renderChosen ? PIXELS_RENDER : render
    if (render === PIXELS_RENDER && !canDrawPixels) render = BLOCKS_RENDER
    if (render !== PIXELS_RENDER) dropImage(frame)
    if (render === PIXELS_RENDER) drawPixels(frame)
    else if (render === BLOCKS_RENDER) drawBlocks(frame)
    else drawWorld(frame)
    drawDemoChrome(frame, header!, footer!)
    return
  }

  if (pointer.down !== "none" && pointer.x >= 0 && tool === BRUSH_TOOL) {
    const e = pointer.down === "right" ? ERASE : selected
    const loose = KIND[e] === K_POWDER || KIND[e] === K_LIQUID || KIND[e] === K_GAS
    paintAt(pointer.x, pointer.y, e, loose ? 0.35 : 1)
  }
  if (stepOnce) {
    step()
    stepOnce = false
    stepDebt = 0
  } else if (!paused) {
    stepDebt += SPEEDS[speed]!
    for (; stepDebt >= 1; stepDebt--) step()
  }

  canDrawPixels = frame.graphics
  if (!renderChosen) {
    if (canDrawPixels) render = PIXELS_RENDER
    renderChosen = true
  }
  if (render === PIXELS_RENDER && !canDrawPixels) render = BLOCKS_RENDER
  if (render !== PIXELS_RENDER) dropImage(frame)
  if (render === PIXELS_RENDER) drawPixels(frame)
  else if (render === BLOCKS_RENDER) drawBlocks(frame)
  else drawWorld(frame)
  drawShapePreview(frame)
  drawPanel(frame)

  fill(frame.cells, header!, frame.styles.style({ bg: UI_BG }))
  text(frame, 1, header!.y, "▚ terminal-sand", { fg: UI_ACCENT, bg: UI_BG, bold: true })
  const zoomed = zoom > 1 ? `  zoom ${zoom}×` : ""
  const info = `${W}×${H}  ${RENDERS[render]}  ${VIEWS[view]} view${zoomed}  ${frame.fps} fps`
  text(frame, header!.columns - info.length - 1, header!.y, info, { fg: UI_MUTED, bg: UI_BG })

  fill(frame.cells, footer!, frame.styles.style({ bg: UI_BG }))
  const status = paused ? "❚❚ paused" : `▶ ${SPEED_LABELS[speed]}`
  let fx = text(frame, 1, footer!.y, status, { fg: paused ? "#ff6b6b" : "#7bd88f", bg: UI_BG, bold: true })
  if (tool !== BRUSH_TOOL) fx = text(frame, fx + 2, footer!.y, TOOLS[tool], { fg: UI_ACCENT, bg: UI_BG })
  fx = text(frame, fx + 2, footer!.y, `brush ${brush}${replace ? " (over)" : ""}`, { fg: UI_FG, bg: UI_BG })
  fx = text(frame, fx + 2, footer!.y, "██", { fg: HEX[selected]!, bg: UI_BG })
  fx = text(frame, fx + 1, footer!.y, DEFS[selected]!.name, { fg: "#ffffff", bg: UI_BG })
  const right = now < messageUntil ? message : hoverInfo()
  fx = text(frame, fx + 3, footer!.y, right, { fg: now < messageUntil ? UI_ACCENT : UI_MUTED, bg: UI_BG })
  const hint = "? help"
  if (fx + 2 < footer!.columns - hint.length) {
    text(frame, footer!.columns - hint.length - 1, footer!.y, hint, { fg: UI_MUTED, bg: UI_BG })
  }

  if (showHelp) drawHelp(frame)
}


const DEMO = process.argv.includes("--demo")

interface Scene {
  caption: string
  frames: number
  steps?: number
  setup(): void
  tick?(f: number): void
}

const fx = (f: number) => Math.round(f * (W - 1))
const fy = (f: number) => Math.round(f * (H - 1))

function put(x: number, y: number, e: number) {
  x = Math.round(x)
  y = Math.round(y)
  if (x < 0 || y < 0 || x >= W || y >= H) return
  place(x + y * W, e)
}

function box(x0: number, y0: number, x1: number, y1: number, e: number) {
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) put(x, y, e)
}

function segment(x0: number, y0: number, x1: number, y1: number, e: number, width = 0) {
  for (const i of linePoints(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1))) {
    const x = i % W
    const y = (i / W) | 0
    if (width) box(x - width, y - width, x + width, y + width, e)
    else put(x, y, e)
  }
}

function spray(cx: number, cy: number, r: number, e: number, density = 1) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) {
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r || el[x + y * W] !== ERASE || rnd() > density) continue
      place(x + y * W, e)
    }
  }
}

// The title the demo spells out in grains.
const TITLE = "TERMINAL SAND"

const FONT: Record<string, string> = {
  G: ".###.#...##....#.####...##...#.###.",
  R: "####.#...##...#####.#.#..#..#.#...#",
  A: ".###.#...##...#######...##...##...#",
  I: "#####..#....#....#....#....#..#####",
  N: "#...###..##.#.##..###...##...##...#",
  W: "#...##...##...##.#.##.#.###.###...#",
  O: ".###.#...##...##...##...##...#.###.",
  K: "#...##..#.#.#..##...#.#..#..#.#...#",
  S: ".#####....#.....###.....#....#####.",
  T: "#####..#....#....#....#....#....#..",
  E: "######....#....####.#....#....#####",
  M: "#...###.###.#.##.#.##...##...##...#",
  L: "#....#....#....#....#....#....#####",
  D: "####.#...##...##...##...##...#####.",
  " ": "...................................",
}

function word(text: string, cx: number, cy: number, s: number, mats: number[]) {
  const left = cx - (text.length * 6 - 1) * s / 2
  const top = cy - 3.5 * s
  ;[...text].forEach((ch, n) => {
    const glyph = FONT[ch]!
    for (let d = 0; d < 35; d++) {
      if (glyph[d] !== "#") continue
      const x = left + (n * 6 + (d % 5)) * s
      const y = top + Math.floor(d / 5) * s
      box(x, y, x + s - 1, y + s - 1, mats[n % mats.length]!)
    }
  })
}

const setGravity = (mode: number, newtonian: boolean) => (state.clock[2] = (mode << 1) | (newtonian ? 1 : 0))

const SCENES: Scene[] = [
  {
    caption: "Gravity vortex",
    frames: 230,
    setup() {
      setGravity(2, true)
      const cx = (W - 1) / 2, cy = (H - 1) / 2
      const mats = [AMBER_DUST, SAND, SALT, SHARDS, PIGMENT, SALT]
      const rMax = Math.min(W, H) * 0.47
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const dx = x - cx, dy = y - cy
          const r = Math.hypot(dx, dy)
          if (r < rMax * 0.24 || r > rMax) continue
          const angle = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)
          const band = 3 * angle + (r / rMax) * 1.4
          const offset = band % 1
          const edge = Math.min(1, (1 - r / rMax) * 5)
          if (rnd() > (offset < 0.38 ? 0.43 : 0.025) * edge) continue
          const i = x + y * W
          const arm = Math.floor(band) % 3
          place(i, mats[arm * 2 + Number(rnd() < 0.28)]!)
          const v = Math.sqrt(0.3 * r) * 1.18
          state.momentumX[i] = (-dy / r) * v
          state.momentumY[i] = (dx / r) * v
        }
      }
    },
    tick(f) {
      // custom gravity starts right and turns clockwise
      if (f === 95) setGravity(3, true)
      if (f === 127) setGravity(9, true)
      if (f === 158) setGravity(7, true)
      if (f === 190) setGravity(0, true)
    },
  },
  {
    caption: "Falling sand",
    frames: 150,
    setup() {
      setGravity(1, false)
      const s = Math.max(1, Math.floor((W * 0.86) / (TITLE.length * 6 - 1)))
      word(TITLE, W / 2, H * 0.42, s, [SAND, PIGMENT, SALT, AMBER_DUST, IRON_FILINGS, SUGAR, GRAVEL, CLAY, SHARDS, SAWDUST])
      box(0, H - 2, W - 1, H - 1, WALL)
    },
    tick(f) {
      if (f === 45) setGravity(0, false)
      if (f === 100) for (let n = 0; n < 4; n++) explode(fx(0.12 + n * 0.25), H - 6, 16)
    },
  },
  {
    caption: "Magma, oil, and water",
    frames: 200,
    steps: 2,
    setup() {
      setGravity(0, false)
      const l = fx(0.08), r = fx(0.92), floor = fy(0.96)
      box(l - 2, fy(0.45), l, floor, WALL)
      box(r, fy(0.45), r + 2, floor, WALL)
      box(l - 2, floor, r + 2, H - 1, WALL)
      box(l + 1, fy(0.66), r - 1, floor - 1, WATER)
      box(l + 1, fy(0.58), r - 1, fy(0.66) - 1, OIL)
      box(fx(0.55), fy(0.5), fx(0.62), fy(0.57), ICE)
    },
    tick(f) {
      if (f < 150) {
        spray(fx(0.3), fy(0.1), 4, MAGMA)
        spray(fx(0.72), fy(0.1), 3, MAGMA)
      }
      if (f < 150) for (let i = 0; i < fy(0.56) * W; i++) if (el[i] === MAGMA) temp[i] = 1500
    },
  },
  {
    caption: "Pulse circuits",
    frames: 180,
    steps: 3,
    setup() {
      setGravity(0, false)
      const by = fy(0.9)
      const x0 = fx(0.05)
      const n = 12
      const w = Math.floor((fx(0.95) - x0) / n)
      box(0, by + 1, W - 1, H - 1, WALL)
      put(x0, by, OSCILLATOR)
      for (let k = 0; k < n; k++) {
        const sx = x0 + 1 + k * w
        box(sx, by, sx + w - 3, by, COPPER)
        put(sx + w - 2, by, DIODE)
        put(sx + w - 1, by, CAPACITOR)
        const h = Math.round(H * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(k * 0.75))))
        box(sx + 1, by - h, sx + w - 4, by - 1, LAMP)
      }
    },
  },
  {
    caption: "Mirrors and prisms",
    frames: 160,
    setup() {
      setGravity(0, false)
      setZoom(2, 0, 0)
      const fx = (f: number) => Math.round(f * (W / 2 - 1))
      const fy = (f: number) => Math.round(f * (H / 2 - 1))
      const n = Math.round(H * 0.11)
      const y0 = fy(0.08)
      const sx = fx(0.04)
      box(sx - 1, y0, sx - 1, y0 + n - 1, BATTERY)
      box(sx, y0, sx, y0 + n - 1, LIGHT_SOURCE)
      const mx = fx(0.18)
      for (let k = -2; k < n + 3; k++) put(mx + k, y0 + k, MIRROR)
      const top = fy(0.5)
      for (let k = -2; k < n + 4; k++) put(mx + k, top + k, MIRROR)
      box(mx + 2, fy(0.36), mx + n, fy(0.42), LENS)
      const px = fx(0.55)
      for (let k = -2; k < n + 4; k++) put(px + k, top + n + 2 - k, PRISM)
      const lx = fx(0.9)
      box(lx, top - 2, lx, top + n + 3, LIGHT_SENSOR)
      box(lx + 1, top - 2, lx + 8, top + n + 3, LAMP)
    },
  },
  {
    caption: "Sand triggers a laser",
    frames: 230,
    setup() {
      setGravity(0, false)
      box(0, H - 2, W - 1, H - 1, WALL)
      const ht = fy(0.03), hb = fy(0.2)
      const gl = fx(0.08), gr = fx(0.12)
      segment(fx(0.01), ht, gl - 1, hb, WALL, 1)
      segment(fx(0.19), ht, gr + 1, hb, WALL, 1)
      box(gl, hb, gr, hb, PIPE_IN)
      const outX = fx(0.3)
      box(gl - 1, hb + 1, outX, hb + 1, PIPE)
      box(outX - 3, hb + 2, outX, hb + 2, PIPE_OUT)
      const cy = fy(0.42), cl = outX - 9, cr = outX + 7
      box(cl, cy, cr, cy, PROXIMITY_SENSOR)
      box(cl - 1, cy - 12, cl - 1, cy + 1, GLASS)
      box(cr + 1, cy - 12, cr + 1, cy + 1, GLASS)
      box(cl, cy + 1, cr, cy + 1, COPPER)
      const lsx = cr + 2, ly0 = cy + 3, ly1 = fy(0.66)
      box(cr, cy + 1, cr, ly1, COPPER)
      box(cr + 1, ly0, cr + 1, ly1, COPPER)
      box(lsx, ly0, lsx, ly1, LIGHT_SOURCE)
      const n = ly1 - ly0 + 1
      const m1 = fx(0.5)
      for (let k = -2; k < n + 3; k++) put(m1 + k, ly0 + k, MIRROR)
      const m2y = fy(0.72)
      for (let k = -2; k < n + 4; k++) put(m1 + k, m2y + k, MIRROR)
      box(m1 + n + 6, m2y - 2, m1 + n + 9, m2y + n + 3, LENS)
      const sx = fx(0.82)
      box(sx, m2y - 2, sx, m2y + n + 3, LIGHT_SENSOR)
      box(sx + 1, fy(0.55), sx + 1, H - 3, COPPER)
      box(sx + 2, fy(0.55), fx(0.97), fy(0.55), GLASS)
      box(fx(0.97), fy(0.55), fx(0.97), H - 3, GLASS)
      box(sx + 2, fy(0.6), fx(0.97) - 1, H - 3, VOLATILE)
      for (let x = sx + 2; x < fx(0.97) - 1; x += 5) box(x, fy(0.15), x + 1, fy(0.55) - 1, WOOD)
      box(sx + 1, fy(0.15), fx(0.97), fy(0.15) + 1, WOOD)
    },
    tick(f) {
      if (f < 110) spray(fx(0.1), fy(0.03) + 3, 5, SAND, 0.7)
    },
  },
  {
    caption: "Demolition and heat",
    frames: 200,
    setup() {
      setGravity(0, false)
      const ground = fy(0.9)
      box(0, ground, W - 1, H - 1, STONE)
      box(0, ground - 3, W - 1, ground - 1, OIL)
      const mats = [WOOD, BRICK, GLASS, CONCRETE, WOOD, COAL]
      towers = []
      let x = fx(0.05)
      for (let n = 0; x < fx(0.95); n++) {
        const w = 8 + Math.floor(rnd() * 12)
        const h = Math.round(H * (0.25 + rnd() * 0.45))
        box(x, ground - h, x + w, ground - 1, mats[n % mats.length] === COAL ? WOOD : mats[n % mats.length]!)
        box(x + 2, ground - h + 2, x + w - 2, ground - h + 5, BLAST)
        towers.push([x + w / 2, ground - h * 0.3], [x + w / 2, ground - h * 0.8])
        x += w + 5 + Math.floor(rnd() * 8)
      }
    },
    tick(f) {
      const n = Math.floor((f - 10) / 4)
      if (f >= 10 && (f - 10) % 4 === 0 && n < towers.length) explode(Math.round(towers[n]![0]), Math.round(towers[n]![1]), 20)
      if (f === 115) view = 1
      if (f === 170) view = 0
    },
  },
  {
    caption: "148 materials",
    frames: 100,
    steps: 2,
    setup() {
      setGravity(1, false)
      const s = Math.max(1, Math.floor((W * 0.86) / (TITLE.length * 6 - 1)))
      word(TITLE, W / 2, H * 0.45, s, [LAMP])
      const left = W / 2 - ((TITLE.length * 6 - 1) * s) / 2
      ;[...TITLE].forEach((ch, n) => {
        const d = FONT[ch]!.indexOf("#")
        if (d < 0) return
        put(left + (n * 6 + (d % 5)) * s, H * 0.45 - 3.5 * s + Math.floor(d / 5) * s, OSCILLATOR)
      })
    },
  },
]

let towers: [number, number][] = []
let demoScene = -1
let demoFrame = 0
const DEMO_FRAMES = SCENES.reduce((n, s) => n + s.frames, 0)
let demoDone = 0
let demoStart: number | undefined

function demoTick() {
  if (demoScene < 0 || demoFrame >= SCENES[demoScene]!.frames) {
    demoScene++
    demoFrame = 0
    if (demoScene >= SCENES.length) return -1
    clearWorld()
    zoom = 1
    clampView()
    state.gravityX.fill(0)
    state.gravityY.fill(0)
    view = 0
    SCENES[demoScene]!.setup()
  }
  const scene = SCENES[demoScene]!
  scene.tick?.(demoFrame)
  demoFrame++
  demoDone++
  return scene.steps ?? 1
}

function drawDemoChrome(frame: Frame, header: Rect, footer: Rect) {
  const scene = SCENES[Math.min(demoScene, SCENES.length - 1)]!
  fill(frame.cells, header, frame.styles.style({ bg: UI_BG }))
  let x = text(frame, 1, header.y, "▚ terminal-sand", { fg: UI_ACCENT, bg: UI_BG, bold: true })
  text(frame, x + 3, header.y, scene.caption, { fg: "#ffffff", bg: UI_BG, bold: true })
  const info = `${W}×${H} grains  ${RENDERS[render]}  ${frame.fps} fps`
  text(frame, header.columns - info.length - 1, header.y, info, { fg: UI_MUTED, bg: UI_BG })
  fill(frame.cells, footer, frame.styles.style({ bg: UI_BG }))
  const done = Math.round((demoDone / DEMO_FRAMES) * footer.columns)
  text(frame, 0, footer.y, "━".repeat(done), { fg: UI_ACCENT, bg: UI_BG })
  text(frame, done, footer.y, "━".repeat(Math.max(0, footer.columns - done)), { fg: "#2a2f3d", bg: UI_BG })
}

say("Press ? for help")
const appOptions = { fps: 60, mouse: true, view: viewFrame, keys: onKey }
if (!process.env.GRAINWORKS_TEST) runApp(appOptions)

export const testing = {
  appOptions, DEFS, resize, step, place, explode, clearWorld, applyCell, save, load,
  get state() { return state },
  get W() { return W }, get H() { return H },
  get el() { return el }, get temp() { return temp }, get meta() { return meta }, get spark() { return spark },
  get pressure() { return pres },
  get gravityX() { return state.gravityX }, get gravityY() { return state.gravityY },
  get zoom() { return zoom }, get view() { return { x: viewX, y: viewY } },
  demoTick, grainColor, SCENES, get demoScene() { return demoScene },
}
