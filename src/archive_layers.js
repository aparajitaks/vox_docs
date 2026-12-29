/**
 * Archival Press (Zone A), 1988 Tanker War Dossier & Dead-Silence Card (Zone C),
 * and Closing Thesis Lockup (Zone F).
 *
 * Strictly deterministic HyperFrames + GSAP module:
 * - Zero Math.random(), Date.now(), requestAnimationFrame, setTimeout, fetch()
 * - Only gsap.fromTo() with explicit numeric timeline positions
 * - Only GPU transform / opacity / strokeDashoffset properties
 * - Monotonic editorial eases only (power2.out, power3.out, power4.out, power2.inOut, none, steps(1))
 */

function getBeatWindow(timings, beatId, fallbackStart, fallbackEnd) {
  if (!timings) return { start: fallbackStart, end: fallbackEnd };
  const beats = timings.beats;
  let found = null;
  if (Array.isArray(beats)) {
    found = beats.find((b) => b && Number(b.id) === beatId);
  } else if (beats && typeof beats === 'object') {
    const key = `b${String(beatId).padStart(2, '0')}`;
    found = beats[beatId] || beats[key] || beats[key.toUpperCase()] || null;
  }
  if (!found) return { start: fallbackStart, end: fallbackEnd };
  const start = Number.isFinite(found.start_s)
    ? found.start_s
    : Number.isFinite(found.start)
      ? found.start
      : fallbackStart;
  const end = Number.isFinite(found.end_s)
    ? found.end_s
    : Number.isFinite(found.end)
      ? found.end
      : fallbackEnd;
  return { start, end };
}

function getClimaxWindow(timings) {
  const src = (timings && (timings.climax || timings.climax_word)) || {};
  const startS = Number.isFinite(src.start_s) ? src.start_s : 29.60;
  const endS = Number.isFinite(src.end_s) ? src.end_s : 30.00;
  const silenceStart = Number.isFinite(src.silence_start_s) ? src.silence_start_s : 30.00;
  const silenceEnd = Number.isFinite(src.silence_end_s) ? src.silence_end_s : 31.00;
  const silenceCut = Number.isFinite(src.silence_cut_s) ? src.silence_cut_s : 29.52;
  return {
    start_s: startS,
    end_s: endS,
    silence_cut_s: silenceCut,
    silence_start_s: silenceStart,
    silence_end_s: silenceEnd,
  };
}

function buildBroadsheetColumnsHtml() {
  return `
    <div class="broadsheet-col">
      <p>LONDON — Global crude benchmarks surged in early trading after maritime insurers warned that naval skirmishes near the mouth of the Persian Gulf could disrupt daily tanker transits bound for Asia and Europe.</p>
      <p>Nearly every major Gulf exporter relies on this single waterway, leaving commercial shippers with minimal maritime detour options if mines or patrol boats close the narrow shipping corridors.</p>
      <p>Shipping registries report dozens of Very Large Crude Carriers queueing off Fujairah awaiting escort clearance through the congested passage.</p>
    </div>
    <div class="broadsheet-col broadsheet-col-center">
      <div class="broadsheet-photo-frame">
        <img class="archival-photo" src="./assets/archive/kharg_terminal_1967.jpg" alt="Kharg Oil Terminal 1967" />
      </div>
      <div class="broadsheet-photo-kicker">Archival: Kharg Oil Terminal (1967)</div>
      <div class="broadsheet-photo-caption">Crude supertankers loading inside the Persian Gulf must exit through the 21-mile Hormuz throat.</div>
    </div>
    <div class="broadsheet-col">
      <p>WASHINGTON — Energy analysts at the U.S. Energy Information Administration noted that roughly twenty million barrels of petroleum liquids transit the strait each day—equivalent to one-fifth of worldwide consumption.</p>
      <p>Even full deployment of overland Arabian pipelines would offset only a fraction of disrupted maritime cargo.</p>
      <p>Meanwhile, liquefied natural gas tankers departing Qatar possess zero pipeline alternative, heightening supply anxiety across Tokyo, Seoul, Mumbai, and Shanghai refineries.</p>
    </div>
  `;
}

export function mountArchiveLayers({ pressRoot, dossierRoot, thesisRoot }) {
  // 1. ZONE A: Archival Broadsheet Press Clipping (Beats 01-03)
  if (pressRoot) {
    const zoneA = document.createElement('div');
    zoneA.className = 'zone-layer zone-a-layer';
    zoneA.id = 'zone-a-layer';
    zoneA.innerHTML = `
      <div id="broadsheet-stage">
        <div id="broadsheet-card-wrap">
          <div class="broadsheet-masthead">
            <span class="broadsheet-kicker">Maritime Brief</span>
            <span class="broadsheet-brand">Global Energy Dispatch</span>
            <span class="broadsheet-kicker">Persian Gulf</span>
          </div>

          <div class="broadsheet-headline-block">
            <span class="broadsheet-hl-row">
              <span class="broadsheet-hl-line">
                <span id="hl-line-1" class="hl-marker" aria-hidden="true"></span>
                <span style="position:relative;z-index:1;">Oil Markets Brace Over</span>
              </span>
            </span>
            <span class="broadsheet-hl-row">
              <span class="broadsheet-hl-line">
                <span id="hl-line-2" class="hl-marker" aria-hidden="true"></span>
                <span style="position:relative;z-index:1;">21-Mile Chokepoint</span>
              </span>
            </span>
          </div>

          <div class="broadsheet-columns-wrap">
            <div id="broadsheet-copy-sharp" class="broadsheet-columns" data-layout-ignore="true">
              ${buildBroadsheetColumnsHtml()}
            </div>
            <div id="broadsheet-copy-blurred" class="broadsheet-columns broadsheet-blur-layer" aria-hidden="true" data-layout-ignore="true">
              ${buildBroadsheetColumnsHtml()}
            </div>
          </div>
        </div>
      </div>

      <div id="broadsheet-rules-overlay">
        <div id="rule-h-top" class="col-rule-h"></div>
        <div id="rule-h-bot" class="col-rule-h"></div>
        <div id="rule-v-left" class="col-rule-v"></div>
        <div id="rule-v-right" class="col-rule-v"></div>
      </div>

      <div id="beat03-title-card">
        <div class="beat03-title-box">
          <div class="beat03-title-row">
            <span class="beat03-yellow-sq"></span>
            <h1 class="beat03-title">The Strait of Hormuz</h1>
          </div>
          <div class="beat03-sub">26°34′N &nbsp;•&nbsp; 56°27′E &nbsp;•&nbsp; Persian Gulf Chokepoint</div>
        </div>
      </div>
    `;
    pressRoot.appendChild(zoneA);
  }

  // 2. ZONE C: 1988 Tanker War Dossier, 5-Frame Strobe & Dead-Silence Freeze (Beats 09-11)
  if (dossierRoot) {
    const zoneC = document.createElement('div');
    zoneC.className = 'zone-layer zone-c-layer';
    zoneC.id = 'zone-c-layer';
    zoneC.innerHTML = `
      <img class="dossier-substrate" src="./assets/nb3/manila_walnut_plate.png" alt="Walnut desk and manila dossier folder" />

      <div id="dossier-desk-card" class="dossier-desk-card" data-layout-ignore="true">
        <div class="dossier-desk-card-img-wrap">
          <img class="archival-photo" src="./assets/archive/hormuz_pcl_map.jpg" alt="Archival Strait of Hormuz Reference Map" />
        </div>
        <div class="dossier-desk-card-meta">
          <span>File 88-0418</span>
          <span>Strait of Hormuz</span>
        </div>
        <div class="dossier-desk-card-sub">Maritime escort corridor • 1984–1988</div>
      </div>

      <div id="dossier-content" class="dossier-content">
        <div class="dossier-badge">1988 &nbsp;•&nbsp; TANKER WAR</div>
        <h2 class="dossier-headline">Operation Earnest Will</h2>
        <div class="dossier-subline">U.S. naval convoys &amp; mine warfare inside the Hormuz shipping lanes</div>

        <div class="dossier-photo-plate">
          <img class="archival-photo dossier-hero-photo" src="./assets/archive/earnest_will_convoy.jpg" alt="Operation Earnest Will convoy" />
          <div class="dossier-source-pill">U.S. Navy / NARA PD</div>
          <img class="dossier-paperclip" src="./assets/nb3/archival_paperclip.png" alt="" />
        </div>
      </div>

      <svg id="dossier-timeline-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
        <!-- Seamless Spatial Join #3 Amber Rule entering exact left edge at y=540 -->
        <path
          id="dossier-timeline-rule"
          d="M 0,540 L 560,540 C 655,540 655,952 752,952 L 1812,952"
          fill="none"
          stroke="#E99E22"
          stroke-width="8"
          stroke-linecap="butt"
          stroke-linejoin="round"
        />
        <g id="dossier-timeline-ticks">
          <circle cx="752" cy="952" r="7" fill="#29231B" />
          <line x1="1017" y1="942" x2="1017" y2="962" stroke="#29231B" stroke-width="2.5" />
          <line x1="1282" y1="942" x2="1282" y2="962" stroke="#29231B" stroke-width="2.5" />
          <line x1="1547" y1="942" x2="1547" y2="962" stroke="#29231B" stroke-width="2.5" />
          <circle cx="1812" cy="952" r="9" fill="#CC1A08" stroke="#EFECE4" stroke-width="2.5" />

          <text x="752" y="998" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="24" letter-spacing="1.5" fill="#29231B">1984</text>
          <text x="1282" y="998" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="700" font-size="18" letter-spacing="4" fill="#383838">TANKER WAR TIMELINE</text>
          <text x="1812" y="998" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="24" letter-spacing="1.5" fill="#CC1A08">1988</text>
        </g>
      </svg>

      <!-- Beat 10: 5-Frame Locked Archival Photo Strobe Stack -->
      <div id="strobe-layer">
        <div id="strobe-0" class="strobe-plate">
          <img src="./assets/archive/earnest_will_convoy.jpg" alt="Operation Earnest Will Convoy Wide" style="object-position: center 48%;" />
          <div class="strobe-vignette"></div>
          <div class="strobe-stamp">
            <div class="strobe-stamp-year-row"><span class="strobe-yellow-sq"></span><span class="strobe-stamp-year">1988</span></div>
            <div class="strobe-stamp-caption">Operation Earnest Will • Convoy</div>
          </div>
          <div class="strobe-credit-pill">U.S. Navy / NARA PD</div>
        </div>

        <div id="strobe-1" class="strobe-plate">
          <img class="strobe-tight-escort" src="./assets/archive/earnest_will_convoy.jpg" alt="Operation Earnest Will Escort Tight Crop" />
          <div class="strobe-vignette"></div>
          <div class="strobe-stamp">
            <div class="strobe-stamp-year-row"><span class="strobe-yellow-sq"></span><span class="strobe-stamp-year">1988</span></div>
            <div class="strobe-stamp-caption">Persian Gulf Tanker Escort</div>
          </div>
          <div class="strobe-credit-pill">U.S. Navy / NARA PD</div>
        </div>

        <div id="strobe-2" class="strobe-plate">
          <img src="./assets/archive/sahand_burning.jpg" alt="Iranian Frigate Sahand Burning" style="object-position: center 44%;" />
          <div class="strobe-vignette"></div>
          <div class="strobe-stamp">
            <div class="strobe-stamp-year-row"><span class="strobe-yellow-sq"></span><span class="strobe-stamp-year">1988</span></div>
            <div class="strobe-stamp-caption">Operation Praying Mantis • April 18</div>
          </div>
          <div class="strobe-credit-pill">U.S. Navy / NARA PD</div>
        </div>

        <div id="strobe-3" class="strobe-plate">
          <img src="./assets/archive/samuel_b_roberts_damage.jpg" alt="USS Samuel B Roberts Mine Damage" style="object-position: center 55%;" />
          <div class="strobe-vignette"></div>
          <div class="strobe-stamp">
            <div class="strobe-stamp-year-row"><span class="strobe-yellow-sq"></span><span class="strobe-stamp-year">1988</span></div>
            <div class="strobe-stamp-caption">USS Samuel B. Roberts • Mine Breach</div>
          </div>
          <div class="strobe-credit-pill">U.S. Navy / NARA PD</div>
        </div>

        <div id="strobe-4" class="strobe-plate">
          <img src="./assets/archive/oil_tanker_abqaiq.jpg" alt="Supertanker Abqaiq" style="object-position: center center;" />
          <div class="strobe-vignette"></div>
          <div class="strobe-stamp">
            <div class="strobe-stamp-year-row"><span class="strobe-yellow-sq"></span><span class="strobe-stamp-year">1988</span></div>
            <div class="strobe-stamp-caption">Persian Gulf Crude Carrier</div>
          </div>
          <div class="strobe-credit-pill">U.S. Navy PD</div>
        </div>
      </div>

      <!-- Beat 11: Dead-Silence Impact Card (0px motion during [silence_start_s, silence_end_s]) -->
      <div id="dead-silence-card">
        <div id="impact-setup">Block those four miles, and global energy</div>
        <div id="impact-crimson-rule"></div>
        <div id="impact-freezes">FREEZES.</div>
        <div id="join4a-crimson-drop"></div>
      </div>
    `;
    dossierRoot.appendChild(zoneC);
  }

  // 3. ZONE F: Closing Thesis Lockup & Source Ledger (Beat 20)
  if (thesisRoot) {
    const zoneF = document.createElement('div');
    zoneF.className = 'zone-layer zone-f-layer';
    zoneF.id = 'zone-f-layer';
    zoneF.innerHTML = `
      <div id="thesis-lockup">
        <div class="thesis-kicker">The Strait of Hormuz &nbsp;•&nbsp; 60s Editorial Explainer</div>
        <h2 class="thesis-headline">
          Why <span class="thesis-hl-wrap"><span id="thesis-hl" aria-hidden="true"></span><span class="thesis-hl-text">21 Miles</span></span><br />
          Control Global Oil
        </h2>
        <div id="thesis-divider" class="thesis-divider"></div>
      </div>
      <div id="thesis-ledger">Data: U.S. EIA, IEA &nbsp;•&nbsp; Maps: Natural Earth 50m &nbsp;•&nbsp; Archival: U.S. Navy &amp; NASA (PD)</div>
    `;
    thesisRoot.appendChild(zoneF);
  }
}

export function registerArchiveTimeline(tl, gsap, timings) {
  const b01 = getBeatWindow(timings, 1, 0.0, 3.2);
  const b02 = getBeatWindow(timings, 2, 3.2, 5.6);
  const b03 = getBeatWindow(timings, 3, 5.6, 7.6);
  const b09 = getBeatWindow(timings, 9, 24.8, 27.6);
  const b10 = getBeatWindow(timings, 10, 27.6, 28.6);
  const b11 = getBeatWindow(timings, 11, 28.6, 31.0);
  const b19 = getBeatWindow(timings, 19, 54.8, 57.8);
  const b20 = getBeatWindow(timings, 20, 57.8, 60.0);
  const climax = getClimaxWindow(timings);

  // =========================================================================
  // ZONE A: Beats 01-03 (Broadsheet Hook -> #E5DA00 Sweep -> Column Rules)
  // =========================================================================
  tl.fromTo(
    '#broadsheet-stage',
    { rotation: 1.6, scale: 0.965, y: 20, opacity: 1 },
    { rotation: 0, scale: 1, y: 0, opacity: 1, duration: 1.45, ease: 'power2.out' },
    b01.start
  );

  // Word-for-word synced Beat 02 Vox Yellow Multiply highlighter sweeps (audio/word_timings.json):
  // "Just" (3.380s) -> line 1; "twenty-one miles wide." (3.744s - 4.68s) -> line 2 ("21-Mile Chokepoint")
  tl.fromTo(
    '#hl-line-1',
    { scaleX: 0 },
    { scaleX: 1, duration: 0.42, ease: 'power2.out' },
    3.38
  );
  tl.fromTo(
    '#hl-line-2',
    { scaleX: 0 },
    { scaleX: 1, duration: 0.94, ease: 'power2.out' },
    3.744
  );

  // Optical blur crossfade on surrounding body copy (pre-blurred layer opacity crossfade, ZERO filter tweening!)
  tl.fromTo(
    '#broadsheet-copy-sharp',
    { opacity: 1 },
    { opacity: 0.18, duration: 0.50, ease: 'power2.out' },
    b02.start + 0.08
  );
  tl.fromTo(
    '#broadsheet-copy-blurred',
    { opacity: 0 },
    { opacity: 0.56, duration: 0.50, ease: 'power2.out' },
    b02.start + 0.08
  );

  // Beat 03 (Zero Ghost-Fade): Keep #broadsheet-card-wrap 100% opaque as physical print!
  // Column horizontal rules glide onto exact Zone B Natural Earth graticule Ys (30°N = 35.6px, 25°N = 729.7px)
  // so Join #1 pulls the Persian Gulf map onto the sheet with 0px gap and exact rule-to-graticule continuity!
  tl.fromTo(
    '#rule-h-top',
    { scaleX: 0.731, y: 0, opacity: 0.75 },
    { scaleX: 1.0, y: -370.4, opacity: 0.34, duration: 1.15, ease: 'power2.inOut' },
    b03.start + 0.10
  );
  tl.fromTo(
    '#rule-h-bot',
    { scaleX: 0.731, y: 0, opacity: 0.75 },
    { scaleX: 1.0, y: -180.3, opacity: 0.36, duration: 1.15, ease: 'power2.inOut' },
    b03.start + 0.10
  );
  tl.fromTo(
    '#rule-v-left',
    { scaleY: 0.435, opacity: 0.75 },
    { scaleY: 1.0, opacity: 0.32, duration: 1.15, ease: 'power2.inOut' },
    b03.start + 0.10
  );
  tl.fromTo(
    '#rule-v-right',
    { scaleY: 0.435, opacity: 0.75 },
    { scaleY: 1.0, opacity: 0.32, duration: 1.15, ease: 'power2.inOut' },
    b03.start + 0.10
  );

  // Crisp editorial title slip rests cleanly over the solid broadsheet (rides off naturally with Zone A, zero mid-glide pop)
  tl.fromTo(
    '#beat03-title-card',
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out' },
    b03.start + 0.08
  );

  // Hide Beat 03 title slip silently off-screen before Beat 19 full-sheet pull-back so broadsheet reads cleanly
  tl.fromTo(
    '#beat03-title-card',
    { opacity: 1 },
    { opacity: 0, duration: 0.001, ease: 'steps(1)', immediateRender: false },
    b19.start - 0.35
  );

  // =========================================================================
  // ZONE C: Beat 09 (1988 Tanker War Dossier & Spatial Join #3 Timeline Rule)
  // =========================================================================
  const ruleEl = document.getElementById('dossier-timeline-rule');
  const ruleLen = ruleEl && typeof ruleEl.getTotalLength === 'function'
    ? Math.ceil(ruleEl.getTotalLength())
    : 2200;
  if (ruleEl) {
    ruleEl.style.strokeDasharray = `${ruleLen}`;
  }

  // Amber timeline rule draws smoothly from left edge (0,540) across walnut seam to 1984-1988 bar
  tl.fromTo(
    '#dossier-timeline-rule',
    { strokeDashoffset: ruleLen },
    { strokeDashoffset: 0, duration: 1.35, ease: 'power2.inOut' },
    b09.start + 0.55
  );

  tl.fromTo(
    '#dossier-timeline-ticks',
    { opacity: 0 },
    { opacity: 1, duration: 0.42, ease: 'power2.out' },
    b09.start + 1.45
  );

  tl.fromTo(
    '#dossier-desk-card',
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
    b09.start + 0.85
  );

  tl.fromTo(
    '#dossier-content',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out' },
    b09.start + 1.05
  );

  // =========================================================================
  // ZONE C: Beat 10 (Locked 5-Frame / 0.20s Archival Photo Strobe — ZERO dissolves!)
  // =========================================================================
  const strobeDur = b10.end - b10.start;
  const frameStep = strobeDur / 5;

  tl.fromTo(
    '#strobe-layer',
    { opacity: 0 },
    { opacity: 1, duration: 0.001, ease: 'steps(1)' },
    b10.start
  );

  for (let i = 0; i < 5; i += 1) {
    const tIn = b10.start + i * frameStep;
    const tOut = b10.start + (i + 1) * frameStep;
    tl.fromTo(
      `#strobe-${i}`,
      { opacity: 0 },
      { opacity: 1, duration: 0.001, ease: 'steps(1)' },
      tIn
    );
    if (i < 4) {
      tl.fromTo(
        `#strobe-${i}`,
        { opacity: 1 },
        { opacity: 0, duration: 0.001, ease: 'steps(1)', immediateRender: false },
        tOut
      );
    }
  }

  // Hide strobe cleanly on Beat 11 hard cut
  tl.fromTo(
    '#strobe-layer',
    { opacity: 1 },
    { opacity: 0, duration: 0.001, ease: 'steps(1)', immediateRender: false },
    b11.start
  );

  // =========================================================================
  // ZONE C: Beat 11 (Dead-Silence Impact Card — 1/25s FRAME-EXACT LOCK + ZERO OCCLUDED DOSSIER DOM)
  // =========================================================================
  // Cleanly hide Zone C dossier layers beneath opaque #dead-silence-card (zero occluded DOM text!)
  tl.fromTo(
    '#dossier-desk-card, #dossier-content, #dossier-timeline-svg, .dossier-substrate',
    { opacity: 1 },
    { opacity: 0, duration: 0.001, ease: 'steps(1)', immediateRender: false },
    b11.start
  );

  tl.fromTo(
    '#dead-silence-card',
    { opacity: 0 },
    { opacity: 1, duration: 0.001, ease: 'steps(1)' },
    b11.start
  );

  const setupEndLimit = Math.min(b11.start + 0.52, climax.silence_cut_s - 0.12);
  const setupDur = Math.max(0.24, setupEndLimit - (b11.start + 0.02));
  tl.fromTo(
    '#impact-setup',
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: setupDur, ease: 'power2.out' },
    b11.start + 0.02
  );

  // Frame-exact 25fps lock: crimson rule slashes on hard music cutoff (29.465s -> f737 = 29.48s),
  // "FREEZES." lands on exact VO onset (29.545s -> f739 = 29.56s) and settles completely by 29.72s (f743)
  // so f744..f775 (and 100% of 30.000-31.000s dead silence) has exact 0px motion!
  const ruleStart = Math.max(b11.start + 0.35, climax.silence_cut_s);
  tl.fromTo(
    '#impact-crimson-rule',
    { scaleX: 0 },
    { scaleX: 1, duration: 0.16, ease: 'power4.out' },
    ruleStart
  );

  const impactStart = Math.min(climax.start_s, climax.silence_start_s - 0.24);
  tl.fromTo(
    '#impact-freezes',
    { opacity: 0, scale: 1.025 },
    { opacity: 1, scale: 1, duration: 0.14, ease: 'power4.out' },
    impactStart
  );

  // Spatial Join #4A vertical crimson extension begins ONLY AFTER dead silence ends (31.000s = f775)!
  tl.fromTo(
    '#join4a-crimson-drop',
    { scaleY: 0, opacity: 1 },
    { scaleY: 1, opacity: 1, duration: 0.55, ease: 'power3.out' },
    climax.silence_end_s
  );

  // Silently restore 1988 Dossier in Zone C off-screen before Beat 19 full-sheet pull-back
  tl.fromTo(
    '#dead-silence-card',
    { opacity: 1 },
    { opacity: 0, duration: 0.001, ease: 'steps(1)', immediateRender: false },
    b19.start - 0.35
  );
  tl.fromTo(
    '#dossier-desk-card, #dossier-content, #dossier-timeline-svg, .dossier-substrate',
    { opacity: 0 },
    { opacity: 1, duration: 0.001, ease: 'steps(1)', immediateRender: false },
    b19.start - 0.35
  );

  // =========================================================================
  // ZONE F: Beat 20 Closing Thesis Lockup & Source Ledger
  // =========================================================================
  tl.fromTo(
    '#thesis-lockup',
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
    b20.start - 0.65
  );

  tl.fromTo(
    '#thesis-divider',
    { scaleX: 0 },
    { scaleX: 1, duration: 0.50, ease: 'power3.out' },
    b20.start - 0.20
  );

  tl.fromTo(
    '#thesis-hl',
    { scaleX: 0 },
    { scaleX: 1, duration: 0.58, ease: 'power2.out' },
    b20.start + 0.12
  );

  tl.fromTo(
    '#thesis-ledger',
    { opacity: 0 },
    { opacity: 1, duration: 0.45, ease: 'power2.out' },
    b20.start + 0.25
  );
}
