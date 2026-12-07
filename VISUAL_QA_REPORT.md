# Visual QA report

## Method

The suite runs the built Vite site in Chromium through Playwright. It visits the seven main pages, fourteen research pages, and the missing-page state at 1440 × 900, 768 × 1024, and 390 × 844. Tablet and phone profiles enable touch. It checks document width, local network and browser errors, image decodes, internal routes, and local downloads. Software WebGL is enabled through Chromium's SwiftShader. A separate context denies WebGL contexts to exercise the Canvas 2D fallback.

Run from the repository root after installing locked dependencies:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

In a second terminal:

```sh
PORTFOLIO_CAPTURES=/tmp/portfolio-qa npm run test:browser
```

Set `CHROMIUM_PATH` when Chromium is installed elsewhere. The headless browser in the isolated cloud test container needed `CHROMIUM_SANDBOX=disabled` because its system Chromium sandbox helper could not initialize. The script defaults to sandboxing for other environments. Use `-- --routes` or `-- --interactions` to rerun an individual group.

## Interaction checks

- The anatomy poster renders before geometry is requested. Activation loads the overview, with a second explicit action loading all 511,698 display vertices. Keyboard rotation, pointer drag, touch pinch, zoom, reset, orbit pause, cell family and neuron selection, cell isolation, and model-wiring comparison were exercised. Canvas 2D rendered and responded to rotation with WebGL unavailable.
- The homepage supports keyboard skip and research jumps. Academic mode persists and suppresses immersive artwork. Theme selection persists. The landscape responds to mouse and touch greeting, pauses on demand, and disables animation under reduced motion.
- ChessFly changes heading, plays, pauses, resets, and changes evidence chapter. NeuroOS changes modules. ConnectomeTwin changes reconstruction pairing. HPO changes GPU budget and method. AQA changes pose model and flight phase. The defensive evidence view filters network split, metric, and profile.
- The project index filters through the route query. Mobile navigation closes when a route is chosen. Photography opens, steps through photos from the keyboard, and closes with Escape. Music starts and pauses a curated track. The contact route exposes its mail link. Live EmailJS submission was outside the local test.

## Visual review

The prior home paired a long introduction with smaller procedural artwork. The production captures show the shorter editorial introduction above a real fly anatomy plate, with cyan selection, a scale context, and compact labels. The initial viewport at all three screen sizes retains the introduction and anatomy entry point. Desktop and mobile landscape captures show the two distinct illustration layers, with the text and controls readable over the pale sky and the fictional naturalist placed on the foreground rocks. The secondary pages share the ivory editorial shell. The research captures were reviewed for chart/table separation, legibility, and a distinct visual grammar for each question.

The comparison used the written handover. The requested Brain Project, mountain scene and character screenshots were unavailable, so exact reference comparison remains open. See [visual reference matrix](VISUAL_REFERENCE_MATRIX.md).

The route suite validates internal navigation and local assets. External services can deny the cloud proxy or require credentials. External publication availability, live email, physical-device performance, and a full assistive-technology audit were not established by this run.

## Release results and captures

The production browser suite returned **91 passed, 0 failed**. TypeScript, the Vite production build, and the published-content guard passed. The guard scanned 124 built files against 68 prohibited strings. A separate mobile run passed all seven methods exhibit interactions. An intercepted contact-form run verified required fields, honeypot behavior, HTTP 503 and 200 outcomes, and reset after success. An intentionally blocked CV route chunk rendered the recovery UI and its Home link worked.

| Capture | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Homepage | [1440 × 900](design/redesign-review/desktop-home.webp) | [768 × 1024](design/redesign-review/tablet-home.webp) | [390 × 844](design/redesign-review/mobile-home.webp) |
| Field notes | [Desktop](design/redesign-review/desktop-landscape.webp) | [Tablet](design/redesign-review/tablet-landscape.webp) | [Mobile](design/redesign-review/mobile-landscape.webp) |

[Activated fly anatomy](design/redesign-review/fly-anatomy-desktop.webp) · [Research exhibits contact sheet](design/redesign-review/research-overview.jpg) · [Full machine-readable results](design/redesign-review/browser-results.json)

Reproduce the supplemental methods test with `node tests/methods.mjs` against the production preview. The contact test expects a development instance on port 3013 with disposable values for the three `VITE_EMAILJS_*` settings. Run `node tests/contact.mjs` against that instance. The browser intercepts the external service and no email is sent.
