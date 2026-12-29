/**
 * src/joins.js
 * Choreographs all 4 Continuous "One Sheet of Paper" Spatial Joins across
 * the unified 5760x3240 archival sheet (#world-sheet).
 *
 * Editorial & HyperFrames determinism rules:
 * - Strictly GPU transforms (x, y, scale) via gsap.fromTo() with immediateRender: false
 * - Monotonic eases ONLY (power2.inOut, power3.out, power4.out) — ZERO bounce/spring/elastic
 * - ZERO dissolves, ZERO white flashes
 * - ZERO camera motion (0px delta) during Beat 11 dead-silence freeze
 */

const DEFAULT_ZOOM_TARGET = Object.freeze({
  x: 1261.5,
  y: 513.5,
  scale: 2.85,
});

const OVERVIEW_SCALE = 1 / 3;

export function registerSpatialJoins(masterTl, gsap, worldEl, timings, zoomTarget) {
  const j = (timings && timings.joins) || {};
  const climax = (timings && timings.climax) || {};

  const target = {
    x: Number.isFinite(zoomTarget && zoomTarget.x) ? zoomTarget.x : DEFAULT_ZOOM_TARGET.x,
    y: Number.isFinite(zoomTarget && zoomTarget.y) ? zoomTarget.y : DEFAULT_ZOOM_TARGET.y,
    scale: Number.isFinite(zoomTarget && zoomTarget.scale) ? zoomTarget.scale : DEFAULT_ZOOM_TARGET.scale,
  };

  // Exact rostrum zoom coordinates centering (1920 + target.x, target.y) on viewport (960, 540)
  const tx = 960 - (1920 + target.x) * target.scale;
  const ty = 540 - target.y * target.scale;

  const j1Start = j.join1_start ?? 7.60;
  const j1End = j.join1_end ?? 9.60;

  const j2Start = j.join2_start ?? 17.20;
  const j2End = j.join2_end ?? 18.88;

  const j3Start = j.join3_start ?? 24.80;
  const j3End = j.join3_end ?? 26.80;

  // Enforce ZERO camera movement throughout [silence_start_s, silence_end_s]
  const silenceEnd = climax.silence_end_s ?? 31.00;
  const j4aStart = Math.max(j.join4a_start ?? 31.00, silenceEnd);
  const j4aDuration = Math.max(0.80, (j.join4a_end ?? 32.40) - (j.join4a_start ?? 31.00));

  const b15Start = j.beat15_start ?? 41.00;
  const b15End = j.beat15_end ?? 42.20;

  const j4bStart = j.join4b_start ?? 44.20;
  const j4bEnd = j.join4b_end ?? 46.00;

  const pullStart = j.pullback_start ?? 54.80;
  const pullEnd = j.pullback_end ?? 56.80;

  const thesisStart = j.thesis_glide_start ?? 56.80;
  const thesisEnd = j.thesis_glide_end ?? 57.90;

  // Frame 0 resting state: Zone A (0, 0) at 1:1 scale
  masterTl.set(
    worldEl,
    { x: 0, y: 0, scale: 1, transformOrigin: "0 0", force3D: true },
    0
  );

  // JOIN #1 (07.60 -> 09.60s): Zone A -> Zone B
  // Smooth rightward glide connecting broadsheet column rules onto Persian Gulf graticules
  masterTl.fromTo(
    worldEl,
    { x: 0, y: 0, scale: 1 },
    {
      x: -1920,
      y: 0,
      scale: 1,
      duration: j1End - j1Start,
      ease: "power2.inOut",
      immediateRender: false,
    },
    j1Start
  );

  // JOIN #2 (17.20 -> 18.88s): Zone B wide -> Continuous single-curve rostrum zoom onto Musandam/Qeshm chokepoint
  // Arrives at exact peak settle right before "21 miles" (18.92s) with zero mid-zoom velocity hitch
  masterTl.fromTo(
    worldEl,
    { x: -1920, y: 0, scale: 1 },
    {
      x: tx,
      y: ty,
      scale: target.scale,
      duration: j2End - j2Start,
      ease: "power3.inOut",
      immediateRender: false,
    },
    j2Start
  );

  // JOIN #3 (24.80 -> 26.80s): Zone B zoomed -> Pull-back + lateral glide right into Zone C
  // Aligns Beat 08 outbound shipping lane (y=540) into Beat 09 1984-1988 dossier timeline rule (y=540)
  masterTl.fromTo(
    worldEl,
    { x: tx, y: ty, scale: target.scale },
    {
      x: -3840,
      y: 0,
      scale: 1,
      duration: j3End - j3Start,
      ease: "power2.inOut",
      immediateRender: false,
    },
    j3Start
  );

  // Beat 10 (5-frame archival strobe) & Beat 11 (dead-silence freeze):
  // Camera stays completely motionless at (-3840, 0, scale: 1) through silence_end_s (~31.00s).

  // JOIN #4A (silence_end_s ~31.00 -> 32.40s): Zone C -> Zone D1
  // Vertical downward glide from the frozen crimson rule into the 10x10 Global Oil Data-Dot Grid
  masterTl.fromTo(
    worldEl,
    { x: -3840, y: 0, scale: 1 },
    {
      x: -3840,
      y: -1080,
      scale: 1,
      duration: j4aDuration,
      ease: "power2.inOut",
      immediateRender: false,
    },
    j4aStart
  );

  // BEAT 15 LATERAL GLIDE (41.00 -> 42.20s): Zone D1 -> Zone D2
  // Smooth leftward glide into 84% TO ASIA East Asia map
  masterTl.fromTo(
    worldEl,
    { x: -3840, y: -1080, scale: 1 },
    {
      x: -1920,
      y: -1080,
      scale: 1,
      duration: b15End - b15Start,
      ease: "power2.inOut",
      immediateRender: false,
    },
    b15Start
  );

  // JOIN #4B (44.20 -> 46.00s): Zone D2 -> Zone E
  // Smooth leftward glide into Arabian Peninsula Bypass Pipeline Map & Dashed-Leader Table
  masterTl.fromTo(
    worldEl,
    { x: -1920, y: -1080, scale: 1 },
    {
      x: 0,
      y: -1080,
      scale: 1,
      duration: j4bEnd - j4bStart,
      ease: "power2.inOut",
      immediateRender: false,
    },
    j4bStart
  );

  // BEAT 19 GRAND FULL-SHEET PULL-BACK (54.80 -> 56.80s):
  // Smooth zoom-out to scale 1/3 (x: 0, y: 180) revealing all 6 upper zones (5760x2160) on one sheet
  masterTl.fromTo(
    worldEl,
    { x: 0, y: -1080, scale: 1 },
    {
      x: 0,
      y: 180,
      scale: OVERVIEW_SCALE,
      duration: pullEnd - pullStart,
      ease: "power3.out",
      immediateRender: false,
    },
    pullStart
  );

  // BEAT 19 -> BEAT 20 CLOSING THESIS GLIDE (56.80 -> 57.90s):
  // Clean eased glide into Zone F (0, 2160) for rock-still Beat 20 thesis & source ledger hold
  masterTl.fromTo(
    worldEl,
    { x: 0, y: 180, scale: OVERVIEW_SCALE },
    {
      x: 0,
      y: -2160,
      scale: 1,
      duration: thesisEnd - thesisStart,
      ease: "power2.inOut",
      immediateRender: false,
    },
    thesisStart
  );
}
