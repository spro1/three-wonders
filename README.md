# Three Wonders

An open gallery of real-time web graphics experiments, each one a single self-contained HTML file. Three.js, WebGPU, WebGL2, Babylon.js, PlayCanvas, OGL, p5.js, Canvas 2D, CSS and SVG are all welcome.

**[Live gallery](https://spro1.github.io/three-wonders/)**

![Three Wonders](demos/blackhole/thumb.jpg)

## Show off your graphics page

This is an open gallery, and your demo belongs in it. Whether you hand-wrote every shader or built the scene together with an AI assistant (Claude, ChatGPT, Gemini, Cursor or any other tool), whatever it is built with, if it runs in a single HTML file and makes people say "wow", send it in. Your name and link appear on the gallery card and in the demo list. Small and delightful is just as welcome as big and ambitious.

## Add your demo in 5 steps

1. Fork this repository and clone your fork.
2. Copy `demos/_template/` to `demos/<your-slug>/` (lowercase words joined by hyphens, like `glass-garden`).
3. Build your scene in `index.html` and fill in the `demo:*` meta tags in its `<head>`, including `demo:engine` (the template is Three.js; see the [engine table](CONTRIBUTING.md#engines) for the others).
4. Save a 960x540 JPEG screenshot as `thumb.jpg` in the same folder.
5. Run `node scripts/build.mjs --only-validate` (Node 20+) and open a pull request that adds only that folder.

### Rules in one glance

- One self-contained `index.html` (300 KB max) plus `thumb.jpg` (400 KB max), nothing else.
- One engine per demo, loaded at its pinned version from the [engine table](CONTRIBUTING.md#engines) (or no library at all); nothing else from the network. Want another library or version? Open an issue first.
- WebGPU demos show a friendly message when WebGPU is unavailable.
- Everything procedural: no external assets, no network, no storage.
- Keep the `← Gallery` link from the template.
- Aims for 60fps on a typical laptop and works on touch.
- No copyrighted characters, logos or brands.
- Released under the MIT licence.

### Made with AI?

AI-generated and AI-assisted demos are welcome. You must have run the demo yourself and reviewed the code, and you say which tool you used in the PR description (adding it to `demo:tags` is fine too). See [CONTRIBUTING.md](CONTRIBUTING.md) for the full details.

## What happens after you open a PR

1. A workflow validates your folder automatically and tells you what to fix.
2. A maintainer reviews it. Demos run on the gallery's own origin, so the code is read before anything is merged.
3. On merge, the catalogue and [DEMOS.md](DEMOS.md) regenerate and the site deploys automatically.

## Demos

Browse them all in the [live gallery](https://spro1.github.io/three-wonders/) or in [DEMOS.md](DEMOS.md). A few favourites:

<table>
  <tr>
    <td align="center"><a href="https://spro1.github.io/three-wonders/demos/blackhole/"><img src="demos/blackhole/thumb.jpg" width="260" alt="Event Horizon"></a><br>Event Horizon</td>
    <td align="center"><a href="https://spro1.github.io/three-wonders/demos/galaxy/"><img src="demos/galaxy/thumb.jpg" width="260" alt="Galaxy Forge"></a><br>Galaxy Forge</td>
    <td align="center"><a href="https://spro1.github.io/three-wonders/demos/boids/"><img src="demos/boids/thumb.jpg" width="260" alt="Murmuration"></a><br>Murmuration</td>
  </tr>
  <tr>
    <td align="center"><a href="https://spro1.github.io/three-wonders/demos/city/"><img src="demos/city/thumb.jpg" width="260" alt="Neon Rain"></a><br>Neon Rain</td>
    <td align="center"><a href="https://spro1.github.io/three-wonders/demos/terrain/"><img src="demos/terrain/thumb.jpg" width="260" alt="Infinite Peaks"></a><br>Infinite Peaks</td>
    <td align="center"><a href="https://spro1.github.io/three-wonders/demos/croissant/"><img src="demos/croissant/thumb.jpg" width="260" alt="Golden Croissant"></a><br>Golden Croissant</td>
  </tr>
</table>

## Run locally

```sh
python3 -m http.server
```

Then open http://localhost:8000. ES modules need http, not `file://`.

## Project structure

```
index.html              gallery page (renders the cards from demos.js)
demos.js                GENERATED catalogue, built from each demo's <meta name="demo:*"> tags
demos/<slug>/
  index.html            one self-contained demo
  thumb.jpg             its 960x540 JPEG thumbnail
demos/_template/        the starter to copy
DEMOS.md                GENERATED list of every demo
scripts/build.mjs       validates demos, regenerates demos.js and DEMOS.md
.github/                PR validation and GitHub Pages deploy workflows
```

## Browser support

Most demos need WebGL2; WebGPU demos need a browser with WebGPU. Best on a desktop GPU. Every demo responds to mouse and touch.

## License

MIT. Each demo is credited to its author on its card and in DEMOS.md.

## 한국어 안내

이 갤러리는 누구나 PR로 자신의 실시간 웹 그래픽 페이지를 올릴 수 있는 열린 갤러리입니다.
Three.js 외에 WebGPU·WebGL·Babylon.js·PlayCanvas·OGL·p5.js·Canvas·CSS·SVG 도 가능합니다. 데모 하나에 엔진 하나만 쓰고, `demo:engine` 메타로 밝히며, 정해진 버전 외에는 네트워크에서 아무것도 불러오지 않습니다. 다른 라이브러리나 버전이 필요하면 먼저 이슈를 열어 주세요.
AI로 만들었든 직접 손으로 만들었든 모두 환영합니다. 다만 직접 실행해 보고 코드를 검토한 뒤, 사용한 도구를 PR 설명에 적어 주세요.
폴더 하나(`demos/<slug>/index.html` + `thumb.jpg`)만 추가하면 됩니다. `demos/_template/`을 복사해서 시작하세요.
PR 전에 `node scripts/build.mjs --only-validate`로 검증하세요.
자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.
