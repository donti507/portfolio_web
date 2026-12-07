# Performance report

The production preview was measured in isolated cloud Chromium with SwiftShader and a fresh browser context per viewport. The sample records the navigation load event, encoded response body sizes through the first anatomy poster decode, and the time from the activation click until the interactive canvas became ready. These are local samples with no network throttling. They do not predict production traffic, frame rates, or physical-device performance.

| Viewport | Load event | Encoded bodies through first render | Overview activation |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 163 ms | 668 KiB | 1,084 ms |
| 768 × 1024 | 131 ms | 747 KiB | 325 ms |
| 390 × 844 | 143 ms | 387 KiB | 351 ms |

Each viewport requested zero binary geometry files before activation and exactly one after activation. The overview's encoded response was 1,724 KiB against 2,620,808 decoded bytes. The 10,233,968-byte full detail is fetched separately on selection, and the wiring summary loads on neuron inspection. The numbers include any responsive images requested by Chromium at each viewport. They vary with browser scheduling.

Vite splits route, research exhibit, renderer, and music modules. The inspected build reported the homepage at approximately 1.55 kB gzip and the FlyAnatomy chunk at approximately 8.12 kB gzip. The viewer renders only when the camera or selection changes, animates only while requested and visible, limits pixel density, and disposes allocated graphics resources. Reduced motion disables automated orbiting. The 2D fallback draws fewer edges while keeping interactive controls. The landscape uses responsive WebP with separate illustration layers.
