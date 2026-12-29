#!/usr/bin/env python3
"""
Generate the 4 layered editorial SVG infographic components in ./assets/nb3/
with LIVE EDITABLE <text> elements, semantic GSAP-ready <g id="..."> layers,
soft physical paper shadows, and exact STYLE_BIBLE.md HEX tokens:
  1. ./assets/nb3/newspaper_broadsheet.svg   (Beats 01-03 + Join #1 extending column rules)
  2. ./assets/nb3/hormuz_caliper_lanes.svg   (Beats 07-08 + Join #3 aligned outbound lane)
  3. ./assets/nb3/oil_dot_grid_100.svg       (Beats 12-14: 100 individual circles + LNG bar)
  4. ./assets/nb3/bypass_pipeline_table.svg  (Beats 17-18: dashed-leader table + gap bar)
"""

from pathlib import Path

WORKSPACE = Path("/Users/veritan/studies/editing/video 2")
NB3_DIR = WORKSPACE / "assets/nb3"

C = {
    "paper": "#EFECE4",
    "paper_warm": "#FDF6DD",
    "newsprint": "#E6E6E6",
    "ink": "#29231B",
    "body": "#383838",
    "hairline": "#2D291C",
    "pill": "#1C1C1C",
    "yellow": "#E5DA00",
    "yellow_bright": "#FDF001",
    "dash_yellow": "#D9C800",
    "coral": "#E17056",
    "crimson": "#CC1A08",
    "amber": "#E99E22",
    "orange": "#E48814",
    "teal": "#11A0D1",
    "cyan_light": "#68C8DF",
    "gray": "#565656",
    "white": "#FCFCFA",
}

PAPER_SHADOW_DEF = """
  <defs>
    <filter id="soft-paper-shadow" x="-8%" y="-8%" width="118%" height="122%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#29231B" flood-opacity="0.14"/>
    </filter>
    <filter id="subtle-card-shadow" x="-6%" y="-6%" width="114%" height="118%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#29231B" flood-opacity="0.10"/>
    </filter>
  </defs>
"""


def write_newspaper_broadsheet():
    # Live editable 1920x1080 archival newspaper broadsheet with column rules engineered to extend into Join #1!
    body_left = [
        "LONDON — Global crude benchmarks surged in early",
        "trading after maritime insurers warned that naval",
        "skirmishes near the mouth of the Persian Gulf could",
        "disrupt daily tanker transits bound for Asia and",
        "Europe. Nearly every major Gulf exporter relies on",
        "this single waterway, leaving commercial shippers",
        "with minimal maritime detour options if mines or",
        "patrol boats close the narrow shipping corridors.",
        "Shipping registries report dozens of Very Large",
        "Crude Carriers queueing off Fujairah awaiting",
        "escort clearance through the congested passage.",
    ]
    body_right = [
        "WASHINGTON — Energy analysts at the U.S. Energy",
        "Information Administration noted that roughly",
        "twenty million barrels of petroleum liquids transit",
        "the strait each day—equivalent to one-fifth of",
        "worldwide consumption. Even full deployment of",
        "overland Arabian pipelines would offset only a",
        "small fraction of disrupted maritime cargo.",
        "Meanwhile, liquefied natural gas tankers departing",
        "Qatar possess zero pipeline alternative, heightening",
        "supply anxiety across Tokyo, Seoul, Mumbai, and",
        "Shanghai refineries dependent on Gulf feedstocks.",
    ]
    left_txt = "\n".join(
        f'        <text x="272" y="{474 + i*34}" font-family="Georgia, \'Source Serif 4\', serif" font-size="18.5" fill="{C["body"]}">{line}</text>'
        for i, line in enumerate(body_left)
    )
    right_txt = "\n".join(
        f'        <text x="1220" y="{474 + i*34}" font-family="Georgia, \'Source Serif 4\', serif" font-size="18.5" fill="{C["body"]}">{line}</text>'
        for i, line in enumerate(body_right)
    )
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" id="svg-newspaper-broadsheet" width="1920" height="1080" viewBox="0 0 1920 1080">
{PAPER_SHADOW_DEF}
  <g id="broadsheet-card" filter="url(#soft-paper-shadow)">
    <rect id="broadsheet-paper" x="210" y="76" width="1500" height="928" fill="{C["newsprint"]}" stroke="{C["hairline"]}" stroke-width="1.5"/>

    <!-- Masthead (Live Editable Text) -->
    <g id="broadsheet-masthead">
      <text x="960" y="138" text-anchor="middle" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="700" font-size="22" letter-spacing="8" fill="{C["ink"]}">GLOBAL ENERGY DISPATCH</text>
      <text x="272" y="138" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="14" letter-spacing="2" fill="{C["gray"]}">MARITIME BRIEF</text>
      <text x="1648" y="138" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="14" letter-spacing="2" fill="{C["gray"]}">PERSIAN GULF</text>
      <line x1="258" y1="158" x2="1662" y2="158" stroke="{C["ink"]}" stroke-width="3"/>
      <line x1="258" y1="166" x2="1662" y2="166" stroke="{C["ink"]}" stroke-width="1"/>
    </g>

    <!-- Primary Editorial Serif Headline (Generous Breathing Room) -->
    <g id="broadsheet-headline">
      <text x="960" y="264" text-anchor="middle" font-family="Georgia, 'Source Serif 4', serif" font-weight="700" font-size="68" letter-spacing="-0.5" fill="{C["ink"]}">Oil Markets Brace Over</text>
      <text x="960" y="346" text-anchor="middle" font-family="Georgia, 'Source Serif 4', serif" font-weight="700" font-size="68" letter-spacing="-0.5" fill="{C["ink"]}">21-Mile Chokepoint</text>
    </g>

    <!-- Multiply Vox Yellow Highlighter Sweep Layer (Animated via scaleX in GSAP!) -->
    <g id="broadsheet-highlights" style="mix-blend-mode: multiply;">
      <rect id="hl-line-1" x="458" y="206" width="1004" height="72" fill="{C["yellow"]}"/>
      <rect id="hl-line-2" x="564" y="288" width="792" height="72" fill="{C["yellow"]}"/>
    </g>

    <!-- Horizontal & Vertical Column Rules (Extend Seamlessly into Map Graticules in Spatial Join #1!) -->
    <g id="broadsheet-column-rules" stroke="{C["hairline"]}" stroke-width="1.6">
      <line id="rule-h-top" x1="258" y1="406" x2="1662" y2="406"/>
      <line id="rule-h-bot" x1="258" y1="910" x2="1662" y2="910"/>
      <line id="rule-v-left" x1="726" y1="426" x2="726" y2="896"/>
      <line id="rule-v-right" x1="1194" y1="426" x2="1194" y2="896"/>
    </g>

    <!-- Three-Column Live Editable Copy & Archival Photo Slot -->
    <g id="broadsheet-copy">
      <g id="col-left">
{left_txt}
      </g>
      <g id="col-center">
        <rect x="752" y="446" width="416" height="264" fill="#363532" stroke="{C["hairline"]}" stroke-width="1.2"/>
        <image href="../archive/kharg_terminal_1967.jpg" x="752" y="446" width="416" height="264" preserveAspectRatio="xMidYMid slice"/>
        <text x="752" y="738" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="700" font-size="14" letter-spacing="1.2" fill="{C["ink"]}">ARCHIVAL: KHARG OIL TERMINAL (1967)</text>
        <text x="752" y="766" font-family="Georgia, serif" font-style="italic" font-size="17" fill="{C["body"]}">Crude supertankers loading inside the Gulf</text>
        <text x="752" y="792" font-family="Georgia, serif" font-style="italic" font-size="17" fill="{C["body"]}">must exit through the 21-mile Hormuz throat.</text>
      </g>
      <g id="col-right">
{right_txt}
      </g>
    </g>
  </g>
</svg>
"""
    (NB3_DIR / "newspaper_broadsheet.svg").write_text(svg, encoding="utf-8")
    print("WROTE assets/nb3/newspaper_broadsheet.svg")


def write_hormuz_caliper_lanes():
    # Layered 1920x1080 overlay for Beat 07 (21-mile caliper) and Beat 08 (decluttered twin 2-mile lanes exiting y=540!)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" id="svg-hormuz-caliper-lanes" width="1920" height="1080" viewBox="0 0 1920 1080">
{PAPER_SHADOW_DEF}
  <!-- Layer 1 (Beat 07): 21-Mile Chokepoint Dimension Caliper -->
  <g id="layer-caliper-21mi">
    <g id="caliper-bracket" stroke="{C["ink"]}" stroke-width="5" stroke-linecap="square">
      <line x1="990" y1="305" x2="1055" y2="595"/>
      <line x1="958" y1="312" x2="1022" y2="298"/>
      <line x1="1023" y1="602" x2="1087" y2="588"/>
    </g>
    <line id="caliper-leader" x1="1025" y1="450" x2="1142" y2="424" stroke="{C["ink"]}" stroke-width="3"/>
    <g id="caliper-badge" filter="url(#subtle-card-shadow)">
      <rect x="1142" y="352" width="388" height="132" fill="{C["yellow_bright"]}" stroke="{C["ink"]}" stroke-width="3"/>
      <text x="1336" y="424" text-anchor="middle" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="56" letter-spacing="2" fill="{C["ink"]}">21 MILES</text>
      <text x="1336" y="464" text-anchor="middle" font-family="Georgia, 'Source Serif 4', serif" font-style="italic" font-size="26" fill="{C["body"]}">~39 km at narrowest pinch</text>
    </g>
  </g>

  <!-- Layer 2 (Beat 08): Decluttered Twin 2-Mile IMO Traffic Separation Scheme Lanes (Outbound exits at exact y=540 midline for Join #3!) -->
  <g id="layer-imo-lanes">
    <path id="lane-inbound" d="M 80,740 Q 700,415 1110,425 Q 1470,435 1920,468" fill="none" stroke="{C["teal"]}" stroke-width="24" stroke-opacity="0.92" stroke-linecap="round"/>
    <path id="lane-buffer" d="M 80,780 Q 700,460 1110,470 Q 1470,482 1920,504" fill="none" stroke="{C["crimson"]}" stroke-width="5" stroke-dasharray="16 12"/>
    <path id="lane-outbound" d="M 80,820 Q 700,505 1110,515 Q 1470,530 1920,540" fill="none" stroke="{C["amber"]}" stroke-width="24" stroke-opacity="0.96" stroke-linecap="round"/>

    <!-- Clean Borderless Hairline Callouts (Live Editable Text) -->
    <g id="lane-callouts">
      <line x1="1180" y1="410" x2="1260" y2="256" stroke="{C["ink"]}" stroke-width="2.6"/>
      <circle cx="1180" cy="410" r="6" fill="{C["teal"]}"/>
      <text x="1276" y="264" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="2.5" fill="{C["ink"]}">INBOUND  2 MI</text>

      <line x1="1450" y1="548" x2="1504" y2="778" stroke="{C["ink"]}" stroke-width="2.6"/>
      <circle cx="1450" cy="548" r="6" fill="{C["amber"]}"/>
      <text x="1420" y="820" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="2.5" fill="{C["ink"]}">OUTBOUND  2 MI</text>

      <line x1="435" y1="628" x2="368" y2="500" stroke="{C["crimson"]}" stroke-width="2.6"/>
      <circle cx="435" cy="628" r="6" fill="{C["crimson"]}"/>
      <text x="128" y="492" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="26" letter-spacing="2" fill="{C["crimson"]}">2-MI BUFFER</text>

      <text x="1848" y="1032" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="20" fill="{C["ink"]}" opacity="0.72">Source: IMO / U.S. EIA</text>
    </g>
  </g>
</svg>
"""
    (NB3_DIR / "hormuz_caliper_lanes.svg").write_text(svg, encoding="utf-8")
    print("WROTE assets/nb3/hormuz_caliper_lanes.svg")


def write_oil_dot_grid_100():
    # Layered 1920x1080 10x10 (100 individual dots) Global Oil Grid + Paired LNG Block Bar (Beats 12-14)
    dots = []
    gx0, gy0, step = 800, 152, 82
    for row in range(10):
        for col in range(10):
            idx = row * 10 + col
            cx = gx0 + col * step
            cy = gy0 + row * step
            is_hormuz = row >= 8  # bottom 2 rows = 20 of 100 dots (20% global petroleum)
            fill = C["amber"] if is_hormuz else C["gray"]
            op = "1.0" if is_hormuz else "0.26"
            dots.append(f'      <circle id="oil-dot-{idx:02d}" data-active="{1 if is_hormuz else 0}" cx="{cx}" cy="{cy}" r="24" fill="{fill}" fill-opacity="{op}"/>')
    dots_xml = "\n".join(dots)

    lng_blocks = []
    for seg in range(10):
        sx = 172 + seg * 46
        fill = C["teal"] if seg < 2 else C["gray"]
        op = "0.96" if seg < 2 else "0.22"
        lng_blocks.append(f'      <rect id="lng-seg-{seg}" x="{sx}" y="790" width="38" height="58" fill="{fill}" fill-opacity="{op}"/>')
    lng_xml = "\n".join(lng_blocks)

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" id="svg-oil-dot-grid-100" width="1920" height="1080" viewBox="0 0 1920 1080">
{PAPER_SHADOW_DEF}
  <rect width="1920" height="1080" fill="{C["paper"]}"/>

  <!-- Vertical Axis Rule Continuing Down from Beat 11 Crimson Freeze (Join #4A) -->
  <line id="join4a-axis" x1="712" y1="0" x2="712" y2="1080" stroke="{C["hairline"]}" stroke-opacity="0.28" stroke-width="2.5"/>

  <!-- Left Editorial Stat Column (Live Editable Text) -->
  <g id="oil-stats-col">
    <text x="172" y="198" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="112" letter-spacing="-2" fill="{C["ink"]}">20M</text>
    <text x="172" y="248" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="700" font-size="28" letter-spacing="4" fill="{C["body"]}">BARRELS PER DAY</text>
    <text x="172" y="302" font-family="Georgia, 'Source Serif 4', serif" font-style="italic" font-size="24" fill="{C["gray"]}">Each dot = 1% of global daily oil demand</text>

    <!-- Vox Yellow 1-in-5 Callout Pill -->
    <g id="oil-share-callout" filter="url(#subtle-card-shadow)">
      <rect x="172" y="356" width="446" height="92" fill="{C["yellow_bright"]}"/>
      <text x="196" y="418" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="48" letter-spacing="1" fill="{C["ink"]}">20% OF EARTH</text>
    </g>
    <text x="172" y="492" font-family="Georgia, 'Source Serif 4', serif" font-size="28" fill="{C["ink"]}">One in every five barrels consumed</text>

    <line x1="172" y1="564" x2="626" y2="564" stroke="{C["hairline"]}" stroke-opacity="0.3" stroke-width="1.8"/>

    <!-- Paired LNG Metric Sub-Block (Beat 14) -->
    <g id="lng-subblock">
      <text x="172" y="622" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="22" letter-spacing="3.5" fill="{C["teal"]}">LIQUEFIED NATURAL GAS (LNG)</text>
      <text x="172" y="718" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="84" fill="{C["ink"]}">20%</text>
      <text x="364" y="684" font-family="Georgia, 'Source Serif 4', serif" font-size="26" fill="{C["body"]}">of global LNG trade</text>
      <text x="364" y="718" font-family="Georgia, 'Source Serif 4', serif" font-style="italic" font-size="22" fill="{C["gray"]}">Mostly Qatar • Zero detour</text>
{lng_xml}
      <rect x="166" y="784" width="96" height="70" fill="none" stroke="{C["ink"]}" stroke-width="3"/>
    </g>
  </g>

  <!-- Right 10x10 Orthogonal Data-Dot Matrix (100 Individual Circles) -->
  <g id="oil-matrix-group">
{dots_xml}
    <!-- Crisp Vox Yellow Bounding Box Framing the 20 Hormuz Dots -->
    <rect id="oil-20-frame" x="{gx0 - 38}" y="{gy0 + 8*step - 38}" width="{9*step + 76}" height="{1*step + 76}" fill="none" stroke="{C["yellow_bright"]}" stroke-width="7"/>
  </g>

  <!-- Source Citation -->
  <text x="1792" y="1028" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="20" fill="{C["gray"]}">Source: U.S. Energy Information Administration (EIA), IEA</text>
</svg>
"""
    (NB3_DIR / "oil_dot_grid_100.svg").write_text(svg, encoding="utf-8")
    print("WROTE assets/nb3/oil_dot_grid_100.svg")


def write_bypass_pipeline_table():
    # Layered 1920x1080 Dashed-Leader Comparison Table (Beat 17) + Unbypassable Gap Bar (Beat 18)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" id="svg-bypass-pipeline-table" width="1920" height="1080" viewBox="0 0 1920 1080">
{PAPER_SHADOW_DEF}
  <rect width="1920" height="1080" fill="{C["paper"]}"/>

  <!-- Table Header (Generous Breathing Room) -->
  <g id="bypass-header">
    <text x="160" y="148" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="32" letter-spacing="5" fill="{C["ink"]}">DAILY TRANSIT VS. SPARE BYPASS CAPACITY</text>
    <line x1="160" y1="176" x2="1760" y2="176" stroke="{C["hairline"]}" stroke-width="2.5"/>
  </g>

  <!-- 3-Row QMb 03:12-Style Dashed-Leader Table (Live Editable Text) -->
  <g id="bypass-rows">
    <g id="row-hormuz">
      <text x="160" y="286" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="38" letter-spacing="1.5" fill="{C["ink"]}">HORMUZ OIL FLOW</text>
      <line x1="650" y1="274" x2="1220" y2="274" stroke="{C["dash_yellow"]}" stroke-width="5" stroke-dasharray="14 10"/>
      <text x="1590" y="288" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="60" fill="{C["orange"]}">~20.0M</text>
      <text x="1612" y="286" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="30" fill="{C["gray"]}">bbl/d</text>
    </g>

    <g id="row-pipelines">
      <text x="160" y="408" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="38" letter-spacing="1.5" fill="{C["ink"]}">SPARE PIPELINES</text>
      <line x1="650" y1="396" x2="1175" y2="396" stroke="{C["dash_yellow"]}" stroke-width="5" stroke-dasharray="14 10"/>
      <text x="1590" y="410" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="60" fill="{C["teal"]}">~2.6–4.2M</text>
      <text x="1612" y="408" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="30" fill="{C["gray"]}">bbl/d</text>
    </g>

    <g id="row-lng">
      <text x="160" y="530" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="38" letter-spacing="1.5" fill="{C["crimson"]}">QATAR LNG BYPASS</text>
      <line x1="650" y1="518" x2="1220" y2="518" stroke="{C["dash_yellow"]}" stroke-width="5" stroke-dasharray="14 10"/>
      <text x="1590" y="532" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="60" fill="{C["crimson"]}">0.0</text>
      <text x="1612" y="530" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="30" fill="{C["crimson"]}">bypass</text>
    </g>
  </g>

  <!-- Beat 18: Unbypassable Deficit Proportion Bar & Caliper Bracket -->
  <g id="deficit-section">
    <g id="deficit-bar" filter="url(#subtle-card-shadow)">
      <rect id="bar-bypass" x="160" y="636" width="256" height="122" fill="{C["teal"]}"/>
      <rect id="bar-stranded" x="416" y="636" width="1344" height="122" fill="{C["coral"]}"/>
      <text x="288" y="712" text-anchor="middle" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="34" fill="{C["white"]}">~16%</text>
      <text x="1088" y="712" text-anchor="middle" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="44" letter-spacing="1.5" fill="{C["white"]}">~16M+ BARRELS/DAY STRANDED</text>
    </g>

    <path id="deficit-bracket" d="M 416,784 L 416,808 L 1760,808 L 1760,784" fill="none" stroke="{C["crimson"]}" stroke-width="4.5"/>
    <text x="1088" y="856" text-anchor="middle" font-family="Georgia, 'Source Serif 4', serif" font-weight="700" font-size="34" fill="{C["crimson"]}">Nowhere else to go</text>

    <g id="lng-stranded-strip">
      <rect x="160" y="902" width="1600" height="72" fill="{C["ink"]}"/>
      <text x="960" y="948" text-anchor="middle" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-weight="800" font-size="28" letter-spacing="3.5" fill="{C["yellow_bright"]}">QATAR LNG (20% OF GLOBAL SUPPLY): 100% STRANDED</text>
    </g>
  </g>

  <text x="1760" y="1032" text-anchor="end" font-family="'Helvetica Neue', Inter, Arial, sans-serif" font-size="20" fill="{C["gray"]}">Source: U.S. EIA / IEA Chokepoint Analysis</text>
</svg>
"""
    (NB3_DIR / "bypass_pipeline_table.svg").write_text(svg, encoding="utf-8")
    print("WROTE assets/nb3/bypass_pipeline_table.svg")


def main():
    NB3_DIR.mkdir(parents=True, exist_ok=True)
    write_newspaper_broadsheet()
    write_hormuz_caliper_lanes()
    write_oil_dot_grid_100()
    write_bypass_pipeline_table()


if __name__ == "__main__":
    main()
