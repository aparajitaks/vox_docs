/**
 * src/timeline.js
 * Canonical 60.00s (25fps / 1500-frame) timing map and master GSAP timeline assembler.
 * Locked to exact millisecond timestamps from audio/word_timings.json (en-US-AvaMultilingualNeural).
 */

import { registerSpatialJoins } from "./joins.js";

const CLIMAX_TIMING = {
  word: "FREEZES.",
  start_s: 29.545,
  end_s: 30.000,
  impact_s: 29.545,
  silence_cut_s: 29.465,
  silence_start_s: 30.000,
  silence_end_s: 31.000,
  silence_duration_s: 1.000,
  frame_impact: 739,
  frame_silence_start: 750,
  frame_silence_end: 775,
};

export const TIMINGS = {
  duration: 60.0,
  fps: 25,
  totalFrames: 1500,
  climax: CLIMAX_TIMING,
  climax_word: CLIMAX_TIMING,
  joins: {
    join1_start: 7.60,
    join1_end: 9.60,
    join2_start: 17.20,
    join2_end: 18.88,
    join3_start: 24.80,
    join3_end: 26.80,
    join4a_start: 31.00,
    join4a_end: 32.40,
    beat15_start: 41.00,
    beat15_end: 42.20,
    join4b_start: 44.20,
    join4b_end: 46.00,
    pullback_start: 54.80,
    pullback_end: 56.80,
    thesis_glide_start: 56.80,
    thesis_glide_end: 57.90,
  },
  beats: {
    b01: { id: 1, start: 0.00, end: 3.20, voStart: 0.141, voEnd: 3.077 },
    b02: { id: 2, start: 3.20, end: 5.60, voStart: 3.380, voEnd: 5.138 },
    b03: { id: 3, start: 5.60, end: 7.60, voStart: 5.725, voEnd: 7.016 },
    b04: { id: 4, start: 7.60, end: 10.80, voStart: 7.840, voEnd: 10.322 },
    b05: { id: 5, start: 10.80, end: 14.40, voStart: 10.880, voEnd: 14.279 },
    b06: { id: 6, start: 14.40, end: 17.20, voStart: 14.480, voEnd: 17.117 },
    b07: { id: 7, start: 17.20, end: 20.80, voStart: 17.439, voEnd: 20.462 },
    b08: { id: 8, start: 20.80, end: 24.80, voStart: 20.944, voEnd: 24.627 },
    b09: { id: 9, start: 24.80, end: 27.60, voStart: 24.880, voEnd: 27.461 },
    b10: { id: 10, start: 27.60, end: 28.60, voStart: null, voEnd: null },
    b11: { id: 11, start: 28.60, end: 31.00, voStart: 28.560, voEnd: 30.000 },
    b12: { id: 12, start: 31.00, end: 34.40, voStart: 31.200, voEnd: 33.764 },
    b13: { id: 13, start: 34.40, end: 37.60, voStart: 34.560, voEnd: 37.112 },
    b14: { id: 14, start: 37.60, end: 41.00, voStart: 37.740, voEnd: 40.783 },
    b15: { id: 15, start: 41.00, end: 44.20, voStart: 41.185, voEnd: 43.884 },
    b16: { id: 16, start: 44.20, end: 47.80, voStart: 44.440, voEnd: 47.285 },
    b17: { id: 17, start: 47.80, end: 51.60, voStart: 47.940, voEnd: 51.378 },
    b18: { id: 18, start: 51.60, end: 54.80, voStart: 51.800, voEnd: 54.100 },
    b19: { id: 19, start: 54.80, end: 57.80, voStart: 54.900, voEnd: 57.679 },
    b20: { id: 20, start: 57.80, end: 60.00, voStart: null, voEnd: null },
  },
};

export function buildMasterTimeline({
  gsap,
  worldEl,
  timings = TIMINGS,
  zoomTarget,
  registerArchiveTimeline,
  registerMapsTimeline,
  registerDataVizTimeline,
}) {
  const master = gsap.timeline({
    paused: true,
    defaults: { overwrite: false },
  });

  registerSpatialJoins(master, gsap, worldEl, timings, zoomTarget);

  if (typeof registerArchiveTimeline === "function") {
    registerArchiveTimeline(master, gsap, timings);
  }
  if (typeof registerMapsTimeline === "function") {
    registerMapsTimeline(master, gsap, timings);
  }
  if (typeof registerDataVizTimeline === "function") {
    registerDataVizTimeline(master, gsap, timings);
  }

  // Anchor timeline duration cleanly to exact 60.00s (1500 frames @ 25fps)
  master.set(worldEl, {}, timings.duration ?? 60);

  return master;
}
