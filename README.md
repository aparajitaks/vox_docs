# vox_docs

**Why One 21-Mile Strait Controls Global Oil** — a deterministic 60.00-second (`1920×1080`, `25fps`, `1,500 frames`) Vox-style editorial documentary built with **HyperFrames + GSAP**, **Natural Earth 50m GeoJSON** cartography, public-domain archival plates (U.S. Navy / NARA / NASA), custom archival paper & cutout assets, and a mastered 48kHz broadcast audio mix (`-13.0 LUFS`).

## Final Deliverable
- **Master Video:** `out/vox_doc_final_1080p_25fps.mp4` (`1920×1080`, `25fps`, `1,500` frames, `60.00s`, H.264 High CRF 15 slow `yuv420p`, AAC 320k `48kHz` stereo, `-13.0 LUFS`, `+faststart`)
- **Final 16-Frame MP4 Verification Sheet:** `qa/final_mp4_verify_sheet.jpg`
- **r02 20-Beat QA Contact Sheet:** `qa/r02_vox_sheet.jpg` (`14/14` automated QA gates PASS, `0` `hyperframes check` errors)
- **Sub-Beat Spatial Join & Climax Freeze Strips:** `qa/r02_join_strips.jpg`

## Project Structure
- `STYLE_BIBLE.md` — Empirical Vox reference analysis (cut cadence, `#EFECE4` palette, typography, audio grammar)
- `PLAN.md` — 20-beat "One Sheet of Paper" storyboard, spatial joins, and asset manifest
- `index.html`, `src/` — Deterministic HyperFrames + GSAP composition (`timeline.js`, `joins.js`, `maps.js`, `dataviz.js`, `archive_layers.js`, `styles/editorial.css`)
- `preview.html`, `scripts/preview_server.mjs` — Local synced browser player with Play / Scrub / Jump-to-Climax controls
- `scripts/build_audio.py`, `audio/master_audio.mp3`, `audio/word_timings.json` — Uniform-rate (`+10%`, `tempo=1.000`) Edge-TTS VO, cello/piano/Foley DSP score, and `-13.0 LUFS` mastering pipeline
- `assets/` — Natural Earth 50m GeoJSON + projected map data (`assets/data/`), Wikimedia public-domain archival imagery (`assets/archive/`), and archival textures/cutouts/SVGs (`assets/nb3/`)
- `scripts/qa_vox.mjs`, `scripts/qa_join_strips.mjs` — Automated Playwright/CDP visual & determinism QA suite

## Quick Start
```bash
npm install
npx hyperframes check --json
node scripts/preview_server.mjs
# Open http://127.0.0.1:4173/preview.html
```
