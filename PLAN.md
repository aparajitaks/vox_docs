# Production Plan — *Why One 21-Mile Strait Controls Global Oil*

60-second Vox editorial documentary engineered in **HyperFrames + GSAP**, strictly calibrated to the empirical pacing, restraint, palette, typographic, and sonic rules established in [`./STYLE_BIBLE.md`](./STYLE_BIBLE.md).

---

## 1. Master Format & Editorial Spec

| Parameter | Specification |
| :--- | :--- |
| **Title** | *Why One 21-Mile Strait Controls Global Oil* (Strait of Hormuz) |
| **Resolution & Aspect** | `1920×1080` (`16:9` progressive) |
| **Frame Rate & Length** | **`25 fps`**, **`60.00s` exact** = **`1,500 frames`** (`frame 0` → `frame 1499`) |
| **Canvas Substrate (`#root`)** | **100% opaque `#EFECE4`** warm archival cotton paper ground (seamless Nano Banana 3 paper texture multiplied at subtle 10–14% grain) |
| **Camera Paradigm** | **"One Sheet of Paper"** (`7680×4320` virtual rostrum sheet): 19 of 20 beats coexist physically on one continuous editorial workspace joined by **4 Continuous Spatial Joins**, plus one locked 5-frame (`0.20s`) archival photo micro-burst (`Beat 10`) |
| **Hard Cut Cadence** | **~6.0 hard cuts/min** (`6` hard cuts total: `5` inside the 1.0s Beat 10 5-frame US Navy shutter burst + `1` clean beat cut into the Beat 11 dead-silence freeze), matching `./STYLE_BIBLE.md`'s bimodal Vox discipline (`iRYZjOuUnlU` tabletop continuous glide + shutter strobe) |
| **VO Word Count & Pace** | **`142` orthographic words (`144` spoken words)** → **`144 WPM` film-wide / `170.1 WPM` active VO delivery** (dead center of `./STYLE_BIBLE.md`'s `151–171` overall / `170–181` active benchmark) |
| **Dead-Silence Impact Moment** | **`29.52s` hard music cutoff → `"FREEZES."` dry (`29.60–30.00s`) → `30.00–31.00s` (`1.00s` / `25 frames`) absolute digital silence & frozen frame** |
| **Visual Storyboard Preview** | [`./qa/storyboard_preview.jpg`](./qa/storyboard_preview.jpg) (`4×5` grid of all 20 numbered beats) |

---

## 2. "One Sheet of Paper" Spatial Topology (`7680×4320` World)

All visual zones are arranged physically on a single continuous `#EFECE4` archival sheet (`#world-sheet`, `7680×4320px`). Moving between sections uses **only** GPU-accelerated `transform: translate3d(x, y, 0) scale(s)` camera glides — zero hard resets, zero cross-dissolves, zero 3D zoom-throughs.

```
X:    0                1920               3840               5760               7680
   +------------------+------------------+------------------+------------------+
Y=0| ZONE A (B01–B03) | ZONE B (B04–B08)                    | ZONE C (B09–B11) |
   | Archival Press   |==[JOIN #1: Rules -> Graticules]==>  |=[JOIN #3: Desk]=>|
   | Clipping +       | Natural Earth 50m Persian Gulf Map  | 1988 Tanker War  |
   | #E5DA00 Sweep    |   + [JOIN #2: Zoom -> 21mi Pinch]   | Manila Dossier   |
   |                  |   + Twin 2mi IMO Shipping Lanes     | + 30.0s FREEZE   |
1920+-----------------+------------------+------------------+--------+---------+
   |                                                                 | [JOIN #4A]
   | ZONE E (B16–B20)                    | ZONE D2 (B15)    | ZONE D1 (B12–B14)|
   | Bypass Pipelines Scale Pull-Back    |<= East Asia Arc  | 10x10 (100-Dot)  |
   | + Dashed-Leader Comparison Table    |   (84% to Asia)  | Global Oil Grid  |
   | + Final Thesis & Full-Sheet Reveal  |<==[JOIN #4B]=====| + 20% LNG Bar    |
4320+------------------+------------------+------------------+-----------------+
```

### The 4 Continuous Spatial Joins

1. **SPATIAL JOIN #1 (`Beat 03 → Beat 04`, `07.60s → 10.80s`) — Newspaper Column Rules → Latitude/Longitude Graticule Grid:**
   The broadsheet clipping's vertical column dividers and horizontal rule (`#2D291C`, `1.5px`) stay locked in screen space as body copy blurs out; their hairlines seamlessly extend outward and register onto the `25°N / 30°N / 50°E / 55°E` Natural Earth graticules while the camera glides smoothly rightward onto the Persian Gulf 50m vector map (`power2.inOut`, `1.8s`).
2. **SPATIAL JOIN #2 (`Beat 06 → Beat 07`, `17.20s → 20.80s`) — Persian Gulf Producer Map → Tight 21-Mile Chokepoint & Twin 2-Mile Shipping Lanes Zoom:**
   Continuous monotonic rostrum camera zoom (`scale 1.0 → 3.45`, `power3.out`, `2.2s`) straight into the Musandam Peninsula / Qeshm Island bottleneck on the *same* crisp SVG map plane — zero cut, zero redraw jump — resolving the `#FDF001` `21 MILES` caliper bracket and twin `2 MI` IMO Traffic Separation Scheme lanes.
3. **SPATIAL JOIN #3 (`Beat 08 → Beat 09`, `24.80s → 27.60s`) — Shipping Lane Line → Tabletop Glide into 1988 Dossier Timeline Rule:**
   Directly modeled on `iRYZjOuUnlU @ 03:53–03:57.5`: as the chokepoint map zooms out cleanly (`scale 3.45 → 0.88`) into a crisp `#EFECE4`-bordered print pinned beside a walnut tabletop seam (`#8B5029`), the **outbound amber shipping-lane line (`#E99E22`) aligns directly along the horizontal midline and extends rightward across the seam into the `1988 • TANKER WAR` dossier's horizontal timeline rule**, pulling the camera laterally onto the aged-manila (`#E4D4AC`) folder holding U.S. Navy archival prints (`Operation Earnest Will` & `USS Samuel B. Roberts`).
4. **SPATIAL JOIN #4 (`Beat 12`, `31.00s → 34.40s` & `Beat 16`, `44.20s → 47.80s`) — Dead-Silence Crimson Rule → Seamless Vertical Glide into 10×10 Data-Dot Array & Scale Pull-Back to Pipeline Bypass:**
   - **#4A (`31.00s`):** Out of the `30.00–31.00s` dead-silence freeze on `"FREEZES."`, the single `#CC1A08` demarcation rule extends vertically downward as the camera glides smoothly down the same `#EFECE4` sheet directly into the `10×10` (100-barrel) Global Oil Data-Dot Grid.
   - **#4B (`44.20s`):** Modeled on `TPpoJGYlW54 @ 07:28–07:39`, the camera executes a smooth scale pull-back across the paper sheet from the `84% TO ASIA` arc into the Arabian Peninsula bypass map (Saudi East-West Petroline & UAE Fujairah pipeline) and `QMbHLF_zwjs @ 03:12`-style dashed-leader comparison table.

---

## 3. "One Sheet of Paper" Storyboard Table (20 Beats = `60.00s` / `1,500 Frames`)

All frame numbers are exact 0-indexed `25 fps` integers (`frame = round(t * 25)`). Easing obeys `./STYLE_BIBLE.md` strictly: monotonic `power3.out` / `power4.out` / `power2.inOut` only — **zero spring/bounce/elastic curves**.

| Beat | Time (s) | Frames (25fps) | Dur | Join / Motion Mechanic | Framing, Composition & Editorial Grammar (`#EFECE4` Paper Ground) | Palette & Typography Tokens | Audio Bed & Foley Cue |
| :---: | :---: | :---: | :---: | :--- | :--- | :--- | :--- |
| **01** | `00.00–03.20` | `0–79` | `3.2s` | Cold open gentle 2.5D printed tilt (`2°` → `0°`, `power2.out`) | **Archival Newspaper Hook:** Scanned broadsheet clipping centered on `#EFECE4` paper with generous top/bottom headline breathing room and subtle contact shadow (`rgba(41,35,27,0.12)`). Masthead `GLOBAL ENERGY DISPATCH` in airy small caps; bold serif headline *"Oil Markets Brace Over 21-Mile Chokepoint"*. | Paper `#EFECE4`, Stock `#E6E6E6`, Ink `#29231B`, Body `#383838`; Serif Display + Grotesque small caps. | Sparse muted felt-piano + low cello drone enters at `00.20s` (`-20 dB` under VO); faint paper settle rustle at `00.08s`. |
| **02** | `03.20–05.60` | `80–139` | `2.4s` | Sequential L→R `Multiply` highlighter sweep (`power2.out`, `0.65s`/line) | **Newspaper Highlight Sweep:** Surrounding newspaper paragraphs soften with subtle `4px` optical blur (`QMb 03:22` style) while `#E5DA00` highlighter sweeps cleanly left-to-right across `"21-MILE CHOKEPOINT"` (line 1 completes before line 2 starts). | Highlight `#E5DA00` (`mix-blend-mode: multiply`), Ink `#29231B`. | Soft band-limited brushed marker-paper air swish (`03.40s`, `-22 dB`); steady investigative pulse. |
| **03** | `05.60–07.60` | `140–189` | `2.0s` | Optical isolation + vertical rule extension (`power2.inOut`) | **Column Rules Isolate:** Newspaper copy fades to 12% ghost ink; centered bold serif title **`The Strait of Hormuz`** locks over the column gutter while the `1.5px` vertical & horizontal `#2D291C` column dividers lengthen toward frame edges. | Ink `#29231B`, Hairline `#2D291C`, subtle `#E5DA00` accent square (`8×8px`). | Delicate marimba/kalimba tick (`05.60s`) marking title reveal; `0.5s` VO breath at `07.10–07.60s`. |
| **04** | `07.60–10.80` | `190–269` | `3.2s` | **SPATIAL JOIN #1:** Rules → Lat/Long graticules; lateral camera glide right (`power2.inOut`, `1.8s`) | **Natural Earth 50m Persian Gulf Map:** The extending column rules become `25°N / 30°N / 50°E / 55°E` map graticules (`#2D291C` @ 18% opacity). Clean Natural Earth 50m Persian Gulf vector map glides into frame: `#77A7D3` muted archival water, `#DDC994` parchment landmass, `#7E7D60` `1.5px` coastline stroke, tracked uppercase `PERSIAN GULF` & `GULF OF OMAN`. | Water `#77A7D3`, Land `#DDC994`, Coast `#7E7D60`, Labels `#29231B` ALL-CAPS (`+0.12em` tracking). | Subtle low-passed paper-slide whoosh (`07.60s`); minimal cello + pizzicato rhythm locks in. |
| **05** | `10.80–14.40` | `270–359` | `3.6s` | Staggered country polygon tint (`0.18s` stagger) + SVG `strokeDashoffset` flow arcs (`power3.out`) | **Six Gulf Oil Producers:** Saudi Arabia, Iraq, Kuwait, Qatar, UAE, and Iran fill cleanly in muted ochre/coral (`#C28242` / `#E17056`). Five `2px` curved amber export flow arcs (`#E99E22`) draw smoothly from Basra, Ras Tanura, Doha, and Kharg Island, converging tightly into the Strait mouth. | Producers `#C28242`, Focus `#E17056`, Flow arcs `#E99E22`, Country labels Grotesque Bold ALL-CAPS. | Soft synchronized mechanical data ticks (`11.2, 11.6, 12.0, 12.4, 12.8s`) as each nation highlights. |
| **06** | `14.40–17.20` | `360–429` | `2.8s` | Clean regional highlight + `#CC1A08` coastline demarcation trace (`power3.out`) | **The Geographic Pincer:** Non-focal neighbors dim to neutral parchment; **`IRAN`** (north, `#E17056` subtle wash) and **`OMAN — MUSANDAM PENINSULA`** (south, `#C28242`) anchor top/bottom with crisp `1.5px` leader arrows pointing to the opposing tips. | Border `#CC1A08` (`2px`), Leader `#2D291C`, Italic serif sub-label *Musandam Peninsula*. | Subtle bowed cello tension rise; crisp single click as Musandam demarcation stroke completes (`15.8s`). |
| **07** | `17.20–20.80` | `430–519` | `3.6s` | **SPATIAL JOIN #2:** Continuous rostrum zoom `scale 1.0 → 3.45` (`power3.out`, `2.0s`) | **21-Mile Chokepoint Caliper:** Camera pushes straight into the Strait between Qeshm Island (Iran) and Khasab / Musandam (Oman) on the same vector plane. A crisp `#29231B` caliper dimension bracket snaps across the narrowest throat with a `#FDF001` Vox yellow badge: **`21 MILES`** (`39 km` italic subtitle). | Badge `#FDF001`, Ink `#29231B`, Water `#77A7D3`, Coast `#7E7D60`, Caliper `2px` `#29231B`. | Clean low-frequency lens-glide air breath (`17.20s`); crisp caliper snap tick at `19.20s`. |
| **08** | `20.80–24.80` | `520–619` | `4.0s` | `strokeDashoffset` twin lane reveal + smooth linear tanker cutout glide (`none` / `power1.inOut`) | **Twin 2-Mile IMO Shipping Lanes (Decluttered):** Redundant shore sub-labels (`Qeshm Is.`, `Musandam Peninsula`, `IRAN`, `OMAN`) drop out to keep total focus on the channel. Twin parallel **`2 MI`** shipping corridors (`#11A0D1` / `#E99E22`) separated by a dotted crimson **`2 MI BUFFER`** (`#CC1A08`) curve smoothly through the strait, with the outbound amber line exiting at the exact horizontal midline (`y=50%`) to seed Spatial Join #3. Two overhead VLCC cutouts glide in opposite directions; clean borderless hairline callouts label `INBOUND 2 MI` and `OUTBOUND 2 MI`. | Lanes `#E99E22` & `#11A0D1`, Buffer `#CC1A08`, Cutouts `#29231B`, Source `IMO / EIA`. | Quiet sonar/maritime tick pulse (`21.4s`, `22.6s`); music adds subtle rhythmic urgency. |
| **09** | `24.80–27.60` | `620–689` | `2.8s` | **SPATIAL JOIN #3:** Shipping-lane line extends into dossier rule; map pulls back (`3.45 → 0.88`) + lateral glide right (`power2.inOut`, `1.8s`) | **Physical Tabletop Join → 1988 Tanker War Dossier:** The chokepoint map resolves as a framed `#EFECE4` print beside a warm walnut seam (`#8B5029`); its outbound `#E99E22` shipping-lane vector extends seamlessly rightward across the tabletop seam into the horizontal `1988 • TANKER WAR` timeline rule inside an aged-manila (`#E4D4AC`) dossier pinning `Earnest_Will_convoy.jpg` + top-left `U.S. Navy / NARA PD` pill. | Manila `#E4D4AC`, Walnut `#8B5029`, Timeline rule `#E99E22`, Pill `#1C1C1C`, Stamp `#CC1A08`. | Tactile folder-slide paper rustle (`25.2s`); cello shifts to darker minor register. |
| **10** | `27.60–28.60` | `690–714` | `1.0s` | **Locked 5-Frame (`0.20s`) Archival Strobe Burst** (5 instant hard cuts, zero dissolves) | **Tanker War Visual Proof (0s VO):** Five rapid `5-frame` (`0.20s`) hard-cut archival plates framed identically inside the dossier viewport: (1) `Earnest_Will_convoy.jpg` wide → (2) `Earnest_Will_convoy.jpg` tight escort crop → (3) `Sahand_burning` aerial → (4) `Samuel_B_Roberts_damage.jpg` hull mine breach → (5) `Oil_tanker_Abqaiq_in_2003.jpg` stern silhouette. Top-left `1988` stamp w/ `6×6px` `#FDF001` square. | High-contrast monochrome/desaturated archival photos, `#1C1C1C` top-left `U.S. Navy PD` source tag. | **ZERO VO** — 5 crisp mechanical 35mm camera-shutter clicks locked frame-exact at `27.60, 27.80, 28.00, 28.20, 28.40s`! |
| **11** | `28.60–31.00` | `715–774` | `2.4s` | Clean cut (`28.60s`) to stark archival statement card → **TOTAL FREEZE (`30.00–31.00s`)** | **DEAD-SILENCE IMPACT WORD:** Clean `#EFECE4` paper canvas. Upper serif setup `"Block those four miles, and global energy"` fades in cleanly (`28.60–29.52s`). At `29.60s`, a razor-sharp `3px` `#CC1A08` horizontal rule slashes across center and giant serif **`FREEZES.`** stamps in `#29231B` — then **ZERO MOTION (`0px` delta) from `30.00s` to `31.00s` (`frames 750–774`)**. | Paper `#EFECE4`, Ink `#29231B`, Impact rule `#CC1A08`; Bold Display Serif (`128px`). | Cello swells `28.60–29.52s` → **HARD MUSIC CUT (`-∞ dBFS`) at `29.52s`** → `"FREEZES."` dry (`29.60–30.00s`) → **1.00s ABSOLUTE DEAD SILENCE (`30.00–31.00s`)**. |
| **12** | `31.00–34.40` | `775–859` | `3.4s` | **SPATIAL JOIN #4A:** Crimson rule extends vertically downward; smooth vertical camera glide down `#EFECE4` sheet (`power3.out`, `1.4s`) | **10×10 Global Oil Data-Dot Matrix Reveal:** Out of the frozen card, the `#CC1A08` hairline pulls down into the left axis of a pristine **`10×10` (100-dot) orthogonal grid** on `#EFECE4` paper (`#565656` @ 30% inactive dots). Left column displays bold tabular headline **`20 MILLION`** / `BARRELS PER DAY` in `#29231B` + tiny barrel engraving icon. | Paper `#EFECE4`, Inactive dots `#565656` (30%), Header `#29231B`, Tabular numerals Grotesque Bold. | Single crisp marimba/sonar ping launches at `31.00s`; clean investigative cello/pizzicato bed resumes cleanly! |
| **13** | `34.40–37.60` | `860–939` | `3.2s` | Deterministic sequential row-by-row dot fill (`0.04s` stagger) + `#FDF001` bounding box trace (`power3.out`) | **One in Five Barrels on Earth:** The bottom-left `20` of `100` dots (`2 rows × 10` or `4×5` block) snap cleanly to warm amber **`#E99E22`** and are enclosed by a crisp `3px` **`#FDF001`** Vox yellow rectangular frame (`QMb 01:52` + `TPp 00:44.5` synthesis). Right-side callout: **`20%`** / `OF GLOBAL PETROLEUM CONSUMPTION` + subtle bottom-right citation `Source: U.S. EIA (2024)`. | Active dots `#E99E22`, Bounding frame `#FDF001`, Text `#29231B`, Citation `#565656` (`15px`). | Subtle soft data-dot tick cascade (`34.5–35.3s`, `-24 dB`) synced to the 20 illuminated dots. |
| **14** | `37.60–41.00` | `940–1024` | `3.4s` | Clean horizontal paper glide slight-right (`power2.out`, `0.9s`) + masked bar reveal | **Global LNG Share Add-On:** Beside the 100-dot oil grid on the same sheet, a paired editorial column builds cleanly: vintage LNG carrier ink icon + horizontal segmented 10-block bar with `2/10` blocks lit in editorial cyan-teal **`#11A0D1`** (`20% GLOBAL LNG TRADE`), leader annotation `Primarily Qatar • Zero alternate sea route`. | Teal `#11A0D1`, Light cyan `#68C8DF`, Ink `#29231B`, Hairline `#2D291C`. | Soft mechanical switch click (`37.8s`); warm low harmonic pad layers gently under pizzicato. |
| **15** | `41.00–44.20` | `1025–1104` | `3.2s` | Smooth lateral paper glide right (`power2.inOut`, `1.2s`) + SVG arc trace (`power3.out`) | **84% Eastward to Asia:** Camera glides right onto a compact Natural Earth 50m Indian Ocean / Asia inset printed directly on `#EFECE4`. Thick-to-thin amber vector flow (`#E99E22`) sweeps east from Hormuz to four crisp circular pins (`#DE1F10`) with `1.5px` leader labels: **`CHINA`**, **`INDIA`**, **`JAPAN`**, **`SOUTH KOREA`**, anchored by bold callout **`84% TO ASIA`**. | Water `#77A7D3`, Land `#DDC994`, Flow `#E99E22`, Pins `#DE1F10`, Source `U.S. EIA`. | Subtle paper-map glide whoosh (`41.0s`); four tiny sequential pin ticks (`42.0, 42.3, 42.6, 42.9s`). |
| **16** | `44.20–47.80` | `1105–1194` | `3.6s` | **SPATIAL JOIN #4B:** Scale pull-back & glide left (`power3.out`, `1.8s`, `TPp 07:39` metaphor) | **Bypass Pipelines on Arabian Peninsula (Decluttered):** Smooth zoom-out across `#EFECE4` reveals an uncluttered Arabian Peninsula Natural Earth 50m crop with generous top/side margins and zero boxed subtitle clutter. Two crisp dashed `#11A0D1` overland lines draw cleanly away from the blocked `#CC1A08` Strait: **`PETROLINE → RED SEA`** (Saudi East-West) and **`FUJAIRAH → GULF OF OMAN`** (UAE ADCOP), anchored by clean hairline leaders in open water space. | Land `#DDC994`, Coast `#7E7D60`, Pipelines `#11A0D1` (`2.8px` dashed), Water `#77A7D3`. | Quiet bass pulse shift signaling counter-question; subtle dashed-line draw texture. |
| **17** | `47.80–51.60` | `1195–1289` | `3.8s` | Masked vertical row slide-in (`QMb 03:12` grammar, `power3.out`, `0.20s` stagger) | **Dashed-Leader Capacity Table:** Directly beneath/beside the pipeline map on `#EFECE4`, a razor-sharp 3-row tabular comparison slides cleanly up from behind an invisible mask line with `#F5F222` dashed horizontal eye-guides:<br>• `HORMUZ DAILY FLOW` `---------` **`~20.0M bbl/d`** (`#E48814`)<br>• `SPARE BYPASS PIPES` `--------` **`~2.6–4.2M bbl/d`** (`#11A0D1`)<br>• `QATAR LNG BYPASS` `----------` **`0.0`** (`#CC1A08`) | Paper `#EFECE4`, Dashed leaders `#F5F222` / `#C28242`, Values `#E48814` / `#11A0D1` / `#CC1A08`, Source `U.S. EIA / IEA`. | Three subtle muted wooden/typewriter ticks (`48.2, 49.0, 49.8s`) locking each data row. |
| **18** | `51.60–54.80` | `1290–1369` | `3.2s` | Clean bar highlight sweep + `#CC1A08` bracket reveal (`power3.out`) | **The Unbypassable Gap:** A clean horizontal proportion bar below the table contrasts the tiny `#11A0D1` bypass sliver (~16%) against the massive coral-red **`#E17056`** stranded deficit (**`~16M+ bbl/d + 100% of Qatar's LNG`**), with a hairline leader pointing back toward the Hormuz pinch icon. | Stranded bar `#E17056`, Bypass sliver `#11A0D1`, Bracket `#CC1A08`, Ink `#29231B`. | Cello deepens to somber resolved sustain; crisp soft bracket click (`52.4s`). |
| **19** | `54.80–57.80` | `1370–1444` | `3.0s` | Grand rostrum scale pull-back (`scale → 0.52`, `power3.out`, `2.2s`) unifying the sheet | **"One Sheet of Paper" Synthesis:** Camera glides smoothly back to reveal the connected editorial paper sheet — newspaper headline, Persian Gulf 21-mile pinch, 100-dot oil grid, and bypass table resting cleanly as one unified investigative spread, then centers on the final thesis zone. | Full harmonized `#EFECE4` palette; subtle paper grain & hairline rule grid connecting all zones. | Felt piano plays final sparse 3-note cadence; pizzicato drops cleanly out at `57.2s`. |
| **20** | `57.80–60.00` | `1445–1499` | `2.2s` | Final `#E5DA00` `Multiply` underline sweep (`0.55s`) + rock-still hold (`1.65s`) | **Closing Thesis & Source Ledger (0s VO):** Centered high-contrast editorial serif lockup on `#EFECE4`: **`Why 21 Miles Control Global Oil`** with crisp `#E5DA00` highlight bar under `21 Miles`. Bottom safe margin ledger (`14px` grotesque `#565656`): `Data: U.S. EIA, IEA  •  Maps: Natural Earth 50m  •  Archival: U.S. Navy / NASA (Public Domain)`. | Paper `#EFECE4`, Ink `#29231B`, Highlight `#E5DA00`, Ledger `#565656`. | **ZERO VO** — solitary low cello + felt-piano final chord rings and decays cleanly to silence by `59.80s`. |

---

## 4. Exact 60-Second VO Script (`142` Orthographic / `144` Spoken Words)

Measured to match `./STYLE_BIBLE.md` (`151–171 WPM` film-wide, `170–181 WPM` active narrator delivery). Voice profile: dry, close-miked, unhurried journalistic authority (neutral American English, crisp consonants, slight downward cadence on declarative facts).

| Beat | Time (s) | Exact Narrator Line | Words | Delivery Note |
| :---: | :---: | :--- | :---: | :--- |
| **01** | `00.15–03.00` | *"Whenever Middle East tensions flare, markets panic over one waterway."* | 10 | Tighter 10-word investigative hook; crisp breath before Beat 02 |
| **02** | `03.30–05.20` | *"Just twenty-one miles wide."* | 4 *(5)* | Emphasize *"twenty-one"* synced to `#E5DA00` sweep |
| **03** | `05.65–07.05` | *"The Strait of Hormuz."* | 4 | Crisp declarative pause (`0.55s` breath before Join #1) |
| **04** | `07.80–10.60` | *"The Persian Gulf's sole exit to the open sea."* | 9 | Smooth, steady pace across map glide |
| **05** | `10.90–14.20` | *"Saudi Arabia, Iraq, Kuwait, Qatar, and Iran all ship crude here."* | 11 | Rhythmic enumeration matched to country highlight ticks |
| **06** | `14.50–17.05` | *"Iran sits north. Oman's Musandam Peninsula pinches south."* | 8 | Clean two-clause spatial contrast |
| **07** | `17.45–20.55` | *"At its narrowest pinch, barely 21 miles separate them."* | 9 *(10)* | Slight deceleration onto *"21 miles"* as caliper snaps |
| **08** | `21.00–24.55` | *"Supertankers squeeze through twin shipping lanes—each two miles wide."* | 10 | Emphasize *"two miles wide"* |
| **09** | `24.95–27.45` | *"In 1988, mines turned these lanes into a war zone."* | 10 | Darker, matter-of-fact historical tone |
| **10** | `27.60–28.60` | *(NO VO — 1.00s locked 5-frame U.S. Navy archival shutter burst)* | 0 | 5 mechanical shutter clicks carry the beat |
| **11** | `28.65–30.00` | *"Block those four miles, and global energy..."* `[29.52s HARD MUSIC CUT]` ***"FREEZES."*** `[30.00–31.00s DEAD SILENCE]` | 8 | **`"FREEZES."` lands 100% dry (`29.60–30.00s`); `1.00s` total dead silence + frozen frame `30.00–31.00s`** |
| **12** | `31.15–34.15` | *"Twenty million barrels cross Hormuz every day."* | 7 | Calm factual re-entry over marimba ping |
| **13** | `34.50–37.35` | *"One in every five barrels burned on Earth."* | 8 | Deliberate beat on *"one in every five"* |
| **14** | `37.75–40.75` | *"Plus one-fifth of global liquefied natural gas."* | 7 *(8)* | Crisp transition to Qatar LNG block |
| **15** | `41.15–44.00` | *"Over eighty percent sails straight to Asian economies."* | 8 | Synced to eastbound vector arc |
| **16** | `44.40–47.45` | *"Land pipelines try to bypass it—barely."* | 7 | Subtle ironic restraint on *"—barely."* |
| **17** | `47.95–51.35` | *"Spare capacity reroutes roughly three million barrels daily."* | 8 | Clean numeric read synced to dashed-leader table |
| **18** | `51.75–54.55` | *"Qatar's gas has zero bypass at all."* | 7 | Firm downward inflection on *"zero"* |
| **19** | `54.95–57.65` | *"Twenty-one miles of water—holding global trade hostage."* | 7 *(8)* | Closing editorial thesis |
| **20** | `57.80–60.00` | *(NO VO — 2.20s somber cello resolution & source ledger hold)* | 0 | Clean acoustic decay to silence at `59.80s` |
| **TOTAL** | **`60.00s`** | **142 orthographic words (`144` spoken words)** | **142** | **`144 WPM` overall / `170.1 WPM` active speaking (`50.8s`)** |

### Audio Mastering Targets (Aligned to `./STYLE_BIBLE.md`)
- **Integrated Loudness:** `-16.0 LUFS` (modern web/YouTube standard) or `-18.8 LUFS` (exact Vox broadcast match), LRA `5.5–7.5 LU`, True Peak ceiling `-1.0 dBTP`, `48 kHz` 24-bit WAV master muxed to AAC `256 kbps`.
- **Dead-Silence Envelope (`29.52s – 31.00s`):** Music stem hard-automates to `-∞ dB` over `20ms` at `29.52s` (no reverb tail smear); `"FREEZES."` plays bone-dry (`29.60–30.00s`), followed by **exact `1.00s` (`25 frames`, `30.00–31.00s`) of `-∞ dBFS` digital silence** across all stems before the `31.00s` ping.

---

## 5. Real Data & Asset Manifest

Zero hand-drawn blob maps. Zero invented statistics. Every external asset below is public domain or freshly generated via Nano Banana 3 in the build phase.

### 5.1 Natural Earth 50m GeoJSON Cartography (Build-Time Pre-Projected)

Fetched once during build preparation from `nvkelso/natural-earth-vector` (Public Domain) and pre-projected via a deterministic Node/D3 script (`scripts/build_maps.mjs`, Lambert Conformal Conic / Mercator clipped cleanly to bounding boxes) into static local SVG `<path>` files in `assets/maps/` — **zero network fetch during HyperFrames rendering**:

| File | Exact Raw Source URL | Build-Time Scope & Layer Usage |
| :--- | :--- | :--- |
| **`ne_50m_admin_0_countries.geojson`** | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson` | Filtered to Middle East & Indian Ocean (`IRN, OMN, SAU, IRQ, KWT, QAT, ARE, BHR, YEM, PAK, IND, CHN, JPN, KOR, EGY, JOR, SYR`). Drives Beats 04–08, 15, 16. |
| **`ne_50m_coastline.geojson`** | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_coastline.geojson` | Clipped to `[32°E–146°E, 5°N–42°N]` (Asia) and `[46°E–62°E, 21°N–31°N]` (Persian Gulf & Musandam Peninsula) for razor-sharp `#7E7D60` `1.5px` coastlines. |
| **`ne_50m_admin_0_boundary_lines_land.geojson`** | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_boundary_lines_land.geojson` | Crisp dashed/hairline inland national borders separated from water coastlines. |
| **`ne_50m_populated_places.geojson`** | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_populated_places.geojson` | Verified lat/lon coordinates for Bandar Abbas, Khasab, Fujairah, Ras Tanura, Doha, Abu Dhabi, Basra, Yanbu. |
| **`ne_50m_graticules_5.geojson`** | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_graticules_5.geojson` | Authentic `5°` latitude/longitude graticule lines (`25°N, 30°N, 50°E, 55°E`) aligned mathematically to Spatial Join #1. |

### 5.2 Verified Quantitative Facts (U.S. EIA & IEA Chokepoint Analysis)

| Fact Used in Script / Graphics | Verified Value | Primary Source |
| :--- | :--- | :--- |
| Narrowest width of Strait of Hormuz | **`21 miles`** (~34–39 km) | U.S. Energy Information Administration (EIA) |
| IMO Traffic Separation Scheme lanes | **`2 miles`** inbound, **`2 miles`** outbound, **`2-mile`** buffer | EIA / IEA / IMO |
| Daily petroleum liquids transit | **`~20–21 million bbl/day`** (~`20%` of global petroleum liquids consumption; ~`25%` of seaborne oil trade) | U.S. EIA (*World Oil Transit Chokepoints*) |
| Global LNG transit share | **`~20%` of global LNG trade** (predominantly Qatar) | U.S. EIA / IEA |
| Share bound for Asian markets | **`~80–84%`** (China, India, Japan, South Korea) | U.S. EIA |
| Unused/spare bypass pipeline capacity | **`~2.6–4.2 million bbl/day`** (Saudi East-West Petroline to Yanbu + UAE ADCOP Habshan–Fujairah); **`0`** bypass for Qatar LNG | U.S. EIA / IEA |

### 5.3 Public-Domain Archival Media (Wikimedia Commons — Verified Filenames)

Fetched into `assets/archival/` during build prep, graded deterministically to desaturated editorial archival tone (`grayscale(75%) contrast(1.08) sepia(12%)`) so they sit authentically on `#EFECE4` / `#E4D4AC` paper:

| Local Path | Exact Wikimedia Commons File | License | Assigned Beats |
| :--- | :--- | :--- | :--- |
| `assets/archival/earnest_will_convoy.jpg` | `File:Earnest_Will_convoy.jpg` (U.S. Navy `DNSC8802245`, 1987–88) | PD-USGov (U.S. Navy) | Beat 09 dossier hero & Beat 10 strobe frames 1–2 |
| `assets/archival/sahand_burning.jpg` | `File:Aerial_view_of_Iranian_frigate_Sahand_burning_after_air_attack_Operation_Praying_Mantis_DN-SN-89-03125.jpg` (Apr 18, 1988) | PD-USGov (U.S. Navy) | Beat 10 strobe frame 3 |
| `assets/archival/samuel_b_roberts_damage.jpg` | `File:Samuel_B_Roberts_damage.jpg` (Apr 14, 1988) | PD-USGov (U.S. Navy) | Beat 10 strobe frame 4 |
| `assets/archival/oil_tanker_abqaiq.jpg` | `File:Oil_tanker_Abqaiq_in_2003.jpg` (U.S. Navy) | PD-USGov (U.S. Navy) | Beat 10 strobe frame 5 |
| `assets/archival/kharg_terminal_1967.jpg` | `File:Kharg_oil_loading_terminal.jpg` (1967 archival B&W) | Public Domain | Beat 01 broadsheet inset photograph |
| `assets/archival/hormuz_modis_nasa.jpg` | `File:Strait_of_Hormuz_(MODIS_2020-12-04).jpg` (NASA Earth Observatory) | PD-USGov (NASA) | Optional subtle archival print underlay / Beat 09 map inset |
| `assets/archival/hormuz_pcl_map.jpg` | `File:Strait_of_hormuz_full.jpg` (UT Perry-Castañeda / CIA Map) | Public Domain | Archival reference comparison / Beat 09 desk underlay |

### 5.4 Nano Banana 3 Assets to Generate (Build Phase Only)

Generated via the `image-generator` subagent (Nano Banana 3) once `PLAN.md` and `./qa/storyboard_preview.jpg` are approved:

| Output Path | Asset Type | Exact Generation & Technical Specification |
| :--- | :--- | :--- |
| **`assets/textures/archival_paper_tile.png`** | Seamless PBR Archival Paper Texture (`1024×1024`, tileable) | Orthographic top-down matte warm archival cotton rag paper calibrated to `#EFECE4`, subtle fine linen fiber micro-grain, flat even illumination (zero vignette, zero corner shadows, perfectly tileable). |
| **`assets/textures/manila_walnut_plate.png`** | Archival Desk Edge & Manila Folder Substrate (`1920×1080`) | Orthographic flat-lay aged manila dossier folder (`#E4D4AC`) resting cleanly along a dark walnut tabletop seam (`#8B5029` / `#2C2723`) for Spatial Join #3 (`Beat 09`). |
| **`assets/cutouts/vlcc_tanker_top.png`** | Native Transparent Alpha PNG Cutout | Overhead orthographic editorial ink-and-gouache VLCC supertanker silhouette (`#29231B` hull with muted deck detail, crisp transparent alpha, zero drop shadow) for Beat 08 twin shipping lanes. |
| **`assets/cutouts/oil_barrel_ink.png`** | Native Transparent Alpha PNG Cutout | Vintage archival woodcut/engraving ink illustration of a single crude oil barrel (`#29231B` linework, transparent alpha) for Beat 12 data header. |
| **`assets/cutouts/lng_carrier_ink.png`** | Native Transparent Alpha PNG Cutout | Vintage archival engraving side-profile of a spherical-tank LNG carrier (`#29231B` linework, transparent alpha) for Beat 14 LNG metric card. |
| **`assets/cutouts/archival_paperclip.png`** | Native Transparent Alpha PNG Cutout | Realistic brass/steel archival paperclip (`transparent alpha`) pinning `Earnest_Will_convoy.jpg` onto the Beat 09 manila dossier. |
| **`assets/svg/newspaper_broadsheet.svg`**<br>**`assets/svg/hormuz_caliper_lanes.svg`**<br>**`assets/svg/oil_dot_grid_100.svg`**<br>**`assets/svg/bypass_pipeline_table.svg`** | Layered Vector SVGs with **Live Editable Typography** | Clean semantic `<g id="...">` groups and live `<text>` elements styled with local bundled serif (*Source Serif 4* / *Georgia*) and grotesque (*Inter* / *Barlow Condensed* / *Helvetica Neue*) fonts — zero baked raster text so every headline, highlight sweep, leader line, and numeral animates cleanly in GSAP! |

---

## 6. Non-Negotiable HyperFrames Rules & `/swarm` Module Contract

### 6.1 Non-Negotiable HyperFrames Rules (`0` Errors on `npx hyperframes check --json`)

1. **Opaque `#root` Archival Ground:**
   ```html
   <div id="root"
        data-composition-id="hormuz-explainer"
        data-start="0"
        data-duration="60"
        data-width="1920"
        data-height="1080"
        data-fps="25"
        style="width:1920px;height:1080px;background-color:#EFECE4;opacity:1;overflow:hidden;position:relative;">
   ```
   `#root` is strictly opaque (`opacity: 1`, solid `#EFECE4` background) so frame alpha compositing never leaks black or transparent borders.
2. **Single Deterministic Paused GSAP Timeline:**
   - Initialize `const master = gsap.timeline({ paused: true, defaults: { overwrite: false } });`
   - Register globally **synchronously after build**:
     ```js
     window.__timelines = window.__timelines || {};
     window.__timelines["hormuz-explainer"] = master;
     window.__setTime = (t) => {
       const clamped = Math.max(0, Math.min(60, Number(t) || 0));
       master.time(clamped, false);
       return clamped;
     };
     ```
   - Every single animation uses explicit **`master.fromTo(target, fromVars, toVars, exactStartSeconds)`** so arbitrary backward/random frame seeks by HyperFrames produce bit-identical pixels.
3. **Transform / Opacity / SVG-Stroke Only (`gsap_non_transform_motion` = 0):**
   - **ALLOWED:** `x`, `y`, `scale`, `scaleX`, `scaleY`, `rotation`, `opacity`, `clipPath`, SVG `strokeDashoffset`, SVG `attr` (numeric viewBox/points only where strictly needed).
   - **FORBIDDEN:** Animating `top`, `left`, `right`, `bottom`, `width`, `height`, `margin`, `padding`, `fontSize`, or `filter: blur()` via layout reflow (use pre-blurred duplicate layer + `opacity` crossfade instead of live CSS blur tweening!).
4. **Zero Non-Deterministic / Async Runtime Code (`non_deterministic_code` = 0):**
   - **ZERO `Math.random()`** anywhere in runtime JS (if procedural grain/jitter is ever needed, pre-bake or use deterministic Mulberry32 seed `0x564F5831`).
   - **ZERO `Date.now()`, `performance.now()`, `requestAnimationFrame`, `setTimeout`, `setInterval`**.
   - **ZERO CSS `transition` or CSS `@keyframes`** anywhere in stylesheets.
   - **ZERO runtime `fetch()` / external CDN URLs** — all fonts (`@font-face` local `.woff2`), Natural Earth SVGs, archival `.jpg`s, and Nano Banana `.png`s bundled locally inside `./assets/`.
5. **Editorial Easing Enforcement:**
   - Allowed GSAP eases ONLY: `"none"` (linear tanker glide / constant document pan), `"power2.out"`, `"power3.out"`, `"power4.out"`, `"power2.inOut"`, `"power3.inOut"`, `"steps(1)"` (for the Beat 10 5-frame archival strobe cuts & Beat 11 hard cut).
   - **BANNED:** `"back.*"`, `"elastic.*"`, `"bounce.*"`, `"rough"`.

### 6.2 `/swarm` Module & Ownership Contract

To let `/swarm` workers build in parallel and merge with **zero file collisions** and **zero `hyperframes check` errors**, each worker owns strictly isolated files, DOM ID prefixes, and exports one pure deterministic registration hook:

```js
// Standard exported contract for every scene module in src/modules/*.js:
// export function registerModule(masterTl, { tokens, rootEl, worldEl }) -> void
```

| Swarm Worker | Owned Files (Exclusive Write Scope) | Owned DOM ID Prefix & Beats | Exported Hook |
| :--- | :--- | :--- | :--- |
| **`tokens-camera`** (Coordinator / Core) | `index.html`, `src/config/tokens.js`, `src/styles/base.css`, `src/timeline.js`, `src/modules/camera.js` | `#root`, `#world-sheet`, `#paper-grain`, Master camera moves across Joins #1–#4 | `registerCamera(masterTl, ctx)` + registers `window.__timelines["hormuz-explainer"]` & `window.__setTime(t)` |
| **`archival-press`** | `src/modules/zoneA_press.js`, `src/modules/zoneC_dossier.js`, `assets/svg/newspaper_broadsheet.svg` | `#zone-a-*` (Beats 01–03), `#zone-c-*` (Beats 09–11 incl. 5-frame strobe & `30.0s` `FREEZES.` dead-silence card) | `registerPressAndDossier(masterTl, ctx)` |
| **`cartography`** | `scripts/build_maps.mjs`, `assets/maps/*.svg`, `src/modules/zoneB_maps.js`, `assets/svg/hormuz_caliper_lanes.svg` | `#zone-b-*` (Beats 04–08: Natural Earth 50m Gulf, producers, 21-mile caliper, twin 2-mile lanes), `#zone-d2-*` (Beat 15 Asia arc), `#zone-e-map-*` (Beat 16 Arabian pipelines) | `registerCartography(masterTl, ctx)` |
| **`dataviz`** | `src/modules/zoneD_dots.js`, `src/modules/zoneE_bypass.js`, `assets/svg/oil_dot_grid_100.svg`, `assets/svg/bypass_pipeline_table.svg` | `#zone-d1-*` (Beats 12–14: 10×10 100-dot grid & LNG bar), `#zone-e-table-*` (Beats 17–20: dashed-leader table, gap bar, closing thesis card) | `registerDataViz(masterTl, ctx)` |
| **`audio-master`** | `scripts/build_audio.py`, `assets/audio/vo_master.wav`, `assets/audio/music_bed.wav`, `assets/audio/foley_stems.wav`, `assets/audio/final_mix_60s.wav` | Audio stems & exact `29.52s–31.00s` dead-silence automation + 5-frame shutter sync | Outputs verified `60.00s` `48kHz` WAV + beat sync JSON `assets/audio/vo_timestamps.json` |
| **`qa-verifier`** | `scripts/qa_verify.mjs`, `qa/frames/*.png`, `qa/contact_sheet_render.jpg` | Read-only audit across all modules | Runs `npx hyperframes check --json`, renders 20 beat check-frames via `window.__setTime(t)`, verifies 0 visual overlaps & exact `30.0s` freeze |

### 6.3 Shared Token Contract (`src/config/tokens.js`)

All modules import frozen immutable tokens — zero magic hex codes or hardcoded beat times scattered across files:
- `PALETTE`: `paper: "#EFECE4"`, `paperWarm: "#FDF6DD"`, `manila: "#E4D4AC"`, `parchment: "#DDC994"`, `newsprint: "#E6E6E6"`, `walnut: "#8B5029"`, `ink: "#29231B"`, `bodyInk: "#383838"`, `hairline: "#2D291C"`, `pillDark: "#1C1C1C"`, `voxYellow: "#E5DA00"`, `voxYellowBright: "#FDF001"`, `dashYellow: "#F5F222"`, `coral: "#E17056"`, `crimson: "#CC1A08"`, `alertRed: "#DE1F10"`, `amber: "#E99E22"`, `barOrange: "#E48814"`, `ochre: "#C28242"`, `teal: "#11A0D1"`, `cyanLight: "#68C8DF"`, `slateCyan: "#58ABC0"`, `water: "#77A7D3"`, `coast: "#7E7D60"`, `grayMuted: "#565656"`, `whiteStroke: "#FCFCFA"`.
- `BEATS`: frozen array of `{ id, start, end, startFrame, endFrame }` locked to `25 fps` (`0–1499`).
- `EASE`: `{ out: "power3.out", sharpOut: "power4.out", glide: "power2.inOut", cut: "steps(1)", linear: "none" }`.

---

## 7. Visual Pre-Visualization & Approval Gate

Before fetching Natural Earth 50m GeoJSON, downloading Wikimedia Commons archival media, generating Nano Banana 3 assets, or writing HyperFrames/GSAP code, inspect the rendered 4×5 storyboard preview at:

- **[`./qa/storyboard_preview.jpg`](./qa/storyboard_preview.jpg)** — all 20 numbered beats rendered in our exact `#EFECE4` archival paper palette showing exact framing, typography hierarchy, Persian Gulf / Musandam / Arabian map crops, archival dossier boxes, `10×10` data-dot layout, bypass dashed-leader table, beat timestamps, dead-silence freeze marker, and **Spatial Join #1–#4 directional motion arrows**.
