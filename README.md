# BioRide 3D — Global Biome Cycling Simulator

An immersive, real-time 3D cycling simulator built with **Three.js**, featuring procedural terrain generation, realistic cyclist physics, an interactive **Leaflet** world map and interactive biome globe with multiple global biomes (Amazon, Serengeti, Sundarbans, Congo Basin, Redwood Forest).

---

## Features

- **3D Cyclist & Terrain Simulation**: Smooth procedural winding paths over hills and valleys with dynamic lighting, shadows, and chase-cam follow mechanics.
- **Physics Engine**: Realistic acceleration, deceleration, gravitational slope resistance, steering responsiveness, and off-path edge clamping.
- **Global Biome Teleportation & Interactive Globe**: Press `G` or click the Globe HUD button to open the interactive map. Click on any biome pin or button (Amazon, Serengeti, Sundarbans, Congo Basin, Redwood Forest) to instantly teleport across the world with customized biome lighting, fog, and ground aesthetics.
- **HUD Telemetry**: Real-time speedometer (km/h), altimeter, gear indicator, heading, stamina meter, and current biome status.
- **Built-in Test Suite**: Robust unit tests covering terrain math, movement physics, and globe/biome coordinates using Node.js built-in test runner.

---

## Local Run Instructions

Because this project uses modern ES modules and fetches static assets, run it using a local static HTTP server.

### Option 1: Using `npx serve` (recommended)
```bash
npx serve .
```
Then open `http://localhost:3000` in your web browser.

### Option 2: Using Python (built-in)
```bash
# Python 3
python -m http.server 8000
```
Then open `http://localhost:8000` in your web browser.

---

## Controls

| Key | Action |
|-----|--------|
| **W** / **Up Arrow** | Accelerate / Pedal forward |
| **S** / **Down Arrow** | Brake / Reverse |
| **A** / **D** or **Left** / **Right** | Steer Left / Right |
| **Space** | Manual Handbrake / Stop |
| **G** | Toggle Interactive World Map & Biome Selector |

---

## Testing

Run the automated test suite using Node.js:
```bash
node --test tests/game.test.mjs
```
