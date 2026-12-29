# Vox Editorial Documentary Style Bible

Empirical visual, pacing, cartographic, typographic, and sonic specification derived directly from forensic frame-by-frame inspection, FFmpeg scene-cut detection (`select='gt(scene,0.3)'`), pixel-level HEX sampling, audio loudness/silence profiling, and direct audio listening across three canonical Vox explainer documentaries.

## Reference Corpus

| ID | Title | Channel / Year | Duration | Format | Chapters |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`iRYZjOuUnlU`** | *The Israel-Palestine conflict: a brief, simple history* | Vox (2016-01-20) | `10:19` (`618.7s`) | `1920×1080` @ `23.976 fps` (`24000/1001`) | 7 |
| **`TPpoJGYlW54`** | *How wildlife trade is linked to coronavirus* | Vox / Atlas (2020-03-06) | `08:48` (`528.2s`) | `1920×1080` @ `23.976 fps` (`24000/1001`) | 6 |
| **`QMbHLF_zwjs`** | *Why no aquarium has a great white shark* | Vox (2016-07-08) | `05:54` (`353.8s`) | `1920×1080` @ `23.976 fps` (`24000/1001`) | 5 |

> **Baseline Frame Rate Lock:** All three documentaries are mastered at **`23.976 fps` (`24000/1001`)** in `1920×1080` (`16:9`). Every motion cadence, 5-frame strobe burst (`0.208s`), and camera glide inherits cinema-documentary 24p motion weight — never 60fps soap-opera smoothness.

---

## 1. Exact Measured Cut Cadence (`select='gt(scene,0.3)'`)

Scene-cut timestamps were measured with FFmpeg's exact filter `-vf "select='gt(scene,0.3)',showinfo"`, with a secondary diagnostic pass at `gt(scene,0.18)` to quantify subtler on-paper graphic transitions that stay below the hard-cut `0.3` threshold.

### 1.1 Corpus Summary Table

| Metric | `iRYZjOuUnlU` (Israel-Palestine) | `TPpoJGYlW54` (Wildlife & COVID) | `QMbHLF_zwjs` (Great White Shark) |
| :--- | :---: | :---: | :---: |
| **Duration** | `618.72s` (`10:19`) | `528.21s` (`08:48`) | `353.80s` (`05:54`) |
| **Total Cuts (`scene > 0.3`)** | **42 cuts** (43 shots) | **81 cuts** (82 shots) | **48 cuts** (49 shots) |
| **Overall Cuts / Min (`>0.3`)** | **4.07 cuts/min** | **9.20 cuts/min** | **8.14 cuts/min** |
| **Mean Shot Duration** | `14.39s` | `6.44s` | `7.22s` |
| **Median Shot Duration** | **`0.29s`** *(bimodal — see note)* | **`4.07s`** | **`5.59s`** |
| **Interquartile Range (P25 – P75)** | `0.21s – 12.63s` | `1.75s – 6.36s` | `3.04s – 8.09s` |
| **P10 / P90 Shot Duration** | `0.21s / 60.78s` | `1.30s / 15.38s` | `2.08s / 16.28s` |
| **Shortest / Longest Shot** | `0.208s` / `115.32s` | `0.041s`* / `33.33s` | `0.751s` / `24.94s` |
| **Diagnostic `scene > 0.18` Cuts/Min** | `6.59 cuts/min` (`68` cuts) | `13.29 cuts/min` (`117` cuts) | `12.04 cuts/min` (`71` cuts) |

*\*Note on `TPpoJGYlW54` min shot `0.041s` (`04:57.09–04:57.13`): single-frame flash artifact inside an archival footage transition; true shortest editorial cut is `0.42s` (`03:36.7`) and shortest rhythmic montage cuts are `1.00–1.08s`.*

### 1.2 Shot Duration Distribution (`scene > 0.3`)

| Shot Length Bucket | `iRYZjOuUnlU` | `TPpoJGYlW54` | `QMbHLF_zwjs` | Editorial Meaning |
| :--- | :---: | :---: | :---: | :--- |
| **`< 1.0s`** | **27** (`62.8%`) | 2 (`2.4%`) | 1 (`2.0%`) | Locked 5–6 frame archival photo bursts (`iRYZjOuUnlU`) |
| **`1.0s – 2.0s`** | 2 (`4.7%`) | **24** (`29.3%`) | 4 (`8.2%`) | Archival B-roll / evidence montage beats (`TPpoJGYlW54`) |
| **`2.0s – 4.0s`** | 1 (`2.3%`) | 12 (`14.6%`) | **15** (`30.6%`) | Standard visual illustration & news clipping beat |
| **`4.0s – 8.0s`** | 1 (`2.3%`) | **27** (`32.9%`) | **16** (`32.7%`) | Core Vox explanatory shot length (1 complete clause/idea) |
| **`8.0s – 15.0s`** | 2 (`4.7%`) | 8 (`9.8%`) | 6 (`12.2%`) | Extended diagram builds, map zooms, & expert soundbites |
| **`>= 15.0s`** | **10** (`23.3%` — **93% of runtime!**) | 9 (`11.0%`) | 7 (`14.3%`) | Continuous spatial paper/map canvases & single-plane explains |

### 1.3 Forensic Findings: Where Vox Holds Still vs. Where Vox Cuts Fast

All three films obey a strict **cognitive-load pacing law**: Vox slows hard cutting to near-zero whenever the viewer must parse geography, causal diagrams, or printed text, and accelerates into crisp rhythmic hard cuts only when conveying *scale, chaos, urgency, or archival multiplicity*.

#### A. `iRYZjOuUnlU` — Extreme Bimodal Architecture (Continuous Tabletop vs. 5-Frame Shutter Bursts)
- **Why the median is `0.29s` while cuts/min is `4.07`:** `27` of `42` cuts are concentrated into **two deliberate high-speed archival photo bursts**, while **~93% of the film's 10-minute runtime** unfolds inside **10 continuous shots lasting `17.7s` to `115.3s`** on a single physical tabletop/map canvas.
- **Where it holds still (0–2 cuts/min):**
  - `00:00.0 – 01:06.3` (**`66.3s`**, 0 cuts): Opening desk glide, 1900 Ottoman/Palestine map, nationalism & Zionism archival paper stack.
  - `01:24.4 – 03:19.7` (**`115.3s`**, 0 hard cuts): British Mandate map → UN Partition Proposal 1947 → 1948 War & refugee arrows — all connected by eased camera glides across one tabletop workspace.
  - `04:51.7 – 06:19.5` (**`87.8s`**) & `06:19.5 – 07:27.6` (**`68.2s`**) & `07:32.8 – 08:38.4` (**`65.6s`**): West Bank settlement dots (`05:29`), Oslo Accords paper card (`07:14`), Second Intifada parchment timeline (`08:19`).
- **Where it cuts fast (36–76 cuts/min in 15s windows; up to ~288 cuts/min burst rate):**
  - **1948 displacement burst (`03:19.7 – 03:21.6`)**: 8 cuts in `1.9s` (`0.25–0.33s` per B&W archival refugee still; peak 15s window = `36 cuts/min`).
  - **Gaza wars burst (`09:19.9 – 09:23.3`)**: **17 consecutive cuts locked to an exact 5-frame cadence (`0.208s` / `0.209s` per still at 23.976fps; peak 15s window = `76 cuts/min`)** flashing rockets, smoke plumes, tunnels, fighters, rubble, and grieving families (`refs/sheets/motion_study_02_strobe_and_builds.jpg`).

#### B. `TPpoJGYlW54` — Modern Vox Atlas Hybrid (4.07s Median, Chapter-Scaled Rhythm)
- **Where it holds still (0–4 cuts/min, `18–33s` holds):**
  - `00:12.5 – 00:45.0` (**`32.5s`**): Continuous Vox Atlas map zoom into Wuhan + Huanan Market satellite inset + 41-patient data-dot grid (`00:44.5`).
  - `01:33.3 – 02:05.8` (**`32.4s`**): Warm archival paper zoonotic spillover diagram (`INFLUENZA` / `COVID-19` circular host chains, `01:54`).
  - `05:08.6 – 05:41.9` (**`33.3s`**): Complete archival paper system diagram (`CHINESE GOVERNMENT → WILDLIFE FARMING INDUSTRY → WET MARKETS`, `05:25`) building cleanly right up to the SARS dead-silence climax drop (`05:41.4`).
  - `08:16.0 – 08:48.2` (**`32.2s`**): Calm end-card & Netflix *Explained* promo hold.
- **Where it cuts fast (`20–32 cuts/min` in 15s windows; `1.0–1.5s` rhythmic shots):**
  - **Wet-market chaos & live wildlife montage (`02:25 – 02:40`, `32 cuts/min`)**: 8 rapid documentary cuts (`1.08–1.92s` each) illustrating cramped live-animal cages and zoonotic spillover conditions.
  - **1970s China famine & collapse (`03:25 – 03:40`, `28 cuts/min`)**: 7 archival historical clips (`1.00–1.67s`) establishing historical urgency.
  - **1980s private farming boom (`04:00 – 04:15`, `24 cuts/min`)**: 5 locked `~1.08–1.29s` archival farm clips (`04:12.0, 04:13.0, 04:14.1, 04:15.3, 04:16.5`) accelerating into the 1988 policy pivot.

#### C. `QMbHLF_zwjs` — Science Explainer Cadence (5.59s Median, Measured & Conversational)
- **Where it holds still (`15–25s` holds):**
  - `00:30.2 – 00:55.1` (**`24.9s`**): Dimmed newspaper spotlight (`00:32`) → dark charcoal serif pull-quote (`00:42`) — viewer is reading complex quoted prose, so cutting halts completely.
  - `01:17.2 – 01:37.5` (**`20.3s`**) & `01:59.8 – 02:19.8` (**`20.0s`**): Tank engineering diagram (`01:22`, `01:32`) and California coastal migration map (`02:12`).
  - `03:58.7 – 04:18.4` (**`19.7s`**): Cross-section oceanic zone diagram (`pelagic / littoral / benthic`, `03:52`) + open-ocean footage.
- **Where it cuts fast (`16–20 cuts/min` in 15s windows; `1.3–2.3s` shots):**
  - **Opening news-clipping hook (`00:10 – 00:25`, `20 cuts/min`)**: 5 rapid archival clips & newspaper headlines (`1.33–2.17s`) establishing the historical failure pattern.
  - **Shark breathing & transport logistics (`02:35 – 02:50`, `20 cuts/min`)**: 5 tight operational B-roll cuts (`2.21–3.42s`) showing nets, slings, and transport tanks in action.

### 1.4 Production Target Cadence for Our Project

- **Standard editorial average:** `6.0 – 9.0 cuts/min` overall, with a **median shot length of `4.0 – 5.6s`** for mixed B-roll + graphics, OR `3.5 – 5.0 cuts/min` if using continuous tabletop spatial joins.
- **Minimum readable hold for graphic/map/quote cards:** **`>= 4.5s`** for single-point callouts; **`12 – 32s`** continuous single-canvas builds for layered causal/cartographic diagrams.
- **Permitted fast-cut bursts (use at most 1–2× per video):**
  - *Documentary evidence montage:* `1.0 – 1.5s` per shot (`24–32 cuts/min` for 8–15s).
  - *Archival still strobe burst:* exact **5 frames (`0.208s` at 24fps)** for `2.0 – 3.5s` max, strictly paired with mechanical camera-shutter Foley.

---

## 2. Editorial Restraint Rules

Verified visually across `refs/sheets/motion_study_01_sweeps_and_joins.jpg` and `refs/sheets/motion_study_02_strobe_and_builds.jpg`. Vox's signature authority comes from **treating digital motion graphics like physical print journalism under an overhead animation rostrum camera**.

### 2.1 Hard Prohibitions (ZERO Tolerance)

1. **ZERO bouncy springs or elastic overshoot:** No spring physics, no `scale(0 → 1.08 → 1.0)` pop-ins, no rubbery overshoot on text, arrows, dots, or cards. Every element decelerates monotonically into its resting pixel and stops dead.
2. **ZERO cheap dissolves or broadcast wipes:** No cross-dissolves between graphic scenes, no dip-to-black crutches between sentences, no clock wipes, iris wipes, or glitch/RGB-split transitions.
3. **ZERO gimmicky 3D zoom-throughs or whip-pan blur:** No camera flying *through* letters or through an eyeball/keyhole, no artificial radial/directional motion-blur swish-pans, no hyperactive kinetic-typography camera spins.
4. **ZERO glossy SaaS / tech-startup UI tropes:** No rounded glassmorphism cards, no neon glow bloom, no heavy soft drop shadows (paper-on-desk shadows are subtle, tight, directional contact shadows only), no animated gradient meshes.
5. **ZERO unmotivated idle motion:** Once a diagram or pull-quote settles for reading, it holds rock-still (or executes an imperceptible `1–2%` documentary Ken Burns drift on archival photographs only).

### 2.2 Sanctioned Motion & Transition Grammar

| Technique | Verified Reference | Exact Physical Mechanic | Recommended Curve & Timing |
| :--- | :--- | :--- | :--- |
| **Hard Cut on Beat** | `TPpoJGYlW54` (`02:25–02:40`), `QMbHLF_zwjs` (`00:19–00:24`) | Clean 1-frame cut synchronized to a clause boundary, breath, or percussion transient. | Instant (`0f` blend). |
| **Physical Paper Spatial Join** | `iRYZjOuUnlU` (`03:53.0 → 03:57.5`) | Full-bleed map pulls back into a paper-framed print on a continuous wood desk, then camera glides laterally rightward onto an adjacent archival clipboard (`Camp David Accords`). Two scenes coexist physically on one 2D plane. | Ease-in-out cubic/quart (`cubic-bezier(0.65, 0, 0.35, 1)`), `1.2 – 2.2s`, zero overshoot. |
| **Clean Eased Camera Glide / Scale Pull-Back** | `TPpoJGYlW54` (`07:28 → 07:39`), `iRYZjOuUnlU` (`00:00 → 01:06`) | Smooth 2D pan or continuous zoom-out across an infinite archival paper or cartographic plane to reveal comparative scale (e.g., shrinking a diagram into a 3% slice of China's 1.4B population circle). | Quintic/quartic ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`), `1.5 – 3.5s`. |
| **Masked Slide-In / Wipe Reveal** | `QMbHLF_zwjs` (`03:07.5 → 03:13.0`) | Tabular rows or labels emerge cleanly from behind an invisible straight baseline/mask edge, decelerating to a dead stop. | Ease-out cubic (`cubic-bezier(0.22, 1, 0.36, 1)`), `0.35 – 0.55s`, `0.08–0.15s` row stagger. |
| **Sequential Marker Highlight Sweep** | `QMbHLF_zwjs` (`00:11.4 → 00:13.0`), `TPpoJGYlW54` (`04:29.2 → 04:31.8`) | Straight left-to-right mask reveal in `Multiply` blend mode over ink typography; line 1 completes before line 2 sweeps. | Ease-out quad/cubic, `0.45 – 0.85s` per line, zero wobble. |
| **Subtle 2.5D Printed Document Tilt** | `TPpoJGYlW54` (`04:28.0 → 04:31.8`) | Scanned statute/article pitched gently (`~2–4°`) with shallow top/bottom optical DOF blur while panning slowly down to the highlighted clause. | Slow linear/eased vertical scroll (`~40–70 px/s`). |
| **Locked 5-Frame Archival Strobe** | `iRYZjOuUnlU` (`09:19.95 → 09:23.31`) | Exact 5-frame (`0.208s` @ 24fps) hard cuts across distinct archival still photos, locked 1:1 to mechanical camera-shutter clicks. | Exact `5f` (`0.208s`) per still; never mixed with dissolves. |

---

## 3. Exact Sampled HEX Palette

Every HEX value below was programmatically sampled (median interior RGB, avoiding anti-aliased edges) from extracted `1920×1080` PNG hero frames and visually verified on [`refs/sheets/sampled_palette_swatches.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/sampled_palette_swatches.jpg).

### 3.1 Archival Paper, Card & Tabletop Grounds

| Token / Role | Sampled HEX | RGB | Verified Frame Provenance | Editorial Use |
| :--- | :---: | :--- | :--- | :--- |
| **Primary Warm Archival Paper** | **`#FDF6DD`** | `253, 246, 221` | `TPpoJGYlW54 @ 05:25` (`n=6400`) | Infinite diagram & node-tree canvas (Vox Atlas) |
| **Warm Cream Scale Canvas** | **`#FCF5DB`** | `252, 245, 219` | `TPpoJGYlW54 @ 07:39` (`n=6400`) | Wide-angle infinite paper pull-back ground |
| **Harmonized Archival Paper Target** | **`#EFECE4`** | `239, 236, 228` | *Midpoint between `#E6D9C5`/`#FDF6DD`/`#EFEFEF`* | Recommended unified master warm paper ground (low glare, broadcast safe) |
| **Natural-History Engraving Paper** | **`#E6D9C5`** | `230, 217, 197` | `QMbHLF_zwjs @ 01:12` (`n=6400`) | Vintage scientific plates & waveform backdrops |
| **Aged Manila Folder Card** | **`#E4D4AC`** | `228, 212, 172` | `iRYZjOuUnlU @ 07:14` (`n=6400`) | Archival policy/treaty dossier cards (`Oslo Accords`) |
| **Vintage Parchment Map Land** | **`#DDC994`** | `221, 201, 148` | `iRYZjOuUnlU @ 08:58` (`n=6400`) | Aged historical/regional paper map surfaces |
| **Clean Newsprint Stock** | **`#E6E6E6`** | `230, 230, 230` | `QMbHLF_zwjs @ 00:12` (`n=6400`) | Scanned historical newspaper clippings |
| **Legal Statute Paper Stock** | **`#ECECEC`** | `236, 236, 236` | `TPpoJGYlW54 @ 04:52` (`n=2400`) | Scanned legislation & government PDFs |
| **Clean Data-Chart Off-White** | **`#EFEFEF`** | `239, 239, 239` | `QMbHLF_zwjs @ 03:12` (`n=6400`) | High-legibility tabular data timelines |
| **Walnut Tabletop Desk (Lit / Shadow)** | **`#8B5029`** / **`#2C2723`** | `139, 80, 41` / `44, 39, 35` | `iRYZjOuUnlU @ 03:57` (`n=21932` / `1419`) | Physical desk substrate uniting adjacent paper artifacts |

### 3.2 Ink Charcoal & Dark Editorial Grounds

| Token / Role | Sampled HEX | RGB | Verified Frame Provenance | Editorial Use |
| :--- | :---: | :--- | :--- | :--- |
| **Deep Pull-Quote Charcoal** | **`#141414`** | `20, 20, 20` | `QMbHLF_zwjs @ 00:42` (`n=6400`) | Full-bleed dark editorial pull-quote canvas |
| **Lower-Third Pill Charcoal** | **`#1C1C1C`** | `28, 28, 28` | `QMbHLF_zwjs @ 01:12` (`n=547`) | High-contrast rectangular pill bars behind speaker names |
| **Dark Bar-Chart Matte Ground** | **`#1E1E1E`** | `30, 30, 30` | `TPpoJGYlW54 @ 06:21` (`n=6400`) | Dark-mode economic/statistical bar charts |
| **Data-Dot Grid Slate Ground** | **`#2F2F2F`** | `47, 47, 47` | `TPpoJGYlW54 @ 00:44.5` (`n=6400`) | Matte dark slate behind icon matrices & satellite insets |
| **Primary Headline Ink Charcoal** | **`#29231B`** | `41, 35, 27` | `iRYZjOuUnlU @ 07:14` (`n=2689`) | Warm charcoal-sepia display headlines on archival paper |
| **Diagram Hairline Connector Ink** | **`#2D291C`** | `45, 41, 28` | `TPpoJGYlW54 @ 05:25` (`n=505`) | Thin `1–1.5px` flow arrows, ring borders, and brackets on cream paper |
| **Fine Body-Copy Ink** | **`#383838`** | `56, 56, 56` | `TPpoJGYlW54 @ 04:52` (`n=4195`) | Dense legal/newsprint body paragraphs (never harsh `#000000`) |
| **Pull-Quote Off-White Ink** | **`#D9D9D9`** | `217, 217, 217` | `QMbHLF_zwjs @ 00:42` (`n=5967`) | Crisp low-glare serif copy on `#141414` charcoal |

### 3.3 Vox Yellow, Red & Editorial Highlight Accents

| Token / Role | Sampled HEX | RGB | Verified Frame Provenance | Editorial Use |
| :--- | :---: | :--- | :--- | :--- |
| **Vox Brand Yellow (Newspaper Sweep)** | **`#E5DA00`** | `229, 218, 0` | `QMbHLF_zwjs @ 00:12` (`n=74369`) | Signature yellow highlighter over newsprint (Multiply look) |
| **Vox Vivid Yellow (Headline Bar)** | **`#FDF001`** | `253, 240, 1` | `iRYZjOuUnlU @ 05:29` (`n=10079`) | Solid yellow marker strip behind bold dark sans headers |
| **Web-Article Highlighter Yellow** | **`#FBF000`** | `251, 240, 0` | `QMbHLF_zwjs @ 03:22` (`n=56137`) | Bright pull-out sweep over blurred digital articles |
| **Translucent Statute Yellow** | **`#D4D383`** | `212, 211, 131` | `TPpoJGYlW54 @ 04:52` (`n=1778`) | Restrained translucent marker wash on printed legislation |
| **Timeline Dashed-Leader Yellow** | **`#F5F222`** | `245, 242, 34` | `QMbHLF_zwjs @ 03:12` (`n=3010`) | Dotted/dashed horizontal eye-guide lines on light paper |
| **Vox Atlas Coral-Terracotta** | **`#E17056`** | `225, 112, 86` | `TPpoJGYlW54 @ 00:02` (`n=14150`) | Primary focal-country highlight on matte dark Atlas maps |
| **Editorial Crimson Alert** | **`#DE1F10`** | `222, 31, 16` | `QMbHLF_zwjs @ 01:52` (`n=5732`) | High-priority danger dots, species icons, & red warning accents |
| **Data-Chart Amber-Orange** | **`#E48814`** | `228, 136, 20` | `TPpoJGYlW54 @ 06:21` (`n=20939`) | Single-series active bar on dark-mode charts |
| **Active Data-Dot Amber** | **`#E99E22`** | `233, 158, 34` | `TPpoJGYlW54 @ 00:44.5` (`n=8141`) | Highlighted subset icons (`27/41` patients) & satellite pointer arrow |
| **Timeline Data Orange** | **`#F08F20`** | `240, 143, 32` | `QMbHLF_zwjs @ 03:12` (`n=1776`) | Right-column quantitative values (`198`, `137`, `152`) |
| **Editorial Cyan-Teal** | **`#58ABC0`** / **`#11A0D1`** | `88, 171, 192` / `17, 160, 209` | `QMbHLF_zwjs @ 00:42` & `03:12` | Secondary contrasting inline highlight & left-column year labels (`#68C8DF` for light unit suffixes) |
| **Geopolitical Olive-Green** | **`#339200`** | `51, 146, 0` | `iRYZjOuUnlU @ 07:14` (`n=4063`) | Secondary territory/treaty highlight (`Oslo Accords`, Palestinian areas) |

### 3.4 Muted Map Water, Landmass & Coastline Strokes

| Token / Role | Sampled HEX | RGB | Verified Frame Provenance | Editorial Use |
| :--- | :---: | :--- | :--- | :--- |
| **Atlas Matte Slate Ocean (Dark)** | **`#292929`** | `41, 41, 41` | `TPpoJGYlW54 @ 00:02` (`n=10000`) | Dark-mode Vox Atlas geopolitical ocean ground |
| **Atlas Neutral Landmass Gray** | **`#787878`** | `120, 120, 120` | `TPpoJGYlW54 @ 00:02` (`n=10000`) | Desaturated mid-gray non-focus continents |
| **Atlas Choropleth Mustard-Ochre** | **`#C28242`** | `194, 130, 66` | `TPpoJGYlW54 @ 01:20` (`n=22115`) | Warm muted choropleth fill for multi-country spread |
| **Muted Archival Map Water** | **`#77A7D3`** | `119, 167, 211` | `iRYZjOuUnlU @ 08:58` (`n=6400`) | Powdery slate-blue ocean paired with `#DDC994` parchment land |
| **Flat Coastal Science Ocean** | **`#0084BD`** | `0, 132, 189` | `QMbHLF_zwjs @ 02:12` (`n=10000`) | Matte cerulean water for marine/science maps |
| **Flat Graphite Landmass** | **`#595959`** | `89, 89, 89` | `QMbHLF_zwjs @ 02:12` (`n=10000`) | Neutral graphite land contrasting `#0084BD` water |
| **Geopolitical Accent Cobalt** | **`#0F65DD`** | `15, 101, 221` | `iRYZjOuUnlU @ 05:29` (`n=3341`) | Clean cobalt territorial fill on dark regional maps |
| **Dark Neighbor State Umber** | **`#2C2722`** | `44, 39, 34` | `iRYZjOuUnlU @ 05:29` (`n=6400`) | Low-contrast surrounding states pushing focus onto center map |
| **Parchment Coastline Stroke** | **`#7E7D60`** | `126, 125, 96` | `iRYZjOuUnlU @ 08:58` (`n=432`) | Delicate `1–1.5px` muted olive-taupe coastal border on paper maps |
| **Parchment Demarcation Red** | **`#CC1A08`** | `204, 26, 8` | `iRYZjOuUnlU @ 08:58` (`n=1192`) | Crisp `2px` border stroke marking disputed/focal boundaries |
| **Dark-Map Coastline / Leader White** | **`#FCFCFA`** | `252, 252, 250` | `iRYZjOuUnlU @ 03:05` (`n=2381`) | Crisp `1.5–2px` off-white coastlines and curved migration arrows |
| **Gridline & Inactive Dot Gray** | **`#565656`** | `86, 86, 86` | `TPpoJGYlW54 @ 00:44.5` (`n=125`) | Subtle `1px` chart gridlines and unselected (`14/41`) icons |

> **Chromatic Restraint Rule:** At least **75–85% of every frame** remains neutral (warm archival paper `#EFECE4`/`#FDF6DD`, matte slate `#1E1E1E`/`#292929`, or desaturated map gray `#787878`). Never activate more than **1 primary + 1 secondary chromatic accent** simultaneously on a single canvas (e.g., Vox Yellow `#E5DA00` + Ink Charcoal `#29231B`, or Atlas Coral `#E17056` + Slate `#292929`).

---

## 4. Typography & Layout Grammar

Verified directly from [`refs/sheets/editorial_heroes_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/editorial_heroes_01.jpg) and [`refs/sheets/editorial_heroes_02.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/editorial_heroes_02.jpg).

### 4.1 Typeface Pairing System (Serif Authority vs. Grotesque Precision)

Vox operates on a strict **two-voice typographic hierarchy** rooted in its print-editorial heritage (*Harriet* + *Balto* / *DIN Condensed*):

| Role | Visual Family & Equivalent Pairing | Case & Weight | Tracking / Leading | Observed Exemplars |
| :--- | :--- | :--- | :--- | :--- |
| **Editorial Pull-Quotes & Archival Headlines** | High-contrast transitional/modern serif (**Harriet Display / Harriet Text / Georgia / Playfair / Source Serif 4**) | Sentence case (quotes), Bold/Semibold (`600–700`); Italic for sub-regions & dates (`(1978)`, *Syria*, *Jordan*) | Tight display tracking (`-0.01em` to `0`); generous leading (`1.30–1.40×`) | `QMbHLF_zwjs @ 00:42` pull-quote; `QMbHLF_zwjs @ 00:12` newsprint headline; `iRYZjOuUnlU @ 03:57` `(1978)` italic date; `iRYZjOuUnlU @ 03:44` italic neighbor sub-labels |
| **Map Labels, Diagrams, Charts & Categories** | Clean grotesque or condensed neo-grotesque sans (**Balto / DIN Condensed / Franklin Gothic / Inter / Helvetica Neue Condensed Bold**) | **ALL CAPS** for regions, system nodes, and chart titles (`CALIFORNIA`, `WEST BANK`, `CHINESE GOVERNMENT`, `WET MARKETS`, `HUANAN MARKET`); Bold (`700`) | Wide tracking on regions (`+0.08em` to `+0.18em`, e.g., `G A Z A`, `PALESTINIAN AUTHORITY`); compact (`+0.02em`) on stacked headers | `TPpoJGYlW54 @ 00:44.5`, `05:25`, `06:21`; `iRYZjOuUnlU @ 05:29`, `07:14`, `08:58`; `QMbHLF_zwjs @ 02:12` |
| **Data Numerals & Timelines** | Bold tabular sans-serif (lining tabular figures `font-variant-numeric: tabular-nums`) | Bold (`700`) for values (`2004`, `198`, `3,127`, `280,000`), Regular (`400`) for units (`days`) | Tight/zero tracking; strict vertical column alignment | `QMbHLF_zwjs @ 03:12`; `TPpoJGYlW54 @ 01:20`; `iRYZjOuUnlU @ 03:05` |
| **Speaker Lower-Thirds & Source Citations** | Clean neutral grotesque sans (**Balto / Inter / Helvetica Neue Medium**) | Sentence case, Medium/Bold (`500–600`) for speaker pills; Regular (`400`) small `14–18px` @ 1080p for sources | Neutral tracking (`0`); tight box padding (`6–8px` vertical, `12–14px` horizontal) | `QMbHLF_zwjs @ 01:12` (`Jon Hoech`); `TPpoJGYlW54 @ 00:44.5` (`Huang et al., 2020`); `TPpoJGYlW54 @ 06:21` (`Li, 2009 | Trading Economics`) |

### 4.2 Newspaper & Legal-Document Highlight Marker Sweeps

Observed across all three documentaries (`QMb @ 00:12`, `QMb @ 03:22`, `TPp @ 04:30`, `TPp @ 04:52`, `iRY @ 05:29`, `iRY @ 07:14`):
1. **Context isolation first:** Surrounding body copy is either **Gaussian-blurred** (`QMb @ 03:22` SFGATE clipping, ~4–6px blur on non-quoted lines while keeping the masthead `SFGATE` sharp) or **darkened by a 40–50% charcoal spotlight scrim** (`QMb @ 00:32` newspaper clipping), or **softly DOF-defocused** at top/bottom margins (`TPp @ 04:30`).
2. **Blend & geometry:** Highlighter bar is a **crisp horizontal rectangle** (zero cheesy rough-brush wobble unless specifically mimicking ink-on-parchment), height `1.05–1.15×` cap-height, extending `4–8px` horizontally past the first/last glyph, rendered in **`Multiply` blend mode** so dark ink text sits razor-sharp on top of `#E5DA00` / `#FBF000` / `#D4D383`.
3. **Sequential sweep cadence:** Multi-line highlights sweep **strictly line-by-line left-to-right** (Line 1 completes `0%→100%` before Line 2 starts; `~0.45–0.85s` per line), timed directly to the narrator speaking those exact words.

### 4.3 Callout Leader Lines & Pointer Grammar

Observed in `iRY @ 03:05`, `iRY @ 03:44`, `TPp @ 00:44.5`, `TPp @ 05:25`, `QMb @ 03:12`, `QMb @ 05:42`:
- **Stroke weight:** Hairline precision — **`1.5px – 2.5px`** at 1080p (`#2D291C` on archival paper; `#FCFCFA` or `#E99E22` on dark slate maps). Never thick cartoonish arrows (`>= 6px`).
- **Geometry:**
  - *Cartographic labels:* Clean straight horizontal pointer (`—>`) or subtle single-arc quadratic Bezier curve with a small crisp open-V or tiny filled triangular arrowhead (`6–8px`).
  - *Tabular eye-guides (`QMb @ 03:12`):* Fine dashed horizontal connector (`6px dash / 4px gap`, `2px` stroke in `#F5F222`) linking left-column years directly to right-column values.
  - *System diagrams (`TPp @ 03:45`, `05:25`):* Hairline `1px` circular containment rings (`#2D291C` @ 30–50% opacity) paired with slender straight connector arrows (`#2D291C`) between institutional/biological nodes.
  - *Anchor terminals:* Small solid circular pins (`8–12px` diameter, e.g., `#DE1F10` for `Malibu` in `QMb @ 02:12` or `#FCFCFA` for `Wuhan` in `TPp @ 00:02`) — zero pulsating sonar rings unless deliberately synced to a beat.

### 4.4 Data-Dot Grids, Charts & Metadata Layout

1. **Icon / Data-Dot Matrix (`TPp @ 00:44.5`):**
   - Split-frame asymmetric 16:9 layout: bold centered ALL-CAPS title in top safe zone (`HUANAN MARKET / WUHAN, CHINA`), contextual satellite inset on the left (~38% width) linked by a single thin horizontal amber leader arrow to a **clean orthogonal `7×6` matrix of 41 minimalist human silhouettes** on the right (~35% width): `27` active (`#E99E22`) vs. `14` inactive (`#565656`), anchored by a tiny right-aligned citation (`Huang et al., 2020`).
2. **Spatial Dot-Density Map (`iRY @ 05:29`):**
   - Left margin holds an uncluttered vertical legend on pure white/cream space (Vox yellow-highlighted header `JEWISH SETTLEMENTS` + compact circular bullet items `• Religious`); right 65% holds the map populated with crisp `4–6px` dotted settlement markers with subtle `1px` halo rings.
3. **Minimal Dark-Mode Bar Chart (`TPp @ 06:21`):**
   - Generous margins (`~15%` left/right, `12%` top/bottom) on `#1E1E1E`. Ultra-faint `1px` horizontal gridlines (`#565656` @ ~35% opacity), zero vertical gridlines, zero 3D bevels, zero chart junk, single focal data bar in `#E48814`, crisp left-aligned source line directly beneath the title (`Li, 2009 | Trading Economics`).
4. **Lower-Third Speaker Pills & Corner Attribution:**
   - *Speaker lower-third (`QMb @ 01:12`):* Left-aligned at `x ≈ 8%`, `y ≈ 68–76%`; **two separate tight `#1C1C1C` rectangular bars** stacked vertically with a `6px` gap — line 1: `Name, role`; line 2: `Institution`. Crisp white grotesque sans.
   - *Source attribution (`QMb` archival shots):* Pinned in the **top-left safe corner (`x ≈ 3–4%`, `y ≈ 4–5%`)** inside a small semi-opaque dark slate tag (`~65%` opacity) — never crowding the bottom subtitle zone.
   - *Archival timestamp stamp (`TPp @ 00:52`):* Top-left bold year (`2003`) preceded by a tiny solid accent square (`6×6px`) with compact subtitle directly underneath (`SARS outbreak`).
   - *Channel watermark:* Subtle translucent `Vox` serif-italic bug pinned top-right (`~40%` opacity).

---

## 5. Audio Grammar

Measured via EBU R128 loudness profiling, FFmpeg `silencedetect` (`-45 dB` and `-38 dB`), 50ms PCM RMS energy drop detection, human-authored + word-level `.vtt` transcript analysis, and direct audio listening across all three documentaries.

### 5.1 Measured VO Pacing (WPM) & Broadcast Loudness

| Metric | `iRYZjOuUnlU` (Israel-Palestine) | `TPpoJGYlW54` (Wildlife & COVID) | `QMbHLF_zwjs` (Great White Shark) | Vox Standard Target |
| :--- | :---: | :---: | :---: | :---: |
| **Total Spoken Words (Film-Wide)** | `1,604` (manual) / `1,603` (auto) | `1,331` (total w/ guest) / `1,090` (narrator-only*) | `1,010` (manual) / `991` (auto) | — |
| **Film-Wide Overall WPM** | **`155.5 WPM`** | **`151.2 WPM`** *(total)* | **`171.3 WPM`** | **`150 – 170 WPM`** |
| **Active Narrator Delivery WPM** | **`171.0 WPM`** (`562.7s` active) | **`169.7 WPM`** (`385.4s` active narrator) | **`180.6 WPM`** (`335.5s` active) | **`168 – 180 WPM`** |
| **Per-Minute WPM Range (Body)** | `136.8 – 181.4 WPM` | `117.2 – 160.0 WPM` *(incl. guest breaks)* | `162.4 – 187.0 WPM` | Fast opener (`165–180`), deliberate mid-climax (`140–155`) |
| **Integrated Loudness (EBU R128)** | **`-18.6 LUFS`** | **`-19.0 LUFS`** | **`-19.4 LUFS`** | **`-18.5` to `-19.5 LUFS`** (or `-16 LUFS` modern web master) |
| **Loudness Range (LRA)** | **`5.2 LU`** (`-21.9` to `-16.7`) | **`7.8 LU`** (`-22.7` to `-14.9`) | **`5.0 LU`** (`-22.4` to `-17.4`) | **`5.0 – 7.8 LU`** (controlled dynamic breath) |
| **True Peak** | `-0.6 dBFS` | `+0.1 dBFS` | `-0.7 dBFS` | **`-1.0 dBTP` ceiling** |

*\*Note: `TPpoJGYlW54.en-US.vtt` excludes Prof. Peter Li's burnt-in subtitled interview clips, cleanly isolating narrator-only active speed (`169.7 WPM`), while `en-orig.vtt` captures full film-wide speech (`1,331` words = `151.2 WPM`).*

**Vocal Delivery Rules:**
- **Close-miked, dry, unhurried journalistic tone:** Zero radio-DJ hype, zero aggressive vocal fry, crisp consonant articulation, slight downward pitch inflection on declarative facts.
- **Voice separation for experts/archival audio:** Interviewees quoted over engravings (`QMbHLF_zwjs`) are **telephone-bandpass EQ'd (`~300Hz – 3.4kHz`)** to distinguish them instantly from the warm full-band narrator; on-camera experts (`TPpoJGYlW54`) preserve natural room tone with music ducked subtly underneath.

### 5.2 Restrained Editorial Music Bed

Verified directly by listening across opening, body, and closing acts of all three films (plus exact licensed cue credits at `QMbHLF_zwjs @ 05:22`: *"Step By Step (A)"*, *"Sneaking Suspicion"*, *"Question of Guilt (A)"* — Benjamin MacDougall, Sheridan Tongue, Gary Masters):
- **Core instrumentation palette:**
  - **Low bowed cello / sustained upright bass drone** for geopolitical gravity and tension (`TPpoJGYlW54 @ 01:24`, `05:25–05:41`; `QMbHLF_zwjs @ 03:20–04:30`; `iRYZjOuUnlU @ 08:25–09:40`).
  - **Muted felt piano, minimal pizzicato strings, kalimba/marimba ticking ostinato, or light acoustic guitar pulse** for investigative momentum (`iRYZjOuUnlU @ 00:05`, `03:05–04:20`, `09:38`; `TPpoJGYlW54 @ 01:36`, `04:56`, `07:25`; `QMbHLF_zwjs @ 00:15–01:04`).
- **Arrangement discipline:**
  - Never competes with vocal formants (`1–4 kHz` carved cleanly out of the music bed; bed rides roughly **`16 – 22 dB` below VO peaks**).
  - **Chapter-locked cue shifts:** Music cues change cleanly at chapter pivots — never aimlessly looping one track for 8 minutes, and never using cinematic trailer brass hits, EDM bass drops, or whoosh-riser clichés.
  - **Deliberate breath windows (`2.5 – 8.2s`):** Vox lets the music breathe solo for `2–8s` between major historical epochs (`iRY @ 05:43–05:54` `11.0s` settlement glide; `iRY @ 09:38–09:43` `3.3s` stripped metallic pulse before conclusion; `QMb @ 05:10.9–05:19.1` `8.16s` somber sustained chord after `"it was dead."`).

### 5.3 Subtle Tactile Paper, Tick & Shutter Foley

Foley is **whisper-quiet (`-18` to `-28 dBFS` relative to VO), dry, and strictly physical** — reinforcing the print/rostrum illusion without ever sounding cartoonish:
- **Mechanical 35mm camera-shutter click-clacks:** Locked 1:1 to every 5-frame (`0.208s`, `4.8 Hz`) archival still burst (`iRYZjOuUnlU @ 03:19.7–03:21.6` and `09:19.9–09:23.3`).
- **Crisp mechanical shutter / paper-snap ticks:** Punctuating map cuts, satellite callouts, and data-dot reveals (`TPpoJGYlW54 @ 00:12.5` on `"central China"`, `00:18–00:20` chart ticks, `00:46` patient reveal click, `04:55.7` pop/tick on `"born"`).
- **Delicate marimba/sonar/bell ping:** Launching a fresh archival paper diagram or chapter pivot (`TPpoJGYlW54 @ 01:36` on `"animals"`, `03:19` opening the 1970s archival chapter).
- **Soft brushed paper / highlighter whoosh:** Subtle band-limited air sweep during graphic reveals and highlighter swipes (`QMbHLF_zwjs @ 01:18`, `TPpoJGYlW54 @ 07:42`, `07:57`).
- **Muffled archival diegetic texture:** Brief period-authentic audio (`iRYZjOuUnlU @ 01:06.3` distant WWI artillery rumble) kept recessed below narrator presence.

### 5.4 Hard Dead-Silence Cuts on Dramatic Impact Words

The single highest-leverage editorial punctuation tool in the Vox audio grammar: **cutting the music bed dead to `< -45 dBFS` (`0.22s – 1.01s`) immediately before or on a thesis/climax word**, letting the dry human voice or an abrupt archival slam carry maximum dramatic weight.

| Video | Exact Timestamp | Measured Silence / Drop | Spoken Context & Exact Impact Word | Post-Silence Re-Entry |
| :--- | :---: | :---: | :--- | :--- |
| **`TPpoJGYlW54`** | **`03:17.7 – 03:18.9`** | **`0.40s` (`-50.1 dB`)** + `0.29s` beat | `"because of a decision China's government made [DEAD SILENCE] **decades ago.**"` | Lone resonant piano/sonar ping (`03:19`) launches 1970s archival chapter |
| **`TPpoJGYlW54`** | **`04:55.7 – 04:56.0`** | **`0.25s` (`-54.8 dB`)** | `"And with that, an industry was **born.**"` → hard music stop + tactile tick | Brisk pizzicato/arpeggio cue drives `"Small local farms turned into industrial-sized operations"` |
| **`TPpoJGYlW54`** | **`05:41.4 – 05:41.95`** | **`0.51s` (`< -45 dB`)** | `"teeming with wild animals when the inevitable **happened.**"` → pulsing strings hard-cut to dead silence | Abrupt dry slam into 2003 CNN broadcast (`"The latest on the deadly SARS virus..."`) |
| **`TPpoJGYlW54`** | **`01:33.0 – 01:33.35`** | **`0.32s` (`< -38 dB`)** | Post-Vox Atlas sting hard cutoff before chapter 2 | Clean dry VO entry (`"A lot of the viruses..."`) + delicate bell ping on `"animals"` |
| **`iRYZjOuUnlU`** | **`00:12.9 – 00:13.3`** | **`0.45s` (`-54.1 dB`)** | `"all about ancient religious **hatreds.**"` → clean drop separating myth from thesis | Dry pivot into `"In fact, it's about two groups of people who claim the same land"` |
| **`iRYZjOuUnlU`** | **`01:05.3 – 01:06.4`** | **`1.01s` (`< -45 dB`)** | `"tens of thousands of European Jews moved there."` → full 1s dead-silence chapter break | Muffled WWI artillery boom (`01:06.3`) + WWI clipboard spatial glide |
| **`iRYZjOuUnlU`** | **`08:21.0` & `08:29.0`** | **`0.39s`** & **`0.40s` (`-56.4 dB`)** | `"about 1,000 Israelis and 3,200 Palestinians had **died.**"` / `"skeptical that Palestinians will ever accept **peace**"` | Sparse sombre cello/piano pulse underscores Israeli political shift right |
| **`QMbHLF_zwjs`** | **`01:05.5 – 01:05.8`** | **`0.32s` (`< -38 dB`)** | End of chapter 1 music decay after `"no one's done it since."` | Dry telephone-EQ'd entrance of Jon Hoech over parchment engraving |
| **`QMbHLF_zwjs`** | **`05:10.9 – 05:19.1`** | **`8.16s` VO hold** + **`0.44s` hard drop (`05:18.2`)** | `"And within three days, [beat] it was **dead.**"` → percussive ostinato drops to solitary dying chord, then clean silence cut | Bright plucky outro cue launches Biodiversity Heritage Library coda (`05:19.1`) |

**Production Rule for Dead-Silence Drops:**
- **Duration:** `0.25s – 0.55s` for sharp mid-argument pivots (`-45 dBFS` floor or true digital silence); `0.60s – 1.00s` for major act breaks or climax punches.
- **Timing:** Cut the music bed **1–2 frames (`40–80ms`) BEFORE** the final impact word (or directly on the consonant release of the impact word), never with a slow 1.5s reverb fade-out that smears the silence.
- **Frequency:** Reserve true dead-silence drops for **3–5 structural turning points** per 6–10 minute documentary (or **1–2** in a 60–90s piece) so every drop lands with maximum authority.

---

## Appendix: Verified Timestamped Contact Sheets (`./refs/sheets/`)

All contact sheets below were generated from the downloaded 1080p reference masters and visually audited via `read_file`:

- **Chronological Overviews:**
  - [`iRYZjOuUnlU_overview_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/iRYZjOuUnlU_overview_01.jpg) (`00:02 – 05:05`) & [`iRYZjOuUnlU_overview_02.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/iRYZjOuUnlU_overview_02.jpg) (`05:18 – 10:17`)
  - [`TPpoJGYlW54_overview_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/TPpoJGYlW54_overview_01.jpg) (`00:02 – 04:20`) & [`TPpoJGYlW54_overview_02.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/TPpoJGYlW54_overview_02.jpg) (`04:31 – 08:46`)
  - [`QMbHLF_zwjs_overview_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/QMbHLF_zwjs_overview_01.jpg) (`00:02 – 03:52`) & [`QMbHLF_zwjs_overview_02.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/QMbHLF_zwjs_overview_02.jpg) (`04:02 – 05:52`)
- **FFmpeg `gt(scene,0.3)` Cut-Triggered Sheets:**
  - [`iRYZjOuUnlU_scenecuts_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/iRYZjOuUnlU_scenecuts_01.jpg)
  - [`TPpoJGYlW54_scenecuts_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/TPpoJGYlW54_scenecuts_01.jpg)
  - [`QMbHLF_zwjs_scenecuts_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/QMbHLF_zwjs_scenecuts_01.jpg)
- **High-Res Editorial Hero & Motion-Physics Studies:**
  - [`editorial_heroes_01.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/editorial_heroes_01.jpg) & [`editorial_heroes_02.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/editorial_heroes_02.jpg)
  - [`motion_study_01_sweeps_and_joins.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/motion_study_01_sweeps_and_joins.jpg) & [`motion_study_02_strobe_and_builds.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/motion_study_02_strobe_and_builds.jpg)
- **Pixel-Sampled Palette QA Board:**
  - [`sampled_palette_swatches.jpg`](file:///Users/veritan/studies/editing/video%202/refs/sheets/sampled_palette_swatches.jpg)
