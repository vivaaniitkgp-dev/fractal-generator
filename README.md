# Fractal Explorer

An interactive, real-time fractal renderer for the browser, built with vanilla JavaScript and the HTML5 Canvas API. Explore the infinite self-similarity of the **Mandelbrot set** and its companion **Julia sets** through smooth, animated zooming, live panning, a navigable mini-map, and a small suite of color palettes — all rendered pixel-by-pixel on the CPU, with no external dependencies, frameworks, or build tooling required.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Getting Started](#getting-started)
- [Controls](#controls)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
  - [State Management](#state-management)
  - [Rendering Pipeline](#rendering-pipeline)
  - [The Animation Loop](#the-animation-loop)
  - [Coordinate Systems](#coordinate-systems)
- [The Mathematics](#the-mathematics)
- [Module Reference](#module-reference)
- [Known Limitations](#known-limitations)
- [Possible Extensions](#possible-extensions)
- [License](#license)

---

## Overview

The Mandelbrot set is one of the most celebrated objects in mathematics: a deceptively simple iterative formula, $z_{n+1} = z_n^2 + c$, that generates a boundary of infinite, self-repeating complexity when plotted across the complex plane. This project provides a fast, dependency-free way to explore that boundary directly in the browser.

Every pixel on screen corresponds to a point in the complex plane. For each point, the application iterates the formula above and asks a simple question: *does this point escape to infinity, or does it stay bounded forever?* Points that escape are colored according to **how quickly** they escaped; points that never escape (up to a chosen limit) are rendered as black, forming the dense, intricate silhouette of the set itself.

The renderer recomputes this calculation from scratch on every frame that requires it, directly manipulating the canvas's raw pixel buffer (`ImageData`) for performance, and uses an inertia-based animation loop so that zooming and panning feel fluid rather than instantaneous and jarring.

---

## Features

- **Smooth, inertial zooming** — scroll to zoom toward your cursor; the view eases toward its target rather than snapping, controlled by `state.js` and the animation loop in `render.js`.
- **Click-to-zoom and drag-to-pan** — a short click zooms in on that point; dragging pans the view in real time.
- **Julia set mode** — hold **J** to morph the Mandelbrot view into a live Julia set, parameterized by your current mouse position in the complex plane.
- **Four color palettes** — Rainbow, Fire, Ocean, and Grayscale, each driven by a shared HSL-to-RGB conversion routine.
- **Animated color cycling** — toggle a continuously shifting hue rotation for a psychedelic, ever-changing palette.
- **Live mini-map** — a static low-resolution overview of the full Mandelbrot set with a real-time viewport rectangle showing exactly where you are zoomed in.
- **Zoom history / Back button** — every wheel-zoom is pushed onto a history stack, letting you retrace your steps outward.
- **One-click screenshot export** — download the current view as a PNG, named with your current zoom level.
- **Render progress bar** — a subtle progress indicator that sweeps across the bottom of the canvas while a frame is computing.
- **Full keyboard shortcut support** — reset, zoom, palette-cycling, screenshots, and Julia mode are all reachable without touching the mouse.
- **Dynamic, palette-themed UI** — the control buttons' hover glow changes color to match whichever palette is currently active.

---

## Getting Started

This project has **zero dependencies** and requires **no build step, package manager, or bundler**. Because it uses native ES module imports (`<script type="module">`), it must be served over HTTP rather than opened directly as a `file://` URL — browsers block module imports under the `file://` protocol for security reasons.

### Quickest option — VS Code Live Server

1. Open the project folder in VS Code.
2. Install the **Live Server** extension if you don't already have it.
3. Right-click `fractal.html` and choose **"Open with Live Server."**

### Alternative — Python's built-in server

```bash
# From the project's root directory
python3 -m http.server 8000
```

Then visit `http://localhost:8000/fractal.html` in your browser.

### Alternative — Node's `http-server`

```bash
npx http-server .
```

Any static file server will work equally well — the only requirement is that the page be served via `http://` or `https://`, not opened as a local file.

---

## Controls

| Input | Action |
|---|---|
| **Scroll wheel** | Zoom in/out, centered on the cursor's position |
| **Click + drag** | Pan the view |
| **Short click** (no drag) | Zoom in, centered on the clicked point |
| **R** | Reset to the default full view |
| **+** | Zoom in (centered on current view) |
| **-** | Zoom out (centered on current view) |
| **P** | Cycle to the next color palette |
| **S** | Save a screenshot of the current view as a PNG |
| **J** *(hold)* | Switch to live Julia set mode while held |

The on-screen control panel (bottom-right of the canvas) mirrors several of these actions as clickable buttons — **Palette**, **Reset**, **Screenshot**, **Back**, and **Color Cycle** toggle — and a permanent shortcuts legend is displayed to the right of the canvas as a reference.

---

## Project Structure

```
.
├── fractal.html          # Entry point — page markup and canvas element
├── fractal.css           # All visual styling (layout, controls, panels, themes)
└── scripts/
    ├── main.js            # Application bootstrap — wires everything together
    ├── state.js           # Centralized, mutable application state
    ├── mandelbrot.js       # Core fractal math: Mandelbrot & Julia iteration
    ├── colorPalettes.js   # Iteration-count → RGB color mapping
    ├── render.js           # Canvas rendering loop and pixel buffer management
    ├── minimap.js          # Mini-map background generation and viewport overlay
    ├── mouseEvents.js     # Wheel, drag, and click-to-zoom interaction logic
    ├── keyboard.js         # Keyboard shortcut bindings
    ├── ui.js               # DOM construction for buttons, panels, and legends
    └── dom.js              # Shared, reusable DOM element factories
```

> **Note:** `fractal.html` loads its entry script from `scripts/main.js`. Ensure the JavaScript modules are placed inside a `scripts/` subdirectory relative to the HTML file, matching this structure, or update the `<script>` tag's `src` attribute accordingly.

---

## Architecture

The codebase follows a deliberately simple, functional module system — no classes, no framework, no virtual DOM. Each file has one clear responsibility, and modules communicate through explicit getter/setter functions rather than direct variable imports, which keeps mutable state contained and predictable.

### State Management

All shared application state — zoom level, pan offset, active palette, Julia mode, mouse position, animation targets, and so on — lives in a single module, `state.js`. Rather than exporting raw mutable bindings for consumption everywhere (which becomes difficult to reason about as a project grows), the module exposes paired `get*`/`set*` functions:

```js
export function getZoom(){ return zoom; }
export function setZoom(v){ zoom = v; }
```

This convention means any module that needs to *read* the current zoom level calls `getZoom()`, and any module that needs to *change* it calls `setZoom()` — there is exactly one source of truth, and every read is guaranteed to be live rather than a stale, captured copy of a primitive value.

Two parallel pairs of state are particularly important:

- **Current state** (`zoom`, `offsetX`, `offsetY`) — what is *actually* being rendered right now.
- **Target state** (`targetZoom`, `targetOffsetX`, `targetOffsetY`) — what the view is *animating toward*.

This separation is what makes zooming feel smooth rather than instant.

### Rendering Pipeline

`render.js` is the computational heart of the application. On every call to `render()`:

1. A **maximum iteration count** is computed dynamically as a function of the current zoom level (`100 * log(zoom + 1)`), so that deeper zooms automatically receive more iterations — and therefore sharper, more detailed boundaries — without the user needing to configure anything manually. Julia mode caps this at 50 iterations to preserve responsiveness during live mouse-driven recalculation.
2. For every one of the canvas's 800×600 pixels, the corresponding point in the complex plane is computed and fed into either `mandelbrot()` or `julia()` from `mandelbrot.js`.
3. The resulting iteration count is converted into an RGB color via `getColor()` in `colorPalettes.js`.
4. The color is written directly into a persistent `ImageData` buffer (`imgDta`), which is far faster than calling `fillRect()`480,000 times per frame.
5. Every 50 scanlines, the progress bar's width is updated, giving the user visual feedback during longer renders at deep zoom levels.
6. Once complete, the buffer is blitted onto the canvas in a single `putImageData()` call, the zoom/coordinate readouts and mini-map viewport box are refreshed, and a small white crosshair is drawn at dead-center to mark the precise focal point of the current view.

### The Animation Loop

`startAnimationLoop()` in `render.js` runs a `requestAnimationFrame` loop for the lifetime of the page. On each tick, it computes the distance between the *current* state and the *target* state and — if that distance is non-trivial — eases the current state 15% of the way toward the target:

```js
setZoom(getZoom() + dz * 0.15);
setOffset(getOffsetX() + dx * 0.15, getOffsetY() + dy * 0.15);
```

This is a simple exponential-decay interpolation (sometimes called "lerp damping"). Because it's evaluated every animation frame rather than over a fixed duration, the zoom naturally feels fast when far from its target and gentle as it settles in — producing the smooth glide associated with the zoom and pan interactions. The same loop also drives the optional hue-cycling effect when **Color Cycle** is enabled.

### Coordinate Systems

The application juggles two coordinate systems, and most of the interaction logic exists to translate cleanly between them:

- **Pixel space** — screen coordinates on the 800×600 canvas, where `(0,0)` is the top-left corner.
- **Fractal space** (the complex plane) — where the visible window spans a width of `4 / zoom` and a height of `3 / zoom`, anchored at `(offsetX, offsetY)` in the top-left.

The conversion, used identically in both `render.js` and `mouseEvents.js`, is:

```js
cx = offsetX + (pixelX / 800) * (4 / zoom);
cy = offsetY + (pixelY / 600) * (3 / zoom);
```

Keeping this formula consistent across modules is what allows a mouse click to reliably zoom in on the exact mathematical point the user clicked on.

---

## The Mathematics

### The Mandelbrot Set

For a complex number $c$, the Mandelbrot iteration is defined as:

$$z_0 = 0, \qquad z_{n+1} = z_n^2 + c$$

A point $c$ belongs to the Mandelbrot set if this sequence remains bounded (specifically, $|z_n| \leq 2$) for all $n$. In practice, the algorithm iterates until either the magnitude exceeds 2 (the point has "escaped") or a maximum iteration count is reached (the point is treated as a member of the set).

This implementation additionally applies a **smooth/continuous coloring** correction:

```js
return iter - Math.log(Math.log(zR*zR + zI*zI)) / Math.log(2);
```

Without this correction, coloring by raw integer iteration count produces visible, "banded" rings of solid color at the boundary. The logarithmic correction interpolates *between* integer iteration counts, producing the smooth, continuous color gradients characteristic of well-rendered Mandelbrot images.

### Julia Sets

Where the Mandelbrot set fixes the starting point at zero and varies $c$ across the plane, a Julia set does the reverse: $c$ is held **fixed**, and the starting point $z_0$ varies across the plane instead. In this project, holding **J** dynamically sets $c$ to whatever point in the complex plane your mouse currently occupies — meaning every mouse position generates an entirely distinct Julia set, turning the cursor into a live parameter explorer for an infinite family of fractals.

---

## Module Reference

| Module | Responsibility |
|---|---|
| **`state.js`** | Single source of truth for zoom, pan offset, palette, Julia mode, animation targets, mouse position, and zoom history. |
| **`mandelbrot.js`** | Pure mathematical functions: `mandelbrot()` and `julia()`, both with smooth iteration-count coloring. |
| **`colorPalettes.js`** | Maps a normalized iteration count to an RGB color according to the active palette, via a custom HSL→RGB converter. |
| **`render.js`** | Owns the canvas and its pixel buffer; computes and draws every frame; drives the `requestAnimationFrame` animation loop. |
| **`minimap.js`** | Pre-renders a static, low-resolution overview of the full set once at startup, then overlays a live viewport rectangle on every frame. |
| **`mouseEvents.js`** | Translates wheel, click, and drag gestures into pixel→fractal coordinate conversions and state updates. |
| **`keyboard.js`** | Binds keyboard shortcuts to the same underlying state-mutation functions used by the UI buttons. |
| **`ui.js`** | Programmatically builds all on-screen controls, panels, and the shortcuts legend, and applies the palette-reactive theme class. |
| **`dom.js`** | Factory functions for small, reusable DOM elements (zoom readout, coordinate readout, mini-map canvas, progress bar) shared across modules. |
| **`main.js`** | The application's single entry point — imports all interaction modules for their side effects and kicks off the first render. |

---

## Known Limitations

- **Double-precision floating point** ultimately limits zoom depth; at sufficiently extreme zoom levels (roughly $10^{14}$–$10^{15}$ and beyond), floating-point rounding error will visibly degrade detail. Arbitrary-precision arithmetic would be required to zoom indefinitely.
- **Single-threaded CPU rendering** means very deep zooms — which require proportionally higher iteration counts — can introduce a brief, visible delay between input and the completed frame; the progress bar exists specifically to communicate this.
- The renderer assumes a **fixed canvas size of 800×600**; resizing the window does not currently trigger a responsive re-layout or resolution change.

## Possible Extensions

This architecture lends itself naturally to several enhancements, should you wish to extend it:

- **Web Workers**, to move the per-pixel computation off the main thread and keep the UI responsive during heavy renders.
- **WebGL/GLSL shaders**, to perform the iteration calculation on the GPU for a substantial speed increase.
- **Arbitrary-precision arithmetic** (e.g., via a big-decimal library), to permit zooming far beyond the limits of native floating-point numbers.
- **URL-encoded view state**, allowing a specific zoom/offset/palette combination to be shared via a shareable link.
- **Additional escape-time fractals** (Burning Ship, Tricorn, Newton fractals), reusing the existing render pipeline and palette system with a different core iteration function.

---

## License

No license has been assigned to this project yet — all rights are reserved by default until a license is chosen. Do not reuse, copy, or distribute this code without permission.
