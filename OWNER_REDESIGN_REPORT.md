# Owner review build

## Production and preview status

GitHub Pages deployment `8352550811` for `donti507/portfolio_web` reported success at the production URL on December 7, 2026 at 16:35 Warsaw time. It deployed `d9bfcad85a133c3a9ccb4ad928e771455ee43baf` from `main`. That record identifies the old production release that the Android screenshot describes. Direct requests to the Pages domain were denied by the Cloud proxy, so the handset response and cache state remain unverified.

The new design build is `c8ab60b5e2126b87d3f80712783c511a2beaeeab`. The branch contains a portable preview builder that produces a relative-base static site and `preview-version.json`. The separate build was served and tested locally under `/owner-review/`, confirming the commit stamp, overview geometry, inner assets and hash routes. The separate GitHub repository creation request returned HTTP 403, “Resource not accessible by integration.” The Cloud environment exposes SSH and lacks an HTTP preview port. Those constraints prevented a phone-accessible HTTPS deployment in this session.

To make this build accessible, enable the authenticated Cloud preview on port 3000, or grant access to a separate static host. For the latter, deploy the output of `node scripts/build-owner-preview.mjs /path/to/empty/output` from the exact code commit after installing dependencies with `npm ci`. Verify the deployed `preview-version.json` before using its link for review. The production Pages workflow was untouched.

## What changed in the visual review

The rejected screen was described by the owner as text-first, with an ivory heading, a long paragraph, a blue preprint action and procedural-looking artwork below. The new first viewport opens on a full-bleed slate field with live, attributed FlyWire geometry, one short introduction and scientific chapters. The compressed anatomical poster remains visible during the automatic overview download. Full geometry remains on demand. The chapters change both camera pose and cell-family emphasis. The orbit has a visible pause control. Existing picking, camera reset, zoom, isolation and wiring comparison continue to use actual atlas data.

Chapter impact now combines a short ink arc and halftone accent. The navigation transition reveals the entering route. The mountain interlude includes a moving canopy layer, atmospheric drift, touch parallax, blink and breath animation, and greeting and pause controls. Research pages retain their different scientific plots and mechanisms, now with separate exhibit palettes. Academic Mode keeps the reading path and de-emphasizes immersive motion.

## Browser evidence

- Passed TypeScript, Vite production build and the published-content guard, which scanned 126 files.
- All five route profiles rendered and passed local asset, console and overflow checks in the route matrix. The first combined run reported one mobile drawer timeout while the production output was being rebuilt. The final-build interaction rerun passed all 21 checks, including touch navigation, camera, pinch zoom and Canvas 2D fallback.
- The separate revision-stamped package was tested at 360 × 800, 390 × 844, 412 × 915, 768 × 1024 and 1440 × 900. On each size the atlas loaded automatically, the heading chapter responded and the reconstruction route opened with local assets.
- With Chromium network emulation at 120 ms latency and 200,000 bytes/s down, the preceding visual build decoded its anatomical poster at about 4 seconds and enabled the canvas at about 12.4 seconds. These are isolated samples, not physical handset measurements.

[Android 360](design/owner-redesign-review/entrance-360.webp) · [Android 390](design/owner-redesign-review/entrance-390.webp) · [Android 412](design/owner-redesign-review/entrance-412.webp) · [Tablet](design/owner-redesign-review/entrance-768.webp) · [Desktop](design/owner-redesign-review/entrance-1440.webp) · [Chromium chapter motion recording](design/owner-redesign-review/chapter-motion.mp4) · [Interaction results](design/owner-redesign-review/interaction-results.json)

## Remaining acceptance

- [x] Recover the branch, handover and rejection notes.
- [x] Identify the production deployment SHA from its successful GitHub Pages record.
- [x] Verify the mobile-first changes and separate, commit-stamped build locally.
- [ ] Verify a separate HTTPS endpoint on a physical Android device.
- [ ] Compare the final site individually with original owner screenshots.
- [ ] Obtain owner approval of the visual result.

The original Brain Project screenshot, original Japanese environment and character references, and the actual rejected Android image were absent from the checkout and uploads. Only the rejection description and historical Stitch captures were available. The branch is ready for direct visual feedback once the host and reference files are available; it has not passed owner visual acceptance.
