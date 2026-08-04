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

- **Anyone maintaining or extending the wildfire visual** — the logic is now
  legible and independently testable instead of buried in a compiled bundle.
- **The wider Oroboro/OASIS project** — this idle/pulling/exploding cycle is
  structurally the same shape as `OroboroSalienceEngine`'s breathing
  threshold (`S(t+1) = 0.99·S + 0.01·mean + load`): a value that slowly
  builds, crosses a threshold, and releases. Having it as a clean,
  standalone class makes it easier to eventually wire the wildfire visual to
  the *actual* salience engine's state, rather than just mimicking its shape.
- **Anyone reusing the pattern elsewhere** — a config-driven "charge up and
  release" cycle with particle bursts is a generic enough building block to
  reuse in other scenes beyond fire (energy cores, portals, alerts, etc.).

## Known gaps

- `particleCount` (40) is still hardcoded inside `triggerExplosion()` rather
  than pulled from `this.config` — next candidate for making configurable.
- Not yet wired to the actual `OroboroSalienceEngine` — currently mirrors its
  shape, not its live values.
