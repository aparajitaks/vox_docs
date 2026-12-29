/**
 * Data Visualization Layers:
 * - Zone D1 (`dotsRoot`): 10x10 (100-dot) Global Oil Matrix + 20% Hormuz Yellow Frame + 20% LNG 10-Segment Bar & Cutouts (Beats 12-14)
 * - Zone E Overlay (`bypassRoot`): Opaque #EFECE4 QMb 03:12-Style Dashed-Leader Table & Unbypassable Deficit Proportion Bar (Beats 17-18)
 *
 * Strictly deterministic HyperFrames + GSAP module:
 * - Zero Math.random(), Date.now(), requestAnimationFrame, setTimeout, fetch()
 * - Only gsap.fromTo() with explicit numeric timeline positions
 * - Only GPU transform / opacity / strokeDashoffset properties
 * - Appends child layers without wiping mount containers (safe coexistence in #zone-e-bypass)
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

function buildOilDotsSvgMarkup() {
  const baseCircles = [];
  const litCircles = [];
  const startX = 860;
  const startY = 144;
  const stepX = 86;
  const stepY = 82;
  const radius = 25;

  for (let row = 0; row < 10; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const idx = row * 10 + col;
      const idStr = String(idx).padStart(2, '0');
      const cx = startX + col * stepX;
      const cy = startY + row * stepY;
      const isHormuz = idx >= 80;
      baseCircles.push(
        `<circle id="oil-dot-${idStr}" data-row="${row}" data-active="${isHormuz ? '1' : '0'}" cx="${cx}" cy="${cy}" r="${radius}" fill="#565656" fill-opacity="0.26" />`
      );
      if (isHormuz) {
        litCircles.push(
          `<circle id="oil-dot-lit-${idStr}" cx="${cx}" cy="${cy}" r="${radius}" fill="#E99E22" stroke="#29231B" stroke-opacity="0.28" stroke-width="1.5" />`
        );
      }
    }
  }
  return baseCircles.join('\n') + '\n' + litCircles.join('\n');
}

function buildLngSegmentsSvgMarkup() {
  const segs = [];
  const startX = 112;
  const y = 696;
  const w = 46;
  const h = 54;
  const gap = 8;
  for (let i = 0; i < 10; i += 1) {
    const x = startX + i * (w + gap);
    const active = i < 2;
    const fill = active ? '#11A0D1' : '#565656';
    const fillOpacity = active ? '0.96' : '0.22';
    segs.push(
      `<rect id="lng-seg-${i}" x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" fill-opacity="${fillOpacity}" />`
    );
  }
  return segs.join('\n');
}

export function mountDataViz({ dotsRoot, bypassRoot }) {
  // 1. ZONE D1: 10x10 Oil Matrix + 20% LNG Add-On (Beats 12-14)
  if (dotsRoot) {
    const zoneD1 = document.createElement('div');
    zoneD1.className = 'zone-layer zone-d1-layer';
    zoneD1.id = 'zone-d1-layer';
    zoneD1.innerHTML = `
      <svg id="svg-oil-dot-grid" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
        <defs>
          <filter id="dv-card-shadow" x="-6%" y="-6%" width="114%" height="118%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#29231B" flood-opacity="0.10" />
          </filter>
        </defs>

        <rect width="1920" height="1080" fill="#EFECE4" />

        <!-- Vertical Axis Rule Continuing Down from Beat 11 Crimson Rule (Spatial Join #4A) -->
        <line id="join4a-axis" x1="740" y1="0" x2="740" y2="1080" stroke="#2D291C" stroke-opacity="0.26" stroke-width="2.5" />

        <!-- Left Editorial Stat Column (Title-Safe x=112 >= 96) -->
        <g id="oil-header-block">
          <text x="112" y="182" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="116" letter-spacing="-2" fill="#29231B" class="tabular-nums">20M</text>
          <text x="112" y="232" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="700" font-size="26" letter-spacing="4" fill="#383838">BARRELS PER DAY</text>
          <text x="112" y="284" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="24" fill="#383838">Each dot = 1% of global daily oil demand</text>
        </g>

        <!-- Beat 13 Vox Yellow 20% Callout -->
        <g id="oil-share-callout">
          <g filter="url(#dv-card-shadow)">
            <rect x="112" y="328" width="468" height="86" fill="#FDF001" />
          </g>
          <text x="136" y="387" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="46" letter-spacing="1.2" fill="#29231B">20% OF EARTH</text>
          <text x="112" y="458" font-family="Georgia, 'Times New Roman', serif" font-size="27" fill="#29231B">One in every five barrels consumed</text>
        </g>

        <line id="oil-lng-divider" x1="112" y1="504" x2="668" y2="504" stroke="#2D291C" stroke-opacity="0.30" stroke-width="1.8" />

        <!-- Beat 14 Paired LNG Metric Sub-Block -->
        <g id="lng-subblock">
          <text x="112" y="554" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="21" letter-spacing="3.5" fill="#0A6E91">LIQUEFIED NATURAL GAS (LNG)</text>
          <text x="112" y="646" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="82" fill="#29231B" class="tabular-nums">20%</text>
          <text x="298" y="614" font-family="Georgia, 'Times New Roman', serif" font-size="25" fill="#383838">of global LNG trade</text>
          <text x="298" y="646" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="21" fill="#383838">Primarily Qatar • Zero alternate route</text>

          <g id="lng-segments-group">
            ${buildLngSegmentsSvgMarkup()}
          </g>
          <rect id="lng-20-frame" x="106" y="690" width="112" height="66" fill="none" stroke="#29231B" stroke-width="3" />
        </g>

        <!-- Right 10x10 Deterministic Orthogonal Matrix (100 Circles #oil-dot-00..99) -->
        <g id="oil-matrix-group">
          ${buildOilDotsSvgMarkup()}
          <rect id="oil-20-frame" x="816" y="762" width="862" height="162" fill="none" stroke="#FDF001" stroke-width="7.5" filter="url(#dv-card-shadow)" />
        </g>

        <text x="1824" y="1034" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="20" fill="#383838" opacity="0.85">Source: U.S. Energy Information Administration (EIA), IEA</text>
      </svg>

      <!-- True-RGBA Engraved Editorial Cutouts -->
      <img id="oil-barrel-img" src="./assets/nb3/oil_barrel_ink.png" alt="Engraved crude oil barrel" />
      <img id="lng-carrier-img" src="./assets/nb3/lng_carrier_ink.png" alt="Engraved LNG carrier ship" />
    `;
    dotsRoot.appendChild(zoneD1);
  }

  // 2. ZONE E OVERLAY: Opaque #EFECE4 Bypass Table & Proportion Deficit Bar (Beats 17-18)
  // Appended cleanly so Beat 16 Arabia Map underneath remains untouched!
  if (bypassRoot) {
    const overlay = document.createElement('div');
    overlay.className = 'zone-layer zone-e-table-overlay';
    overlay.id = 'zone-e-table-overlay';
    overlay.innerHTML = `
      <svg id="svg-bypass-table" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
        <defs>
          <filter id="bypass-card-shadow" x="-6%" y="-6%" width="114%" height="118%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#29231B" flood-opacity="0.10" />
          </filter>
          <clipPath id="clip-row-hormuz"><rect x="140" y="216" width="1640" height="96" /></clipPath>
          <clipPath id="clip-row-pipelines"><rect x="140" y="338" width="1640" height="96" /></clipPath>
          <clipPath id="clip-row-lng"><rect x="140" y="460" width="1640" height="96" /></clipPath>
        </defs>

        <rect width="1920" height="1080" fill="#EFECE4" />

        <!-- Table Header -->
        <g id="bypass-header">
          <text x="160" y="142" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="31" letter-spacing="5" fill="#29231B">DAILY TRANSIT VS. SPARE BYPASS CAPACITY</text>
          <line id="bypass-header-rule" x1="160" y1="172" x2="1760" y2="172" stroke="#2D291C" stroke-width="2.5" />
        </g>

        <!-- 3-Row QMb 03:12-Style Masked Dashed-Leader Table -->
        <g clip-path="url(#clip-row-hormuz)">
          <g id="row-hormuz">
            <text x="160" y="286" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="38" letter-spacing="1.5" fill="#29231B">HORMUZ OIL FLOW</text>
            <line id="leader-hormuz" x1="650" y1="274" x2="1220" y2="274" stroke="#D9C800" stroke-width="5" stroke-dasharray="14 10" />
            <text x="1592" y="288" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="60" fill="#9A5005" class="tabular-nums">~20.0M</text>
            <text x="1614" y="286" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="30" fill="#565656">bbl/d</text>
          </g>
        </g>

        <g clip-path="url(#clip-row-pipelines)">
          <g id="row-pipelines">
            <text x="160" y="408" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="38" letter-spacing="1.5" fill="#29231B">SPARE PIPELINES</text>
            <line id="leader-pipelines" x1="650" y1="396" x2="1175" y2="396" stroke="#D9C800" stroke-width="5" stroke-dasharray="14 10" />
            <text x="1592" y="410" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="60" fill="#0A6E91" class="tabular-nums">~2.6–4.2M</text>
            <text x="1614" y="408" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="30" fill="#565656">bbl/d</text>
          </g>
        </g>

        <g clip-path="url(#clip-row-lng)">
          <g id="row-lng">
            <text x="160" y="530" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="38" letter-spacing="1.5" fill="#CC1A08">QATAR LNG BYPASS</text>
            <line id="leader-lng" x1="650" y1="518" x2="1220" y2="518" stroke="#D9C800" stroke-width="5" stroke-dasharray="14 10" />
            <text x="1592" y="532" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="60" fill="#CC1A08" class="tabular-nums">0.0</text>
            <text x="1614" y="530" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="30" fill="#CC1A08">bypass</text>
          </g>
        </g>

        <!-- Beat 18: Unbypassable Deficit Proportion Bar & Caliper Bracket -->
        <g id="deficit-section">
          <g filter="url(#bypass-card-shadow)">
            <rect id="bar-bypass" x="160" y="636" width="256" height="122" fill="#11A0D1" />
            <rect id="bar-stranded" x="416" y="636" width="1344" height="122" fill="#E17056" />
          </g>
          <text id="bar-bypass-label" x="288" y="711" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="34" fill="#29231B">~16%</text>
          <text id="bar-stranded-label" x="1088" y="711" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="44" letter-spacing="1.5" fill="#29231B">~16M+ BARRELS/DAY STRANDED</text>

          <path id="deficit-bracket" d="M 416,784 L 416,808 L 1760,808 L 1760,784" fill="none" stroke="#CC1A08" stroke-width="4.5" stroke-linecap="square" />
          <text id="deficit-bracket-label" x="1088" y="856" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="34" fill="#CC1A08">Nowhere else to go</text>

          <g id="lng-stranded-strip">
            <rect x="160" y="902" width="1600" height="72" fill="#29231B" />
            <text x="960" y="948" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="800" font-size="28" letter-spacing="3.5" fill="#FDF001">QATAR LNG (20% OF GLOBAL SUPPLY): 100% STRANDED</text>
          </g>
        </g>

        <text x="1760" y="1032" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="20" fill="#383838" opacity="0.85">Source: U.S. EIA / IEA Chokepoint Analysis</text>
      </svg>
    `;
    bypassRoot.appendChild(overlay);
  }
}

export function registerDataVizTimeline(tl, gsap, timings) {
  const b12 = getBeatWindow(timings, 12, 31.0, 34.4);
  const b13 = getBeatWindow(timings, 13, 34.4, 37.6);
  const b14 = getBeatWindow(timings, 14, 37.6, 41.0);
  const b17 = getBeatWindow(timings, 17, 47.8, 51.6);
  const b18 = getBeatWindow(timings, 18, 51.6, 54.8);

  // =========================================================================
  // ZONE D1: Beats 12-14 (10x10 Oil Matrix + 20% Hormuz Frame + 20% LNG Bar)
  // =========================================================================
  tl.fromTo(
    '#oil-header-block',
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out' },
    b12.start + 0.35
  );

  tl.fromTo(
    '#oil-barrel-img',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
    b12.start + 0.45
  );

  // Reveal all 100 dots cleanly row-by-row
  for (let row = 0; row < 10; row += 1) {
    const rowSelectors = [];
    for (let col = 0; col < 10; col += 1) {
      rowSelectors.push(`#oil-dot-${String(row * 10 + col).padStart(2, '0')}`);
    }
    tl.fromTo(
      rowSelectors.join(', '),
      { opacity: 0, scale: 0.78, transformOrigin: '50% 50%' },
      { opacity: 1, scale: 1, duration: 0.36, ease: 'power3.out' },
      b12.start + 0.55 + row * 0.065
    );
  }

  // Beat 13: Bottom 20 Hormuz dots (#oil-dot-lit-80..99) illuminate deterministically
  for (let i = 0; i < 20; i += 1) {
    const idxStr = String(80 + i).padStart(2, '0');
    tl.fromTo(
      `#oil-dot-lit-${idxStr}`,
      { opacity: 0, scale: 0.62, transformOrigin: '50% 50%' },
      { opacity: 1, scale: 1, duration: 0.24, ease: 'power3.out' },
      b13.start + 0.06 + i * 0.04
    );
  }

  // Trace Vox Yellow bounding box (#oil-20-frame) around the 20 illuminated Hormuz dots
  const frameEl = document.getElementById('oil-20-frame');
  const framePerim = frameEl && typeof frameEl.getTotalLength === 'function'
    ? Math.ceil(frameEl.getTotalLength())
    : 2048;
  if (frameEl) {
    frameEl.style.strokeDasharray = `${framePerim}`;
  }

  tl.fromTo(
    '#oil-20-frame',
    { strokeDashoffset: framePerim, opacity: 1 },
    { strokeDashoffset: 0, opacity: 1, duration: 0.72, ease: 'power3.out' },
    b13.start + 0.85
  );

  tl.fromTo(
    '#oil-share-callout',
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
    b13.start + 0.32
  );

  // Beat 14: Paired LNG Metric Block + 10-Segment Bar + Engraved LNG Carrier Cutout
  tl.fromTo(
    '#oil-lng-divider',
    { scaleX: 0, transformOrigin: 'left center' },
    { scaleX: 1, duration: 0.45, ease: 'power3.out' },
    b14.start + 0.04
  );

  tl.fromTo(
    '#lng-subblock',
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
    b14.start + 0.12
  );

  for (let s = 0; s < 10; s += 1) {
    tl.fromTo(
      `#lng-seg-${s}`,
      { scaleY: 0, transformOrigin: '50% 100%' },
      { scaleY: 1, duration: 0.32, ease: 'power3.out' },
      b14.start + 0.35 + s * 0.045
    );
  }

  const lngFrameEl = document.getElementById('lng-20-frame');
  const lngFramePerim = lngFrameEl && typeof lngFrameEl.getTotalLength === 'function'
    ? Math.ceil(lngFrameEl.getTotalLength())
    : 356;
  if (lngFrameEl) {
    lngFrameEl.style.strokeDasharray = `${lngFramePerim}`;
  }
  tl.fromTo(
    '#lng-20-frame',
    { strokeDashoffset: lngFramePerim },
    { strokeDashoffset: 0, duration: 0.42, ease: 'power3.out' },
    b14.start + 0.78
  );

  tl.fromTo(
    '#lng-carrier-img',
    { opacity: 0, x: -24 },
    { opacity: 1, x: 0, duration: 0.72, ease: 'power3.out' },
    b14.start + 0.65
  );

  // =========================================================================
  // ZONE E OVERLAY: Beats 17-18 (Opaque #EFECE4 Table Slide-Up & Proportion Bar)
  // =========================================================================
  tl.fromTo(
    '#zone-e-table-overlay',
    { y: 1080, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.68, ease: 'power3.out' },
    b17.start
  );

  tl.fromTo(
    '#bypass-header-rule',
    { scaleX: 0, transformOrigin: 'left center' },
    { scaleX: 1, duration: 0.48, ease: 'power3.out' },
    b17.start + 0.32
  );

  // 3 masked rows emerge cleanly from invisible baseline (QMb 03:12 grammar)
  const rows = [
    { row: '#row-hormuz', leader: '#leader-hormuz', t: b17.start + 0.45 },
    { row: '#row-pipelines', leader: '#leader-pipelines', t: b17.start + 1.20 },
    { row: '#row-lng', leader: '#leader-lng', t: b17.start + 1.95 },
  ];

  rows.forEach(({ row, leader, t }) => {
    tl.fromTo(
      row,
      { y: 56, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' },
      t
    );
    tl.fromTo(
      leader,
      { scaleX: 0, transformOrigin: 'left center' },
      { scaleX: 1, duration: 0.42, ease: 'power2.out' },
      t + 0.14
    );
  });

  // Beat 18: Proportion Bar + Crimson Caliper Bracket + 100% Stranded Strip
  tl.fromTo(
    '#bar-bypass',
    { scaleX: 0, transformOrigin: 'left center' },
    { scaleX: 1, duration: 0.52, ease: 'power3.out' },
    b18.start + 0.05
  );
  tl.fromTo(
    '#bar-bypass-label',
    { opacity: 0 },
    { opacity: 1, duration: 0.30, ease: 'power2.out' },
    b18.start + 0.35
  );

  tl.fromTo(
    '#bar-stranded',
    { scaleX: 0, transformOrigin: 'left center' },
    { scaleX: 1, duration: 0.72, ease: 'power3.out' },
    b18.start + 0.25
  );
  tl.fromTo(
    '#bar-stranded-label',
    { opacity: 0 },
    { opacity: 1, duration: 0.35, ease: 'power2.out' },
    b18.start + 0.62
  );

  const bracketEl = document.getElementById('deficit-bracket');
  const bracketLen = bracketEl && typeof bracketEl.getTotalLength === 'function'
    ? Math.ceil(bracketEl.getTotalLength())
    : 1400;
  if (bracketEl) {
    bracketEl.style.strokeDasharray = `${bracketLen}`;
  }
  tl.fromTo(
    '#deficit-bracket',
    { strokeDashoffset: bracketLen },
    { strokeDashoffset: 0, duration: 0.55, ease: 'power3.out' },
    b18.start + 0.80
  );
  tl.fromTo(
    '#deficit-bracket-label',
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.40, ease: 'power3.out' },
    b18.start + 1.02
  );

  tl.fromTo(
    '#lng-stranded-strip',
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out' },
    b18.start + 1.35
  );
}
