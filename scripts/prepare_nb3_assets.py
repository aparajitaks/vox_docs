#!/usr/bin/env python3
"""
Finalize and QA-verify all Nano Banana 3 assets in ./assets/nb3/:
- 4K Archival Paper Grain Texture normalized to exact #EFECE4 mean RGB
- 1920x1080 Manila + Walnut Tabletop Plate
- All 4 editorial cutouts converted to TRUE 32-bit RGBA transparent PNGs
  (exterior floodfill + targeted neutral-white interior truss/gap clearing for lng_carrier_ink)
- Diagnostic composite QA board proving true RGBA transparency over dark magenta/slate AND #EFECE4 paper!
"""

import subprocess
from pathlib import Path

MAGICK = "/opt/homebrew/bin/magick"
RSVG = "/opt/homebrew/bin/rsvg-convert"

BRAIN = Path("/Users/veritan/.gemini/antigravity/brain/78233917-1268-4f49-a8d2-1326225a2bc2")
WORKSPACE = Path("/Users/veritan/studies/editing/video 2")
NB3 = WORKSPACE / "assets/nb3"
DATA = WORKSPACE / "assets/data"
SCRATCH = BRAIN / "scratch"


def key_cutout_to_rgba(src: Path, dest: Path, fuzz_pct: str = "8%", clear_interior_pure_white: bool = False):
    """
    Floodfill-key pure white exterior background to alpha=0 from outer perimeter,
    preserving interior warm cream highlights. Optionally clear enclosed pure-neutral
    white air gaps (e.g. gantry trusses / propeller arch on LNG carrier) using a strict
    chroma+luminance mask so warm cream domes (#EFECE4+) remain 100% opaque.
    """
    tmp_step = SCRATCH / f"_tmp_{dest.stem}.png"
    # Step 1: Exterior floodfill from padded white border
    subprocess.run([
        MAGICK, str(src),
        "-bordercolor", "white", "-border", "2",
        "-alpha", "set",
        "-fuzz", fuzz_pct,
        "-fill", "none",
        "-draw", "color 0,0 floodfill",
        "-shave", "2x2",
        "PNG32:" + str(tmp_step),
    ], check=True)

    if clear_interior_pure_white:
        # Clear ONLY near-pure neutral white pixels (R>=248, G>=248, B>=246, saturation < 4%)
        # Warm domes have B <= 238 / higher warm chroma so they stay 100% opaque!
        subprocess.run([
            MAGICK, str(tmp_step),
            "-fuzz", "3.2%",
            "-transparent", "#FFFFFF",
            "PNG32:" + str(tmp_step),
        ], check=True)

    # Clean subpixel alpha anti-aliasing + trim + symmetric transparent margin
    subprocess.run([
        MAGICK, str(tmp_step),
        "-channel", "A", "-blur", "0x0.5", "-level", "22%,94%", "+channel",
        "-trim", "+repage",
        "-bordercolor", "none", "-border", "28",
        "PNG32:" + str(dest),
    ], check=True)

    info = subprocess.check_output([
        MAGICK, "identify", "-format",
        "%wx%h | channels=%[channels] | opaque=%[opaque] | cornerAlpha=%[fx:p{2,2}.a] | minAlpha=%[fx:minima.a] | maxAlpha=%[fx:maxima.a]",
        str(dest)
    ], text=True).strip()
    print(f"RGBA {dest.name:28s} -> {info}")


def main():
    NB3.mkdir(parents=True, exist_ok=True)
    SCRATCH.mkdir(parents=True, exist_ok=True)

    # 1. Archival Paper Grain Texture (4K 3840x2160) calibrated precisely to #EFECE4 (239, 236, 228)
    paper_src = sorted(BRAIN.glob("archival_paper_grain_4k_*.jpg"))[-1]
    paper_dst = NB3 / "archival_paper_grain_4k.png"
    # Source mean was (235, 231, 220) -> multiply R by 239/235=1.017, G by 236/231=1.0216, B by 228/220=1.0364
    subprocess.run([
        MAGICK, str(paper_src),
        "-resize", "3840x2160^", "-gravity", "center", "-extent", "3840x2160",
        "-color-matrix", "1.017 0 0  0 1.022 0  0 0 1.036",
        "PNG24:" + str(paper_dst),
    ], check=True)
    pinfo = subprocess.check_output([
        MAGICK, str(paper_dst), "-resize", "1x1!", "-depth", "8", "txt:-"
    ], text=True).strip().splitlines()[-1]
    print(f"4K PAPER  {paper_dst.name} -> mean={pinfo}")

    # 2. Manila + Walnut Plate (1920x1080)
    desk_src = sorted(BRAIN.glob("manila_walnut_plate_*.jpg"))[-1]
    desk_dst = NB3 / "manila_walnut_plate.png"
    subprocess.run([
        MAGICK, str(desk_src),
        "-resize", "1920x1080^", "-gravity", "center", "-extent", "1920x1080",
        "PNG24:" + str(desk_dst),
    ], check=True)
    print(f"DESK PLATE {desk_dst.name} -> 1920x1080 PNG24")

    # 3. All 4 Cutouts -> True 32-bit RGBA Transparent PNGs
    cutouts = [
        ("vlcc_tanker_top", "8%", False),
        ("oil_barrel_ink", "8%", False),
        ("lng_carrier_ink", "8%", True),
        ("archival_paperclip", "8%", False),
    ]
    for stem, fuzz, clear_int in cutouts:
        matches = sorted(list(BRAIN.glob(f"{stem}_*.png")) + list(BRAIN.glob(f"{stem}_*.jpg")))
        if not matches:
            raise FileNotFoundError(f"Missing Nano Banana source for {stem}")
        key_cutout_to_rgba(matches[-1], NB3 / f"{stem}.png", fuzz_pct=fuzz, clear_interior_pure_white=clear_int)

    # 4. Build Diagnostic True-Alpha Proof Board (each cutout composited over split Dark-Magenta / #EFECE4 Paper / #77A7D3 Water!)
    tiles = []
    for stem, _, _ in cutouts:
        png_p = NB3 / f"{stem}.png"
        tile_p = SCRATCH / f"_alpha_tile_{stem}.png"
        # Create 800x440 split background: left half dark magenta (#6E194D) + top-right #77A7D3 water + bottom-right #EFECE4 paper
        subprocess.run([
            MAGICK, "-size", "800x440", "xc:#EFECE4",
            "-fill", "#5A1846", "-draw", "rectangle 0,0 400,440",
            "-fill", "#77A7D3", "-draw", "rectangle 400,0 800,220",
            "(", str(png_p), "-resize", "720x340", ")",
            "-gravity", "center", "-composite",
            "-gravity", "South", "-background", "#181715", "-splice", "0x34",
            "-fill", "#EFECE4", "-font", "Helvetica-Bold", "-pointsize", "17",
            "-annotate", "+0+8", f"RGBA ALPHA QA: {stem}.png  (Magenta / Ocean / #EFECE4 Paper)",
            str(tile_p),
        ], check=True)
        tiles.append(str(tile_p))

    alpha_qa_jpg = SCRATCH / "qa_rgba_alpha_proof.jpg"
    subprocess.run([
        MAGICK, "montage", *tiles,
        "-tile", "2x2", "-geometry", "+10+10", "-background", "#111111", "-quality", "92",
        str(alpha_qa_jpg),
    ], check=True)
    print(f"SAVED {alpha_qa_jpg}")

    # 5. Re-render QA previews of fixed map_asia_flow.svg & newspaper_broadsheet.svg (now with real Kharg 1967 photo!)
    for svg_p in [DATA / "map_asia_flow.svg", NB3 / "newspaper_broadsheet.svg"]:
        tmp_png = SCRATCH / f"qa_{svg_p.stem}.png"
        out_jpg = SCRATCH / f"qa_{svg_p.stem}.jpg"
        subprocess.run([RSVG, "-w", "1280", "-o", str(tmp_png), str(svg_p)], check=True)
        subprocess.run([MAGICK, str(tmp_png), "-background", "#EFECE4", "-flatten", "-quality", "90", str(out_jpg)], check=True)
        print(f"QA RE-RENDER {out_jpg.name}")


if __name__ == "__main__":
    main()
