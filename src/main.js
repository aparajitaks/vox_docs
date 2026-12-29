/**
 * src/main.js
 * Synchronous HyperFrames + GSAP composition bootstrap.
 * Mounts all 7 editorial zones on the continuous 5760x3240 sheet,
 * assembles the deterministic 60.00s paused master timeline,
 * and exposes window.__timelines["hormuz-explainer"] & window.__setTime(t).
 */

import { mountArchiveLayers, registerArchiveTimeline } from "./archive_layers.js";
import { mountMaps, getHormuzZoomTarget, registerMapsTimeline } from "./maps.js";
import { mountDataViz, registerDataVizTimeline } from "./dataviz.js";
import { TIMINGS, buildMasterTimeline } from "./timeline.js";

const COMPOSITION_ID = "hormuz-explainer";
const DURATION_S = 60;

function initComposition() {
  const gsap = window.gsap;
  if (!gsap) {
    throw new Error("GSAP failed to load from ./node_modules/gsap/dist/gsap.min.js");
  }

  const worldEl = document.getElementById("world-sheet");
  const pressRoot = document.getElementById("zone-a-press");
  const gulfRoot = document.getElementById("zone-b-maps");
  const dossierRoot = document.getElementById("zone-c-dossier");
  const dotsRoot = document.getElementById("zone-d-dots");
  const asiaRoot = document.getElementById("zone-d2-asia");
  const zoneE = document.getElementById("zone-e-bypass");
  const thesisRoot = document.getElementById("zone-f-thesis");

  // Create dedicated full-frame layer wrappers inside Zone E so the Arabian bypass map
  // (arabiaRoot) and Beat 17-18 dashed-leader table overlay (bypassRoot) never collide.
  const arabiaRoot = document.createElement("div");
  arabiaRoot.id = "zone-e-arabia-layer";
  arabiaRoot.style.cssText =
    "position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:1;overflow:hidden;";

  const bypassRoot = document.createElement("div");
  bypassRoot.id = "zone-e-table-layer";
  bypassRoot.style.cssText =
    "position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:2;overflow:hidden;pointer-events:none;";

  zoneE.appendChild(arabiaRoot);
  zoneE.appendChild(bypassRoot);

  // Mount all editorial, cartographic, and data-visualization layers synchronously
  mountArchiveLayers({ pressRoot, dossierRoot, thesisRoot });
  mountMaps({ gulfRoot, asiaRoot, arabiaRoot });
  mountDataViz({ dotsRoot, bypassRoot });

  const zoomTarget =
    typeof getHormuzZoomTarget === "function" ? getHormuzZoomTarget() : null;

  const master = buildMasterTimeline({
    gsap,
    worldEl,
    timings: TIMINGS,
    zoomTarget,
    registerArchiveTimeline,
    registerMapsTimeline,
    registerDataVizTimeline,
  });

  // Register deterministic HyperFrames timeline hooks
  window.__timelines = window.__timelines || {};
  window.__timelines[COMPOSITION_ID] = master;
  window.__setTime = (t) => {
    const c = Math.max(0, Math.min(DURATION_S, Number(t) || 0));
    master.time(c, false);
    return c;
  };

  // Initialize cleanly at frame 0 (0.00s)
  master.time(0, false);
}

initComposition();
