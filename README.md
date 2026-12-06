# terminal-sand

A falling-sand sandbox for the terminal, inspired by [The Powder Toy](https://powdertoy.co.uk/).

![terminal-sand running in Ghostty: sand pours from a hopper into a cup that fires a laser through mirrors and sets a wooden cage alight](.github/screenshot.png)

Needs Node.js 24 or later.

```sh
npx terminal-sand
```

Or from a clone of this repository:

```sh
npm ci
npm start
```

Looks best in [Ghostty](https://ghostty.org/) or [kitty](https://sw.kovidgoyal.net/kitty/), which can draw every grain as a real pixel. Other terminals, like macOS Terminal, fall back to chunkier text blocks.

Run `npx terminal-sand --demo` (or `npm run demo` in a clone) for a 25-second tour of the engine.

Press `?` in game for help. More in [docs/guide.md](docs/guide.md).

Built with [tui](https://tui-sdk.dev). The simulation is Rust compiled to WebAssembly, and the build ships with the game. To rebuild it, install Rust with `rustup target add wasm32-unknown-unknown` and run `npm run build:wasm`.

Licensed under the [GPL-3.0](LICENSE).
