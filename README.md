# SimulationEngine — Breathing State-Machine + Particle Physics

A small, renderer-agnostic engine that drives a "charge up, then burst" cycle
(`idle → pulling → exploding → idle`) plus the particle physics for the
resulting burst. Extracted and cleaned up from the minified core loop in
`Oroboro-Wildfire-3D-Spatial.html`.

## What it does

- Runs a three-state breathing cycle with fully configurable timing:
  - **idle** — gentle ambient pulsing (layered sine waves), until `maxIdleDuration` elapses
  - **pulling** — smoothly scales up over `pullingDuration` seconds, then triggers a burst
  - **exploding** — spikes, holds for `explodingDuration` seconds, then resets to idle
- On each burst, spawns a configurable number of particles (default 40),
  split into two types — `predator` (burns out ~2.5x faster) and `prey` —
  each with randomized angle, speed, and lifespan.
- Applies basic physics per particle every tick: air drag, gravity, and a
  ground-plane bounce with configurable retention.
- Knows nothing about Three.js, canvases, or DOM — it only tracks numbers.
  Any renderer can read `engine.coreScale` and `engine.particles` and draw
  them however it wants.

## Usage

```js
const engine = new SimulationEngine({
  maxIdleDuration: 60,
  pullingDuration: 5.0,
  explodingDuration: 1.5
});

function frame(deltaTime) {
  engine.tick(deltaTime);
  // engine.coreScale      -> drive a mesh's scale
  // engine.particles      -> array of {x,y,z,life,type,...} to render
  requestAnimationFrame(() => frame(getDelta()));
}
```

## Why it's separated out

The original version had this state machine and particle math tangled
directly into the Three.js render loop — mesh updates, shader uniforms, and
physics all mixed into one function. Pulling it apart means:

- The breathing cycle can be tested or tuned with zero rendering setup.
- The same engine could drive a completely different visual (a different
  particle look, a debug readout, a sound cue) without touching the physics.
- It's a plain, readable class instead of single-letter minified variables.

## Who this benefits

- **Anyone reusing the pattern elsewhere** — a config-driven "charge up and
  release" cycle with particle bursts is a generic enough building block to
  reuse in other scenes beyond fire (energy cores, portals, alerts, etc.).
- **Anyone maintaining or extending the wildfire visual** — the logic is now
  legible and independently testable instead of buried in a compiled bundle.
- **The wider Oroboro/OASIS project** — this idle/pulling/exploding cycle is
  structurally the same shape as `OroboroSalienceEngine`'s breathing
  threshold (`S(t+1) = 0.99·S + 0.01·mean + load`): a value that slowly
  builds, crosses a threshold, and releases. Having it as a clean,
  standalone class makes it easier to eventually wire the wildfire visual to
  the *actual* salience engine's state, rather than just mimicking its shape.



  ## Build Generative Art and Visualizers: Hook the particle arrays and the core scale data into Three.js, a Canvas 2D context, or a WebGL shader to create interactive browser art, ambient screensavers, or live music visualizers.
  ## Prototyping Game Mechanics: Use the state-driven lifecycle (idle --> pulling -->exploding) and physics engine (gravity, drag, ground bounce) as a base for custom particle effects, spell casting mechanics, or environmental triggers in lightweight browser games.
  ## Architectural Blueprint for State Machines: Study or adapt the class structure to understand how to cleanly decouple a time-based state machine from its rendering layer, keeping logic modular and fully configurable.
  ## Educational Exploration: Fork the repository to learn or teach how forces like air resistance, elasticity, and layered sine-wave math (Math.sin()) are combined to make procedural animations feel organic rather than rigid.

## GitHub Actions note

Both workflows in `.github/workflows/` are now **manual-only** (`workflow_dispatch`) so they stop failing automatically:

- `datadog-synthetics.yml` ran on every push/PR to `main` and all recorded runs failed (Aug 2026). It needs `DD_API_KEY` and `DD_APP_KEY` repository secrets and Datadog tests tagged `e2e-tests`; the run logs have expired, so the exact error could not be re-read.
- `npm-publish.yml` ran on release creation and failed; the repo has no `package.json`, so `npm ci`/`npm test` cannot run. Add one (plus an `npm_token` secret) before restoring the release trigger.

## Copyright / License
Copyright (c) 2026 Caitlyn Connor Randels. All rights reserved.

Viewing and interacting with the site at https://ccrandels.com/ is permitted. Copying, modifying, redistributing, or reusing the code, design, data, or concepts (including Oroboro, Orb logic, Unified System, and RMF) without written permission is prohibited.
