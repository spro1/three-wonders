# Contributing to Three Wonders

Thanks for wanting to add something wonderful. The gallery collects real-time web graphics of any kind: Three.js, WebGPU, raw WebGL2, Babylon.js, PlayCanvas, OGL, p5.js, Canvas 2D, CSS or SVG. Every demo is one folder holding a single self-contained HTML file and its thumbnail, and anyone can add one with a pull request. You never edit a shared file: the gallery card and its row in [DEMOS.md](DEMOS.md) are generated from your demo after it is merged.

## What makes a good demo

- It makes people stop scrolling in the first second, and rewards a minute of play.
- It reacts to the pointer or touch: drag, click, hover, something.
- It shows off one technique well (a shader, a simulation, a clever use of instancing) instead of many half-done ones.
- Everything is made in code: no textures, models or fonts are downloaded.

## Quick start

1. Fork the repository and clone your fork.
2. Copy the folder `demos/_template/` to `demos/<your-slug>/`. The slug is lowercase words joined by hyphens, like `glass-garden`. The template is a Three.js starter; for another engine keep its metadata and `← Gallery` overlay and replace the scene (see [Engines](#engines)).
3. Run `python3 -m http.server` in the repository root and open http://localhost:8000/demos/your-slug/.
4. Make something wonderful in `demos/<your-slug>/index.html`.
5. Capture a 960x540 JPEG screenshot (400 KB or less) and save it as `demos/<your-slug>/thumb.jpg`.
6. Run `node scripts/build.mjs --only-validate` (Node 20 or newer) and fix anything it reports.
7. Open a pull request that adds just that folder, and say in the description how it was made (see below).

## Engines

Each demo uses exactly one engine and declares it with `<meta name="demo:engine" content="KEY">`. Load it with exactly this line, pinned to this version:

| Key | Engine | How to load it |
|---|---|---|
| `three` | Three.js | the import map from `demos/_template/`, unchanged: `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>` |
| `babylon` | Babylon.js | `<script src="https://cdn.jsdelivr.net/npm/babylonjs@9.39.0/babylon.js"></script>` |
| `playcanvas` | PlayCanvas | `<script type="importmap">{"imports":{"playcanvas":"https://cdn.jsdelivr.net/npm/playcanvas@2.24.4/build/playcanvas.mjs"}}</script>` |
| `ogl` | OGL | `<script type="importmap">{"imports":{"ogl":"https://cdn.jsdelivr.net/npm/ogl@1.0.11/src/index.js"}}</script>` |
| `p5` | p5.js | `<script src="https://cdn.jsdelivr.net/npm/p5@2.4.0/lib/p5.min.js"></script>` |
| `webgl2` | WebGL2 | no library |
| `webgpu` | WebGPU | no library |
| `canvas2d` | Canvas 2D | no library |
| `css` | CSS | no library |
| `svg` | SVG | no library |

One engine per demo, pinned version, nothing else from the network. Files under the engine's pinned path (for example Three.js addons or Babylon.js extensions) are allowed. Want another library or version? Open an issue first.

WebGPU demos must show a friendly message (not a blank page or console error) when `navigator.gpu` is unavailable.

## Rules

The validator checks most of these automatically; reviewers check the rest.

- [ ] One folder with exactly two files: a self-contained `index.html` (300 KB or less) and `thumb.jpg` (400 KB or less).
- [ ] Declares one engine from the [table](#engines) and loads only that engine's pinned version (Three.js demos keep the template's import map unchanged).
- [ ] Loads nothing else from the network: no other URLs, external assets or fonts. Put credits and links in your PR description, not in the file.
- [ ] No network, storage or code-eval APIs: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, cookies, `localStorage`, `sessionStorage`, `indexedDB`, `importScripts`, `eval`, `new Function`, dynamic `import()`.
- [ ] Keeps the standard overlay with the `← Gallery` link back to `../../`.
- [ ] Targets 60fps on a typical laptop and has a lighter path for small screens (fewer particles, lower pixel ratio).
- [ ] Works with touch as well as a mouse.
- [ ] No copyrighted or branded characters, logos or content.
- [ ] Nothing NSFW.

## AI-made demos are welcome

Hand-written, AI-assisted or fully AI-generated: all welcome, under the same rules as every other demo.

- You ran it yourself in a browser and it works as described.
- You read and reviewed the code: you are responsible for what it does, exactly as if you typed it.
- You name the tool in the PR description (for example "Made with Claude" or "hand-written, Cursor for the shader"). Adding it to `demo:tags` is optional.

## Metadata

Your demo describes itself in its `<head>`. Keep the exact format (name first, then content, double quotes):

```html
<meta name="demo:title" content="Glass Garden">
<meta name="demo:description" content="One sentence, 140 characters max.">
<meta name="demo:tags" content="Refraction, Instancing">
<meta name="demo:engine" content="three">
<meta name="demo:author" content="Your Name">
<meta name="demo:author-url" content="https://github.com/your-handle">
<meta name="demo:added" content="2026-12-13">
```

- `demo:tags`: 1-3 techniques, comma-separated.
- `demo:engine`: one key from the [engine table](#engines).
- `demo:author-url`: optional, must start with `https://`.
- `demo:added`: the date you submit, `YYYY-MM-DD`. The gallery is ordered by this date.

## Review and licensing

A maintainer reviews every demo before merging, because demos run on the gallery's own site. Small fixes may be requested; please keep each PR to one demo.

By opening a pull request you agree that your demo is released under the repository's [MIT licence](LICENSE). You keep the credit: your `demo:author` name (and link) is shown on the gallery card and in [DEMOS.md](DEMOS.md).

## Updating your demo

Send a new pull request that changes only files in your own `demos/<slug>/` folder. Keep the slug and `demo:added` date the same so your demo stays in place.
