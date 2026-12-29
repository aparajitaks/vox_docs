#!/usr/bin/env python3
"""
Pre-project & cleanly simplify real Natural Earth 50m GeoJSON layers from ./assets/data/
into razor-sharp, lightweight, semantically-ID'd SVG maps for HyperFrames + GSAP:
  1. ./assets/data/map_persian_gulf.svg   (Beats 04-08: Gulf, Musandam pinch, 6 producers)
  2. ./assets/data/map_asia_flow.svg      (Beat 15: Indian Ocean -> China/India/Japan/S.Korea)
  3. ./assets/data/map_arabia_bypass.svg  (Beat 16: Arabian Peninsula + Petroline & Fujairah bypass)
  4. ./assets/data/map_coords.json        (Exact projected pixel coordinates for cities, pins & pipelines)
"""

import json
import math
from pathlib import Path

WORKSPACE = Path("/Users/veritan/studies/editing/video 2")
DATA_DIR = WORKSPACE / "assets/data"

# Palette from STYLE_BIBLE.md
C = {
    "water": "#77A7D3",
    "parchment": "#DDC994",
    "manila": "#E4D4AC",
    "coast": "#7E7D60",
    "border": "#7E7D60",
    "hairline": "#2D291C",
    "ink": "#29231B",
    "ochre": "#C28242",
    "coral": "#E17056",
    "amber": "#E99E22",
    "teal": "#11A0D1",
    "crimson": "#CC1A08",
}


def merc_y(lat_deg: float) -> float:
    lat = max(-85.0, min(85.0, lat_deg))
    rad = math.radians(lat)
    return math.log(math.tan(math.pi / 4.0 + rad / 2.0))


class MercatorProj:
    def __init__(self, lon_min, lon_max, lat_min, lat_max, width=1920.0, height=1080.0, mode="cover"):
        self.lon_min = lon_min
        self.lon_max = lon_max
        self.lat_min = lat_min
        self.lat_max = lat_max
        self.width = width
        self.height = height
        self.x0 = math.radians(lon_min)
        self.x1 = math.radians(lon_max)
        self.y0 = merc_y(lat_min)
        self.y1 = merc_y(lat_max)
        # Uniform aspect-preserving scale centered inside width x height
        sx = width / (self.x1 - self.x0)
        sy = height / (self.y1 - self.y0)
        self.scale = min(sx, sy) if mode == "contain" else max(sx, sy)
        self.cx = (self.x0 + self.x1) / 2.0
        self.cy = (self.y0 + self.y1) / 2.0

    def project(self, lon: float, lat: float) -> tuple[float, float]:
        x = (math.radians(lon) - self.cx) * self.scale + self.width / 2.0
        y = self.height / 2.0 - (merc_y(lat) - self.cy) * self.scale
        return (x, y)

    def bbox_intersects(self, coords_flat: list[tuple[float, float]], pad_deg: float = 2.0) -> bool:
        lons = [p[0] for p in coords_flat]
        lats = [p[1] for p in coords_flat]
        if max(lons) < self.lon_min - pad_deg or min(lons) > self.lon_max + pad_deg:
            return False
        if max(lats) < self.lat_min - pad_deg or min(lats) > self.lat_max + pad_deg:
            return False
        return True


def perp_dist(pt, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    if dx == 0 and dy == 0:
        return math.hypot(pt[0] - a[0], pt[1] - a[1])
    t = ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))


def simplify_dp(pts: list[tuple[float, float]], eps: float) -> list[tuple[float, float]]:
    if len(pts) <= 2 or eps <= 0:
        return pts
    dmax = 0.0
    idx = 0
    for i in range(1, len(pts) - 1):
        d = perp_dist(pts[i], pts[0], pts[-1])
        if d > dmax:
            dmax = d
            idx = i
    if dmax > eps:
        left = simplify_dp(pts[: idx + 1], eps)
        right = simplify_dp(pts[idx:], eps)
        return left[:-1] + right
    return [pts[0], pts[-1]]


def ring_to_path(ring: list[list[float]], proj: MercatorProj, eps: float, close: bool = True) -> str:
    # Fast bbox reject
    pts_ll = [(p[0], p[1]) for p in ring]
    if not proj.bbox_intersects(pts_ll, pad_deg=4.0):
        return ""
    pts_xy = [proj.project(lon, lat) for lon, lat in pts_ll]
    # Keep only if at least one point or bbox overlaps [-400, W+400] x [-400, H+400]
    xs = [p[0] for p in pts_xy]
    ys = [p[1] for p in pts_xy]
    if max(xs) < -400 or min(xs) > proj.width + 400 or max(ys) < -400 or min(ys) > proj.height + 400:
        return ""
    simp = simplify_dp(pts_xy, eps)
    if close and len(simp) < 3:
        return ""
    if not close and len(simp) < 2:
        return ""
    # Drop tiny sub-pixel slivers
    if close and (max(p[0] for p in simp) - min(p[0] for p in simp) < 1.2 and max(p[1] for p in simp) - min(p[1] for p in simp) < 1.2):
        return ""
    cmds = [f"M{simp[0][0]:.1f},{simp[0][1]:.1f}"]
    for p in simp[1:]:
        cmds.append(f"L{p[0]:.1f},{p[1]:.1f}")
    if close:
        cmds.append("Z")
    return "".join(cmds)


def geom_to_path(geom: dict, proj: MercatorProj, eps: float) -> str:
    gtype = geom["type"]
    coords = geom["coordinates"]
    segs = []
    if gtype == "Polygon":
        for ring in coords:
            s = ring_to_path(ring, proj, eps, close=True)
            if s:
                segs.append(s)
    elif gtype == "MultiPolygon":
        for poly in coords:
            for ring in poly:
                s = ring_to_path(ring, proj, eps, close=True)
                if s:
                    segs.append(s)
    elif gtype == "LineString":
        s = ring_to_path(coords, proj, eps, close=False)
        if s:
            segs.append(s)
    elif gtype == "MultiLineString":
        for line in coords:
            s = ring_to_path(line, proj, eps, close=False)
            if s:
                segs.append(s)
    return " ".join(segs)


def build_svg_map(
    out_path: Path,
    proj: MercatorProj,
    countries_fc: dict,
    coast_fc: dict,
    borders_fc: dict,
    grat_fc: dict,
    eps_poly: float,
    eps_line: float,
    key_points: dict[str, tuple[float, float]],
    map_id: str,
) -> dict:
    w, h = int(proj.width), int(proj.height)
    grat_paths = []
    for f in grat_fc["features"]:
        d = geom_to_path(f["geometry"], proj, eps_line)
        if d:
            lbl = f["properties"].get("display", "")
            grat_paths.append((lbl, d))

    country_els = []
    for f in countries_fc["features"]:
        props = f["properties"]
        iso = props.get("ISO_A3") or props.get("ADM0_A3") or props.get("SU_A3") or "UNK"
        if iso == "-99":
            iso = props.get("ADM0_A3") or "UNK"
        name = props.get("NAME") or iso
        d = geom_to_path(f["geometry"], proj, eps_poly)
        if d:
            safe_iso = "".join(ch for ch in iso if ch.isalnum())
            country_els.append((safe_iso, name, d))

    coast_segs = []
    for f in coast_fc["features"]:
        d = geom_to_path(f["geometry"], proj, eps_line)
        if d:
            coast_segs.append(d)

    border_segs = []
    for f in borders_fc["features"]:
        d = geom_to_path(f["geometry"], proj, eps_line)
        if d:
            border_segs.append(d)

    projected_pts = {}
    for k, (lon, lat) in key_points.items():
        px, py = proj.project(lon, lat)
        projected_pts[k] = {"lon": lon, "lat": lat, "x": round(px, 1), "y": round(py, 1)}

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" id="{map_id}" width="{w}" height="{h}" viewBox="0 0 {w} {h}">',
        f'  <defs><clipPath id="{map_id}-clip"><rect width="{w}" height="{h}"/></clipPath></defs>',
        f'  <g clip-path="url(#{map_id}-clip)">',
        f'    <rect id="{map_id}-ocean" width="{w}" height="{h}" fill="{C["water"]}"/>',
        f'    <g id="{map_id}-graticules" fill="none" stroke="{C["hairline"]}" stroke-opacity="0.20" stroke-width="1.2">',
    ]
    for idx, (lbl, d) in enumerate(grat_paths):
        lines.append(f'      <path data-graticule="{lbl}" d="{d}"/>')
    lines.append('    </g>')

    lines.append(f'    <g id="{map_id}-countries">')
    for safe_iso, name, d in country_els:
        safe_name = name.replace("&", "&amp;").replace('"', "&quot;")
        lines.append(f'      <path id="{map_id}-country-{safe_iso}" data-iso="{safe_iso}" data-name="{safe_name}" fill="{C["parchment"]}" stroke="none" d="{d}"/>')
    lines.append('    </g>')

    lines.append(f'    <g id="{map_id}-borders" fill="none" stroke="{C["border"]}" stroke-opacity="0.72" stroke-width="1.4" stroke-dasharray="5 4">')
    if border_segs:
        lines.append(f'      <path d="{" ".join(border_segs)}"/>')
    lines.append('    </g>')

    lines.append(f'    <g id="{map_id}-coastline" fill="none" stroke="{C["coast"]}" stroke-width="2.0" stroke-linejoin="round" stroke-linecap="round">')
    if coast_segs:
        lines.append(f'      <path d="{" ".join(coast_segs)}"/>')
    lines.append('    </g>')

    lines.append('  </g>')
    lines.append('</svg>')

    svg_text = "\n".join(lines)
    out_path.write_text(svg_text, encoding="utf-8")
    print(f"BUILT {out_path.name:28s} {len(svg_text)/1024:6.1f} KB | {len(country_els)} countries | {len(grat_paths)} graticules")
    return projected_pts


def main():
    countries = json.loads((DATA_DIR / "ne_50m_admin_0_countries.geojson").read_text(encoding="utf-8"))
    coast = json.loads((DATA_DIR / "ne_50m_coastline.geojson").read_text(encoding="utf-8"))
    borders = json.loads((DATA_DIR / "ne_50m_admin_0_boundary_lines_land.geojson").read_text(encoding="utf-8"))
    grat = json.loads((DATA_DIR / "ne_50m_graticules_5.geojson").read_text(encoding="utf-8"))

    coords_manifest = {}

    # 1. Persian Gulf & Strait of Hormuz (Beats 04-08, razor-sharp 0.35px tolerance so Musandam & Qeshm stay surgical even at 3.45x zoom!)
    proj_gulf = MercatorProj(46.2, 61.8, 21.8, 30.8, 1920.0, 1080.0)
    coords_manifest["persian_gulf"] = build_svg_map(
        DATA_DIR / "map_persian_gulf.svg",
        proj_gulf, countries, coast, borders, grat,
        eps_poly=0.35, eps_line=0.35,
        key_points={
            "strait_center": (56.45, 26.58),
            "musandam_tip": (56.42, 26.38),
            "qeshm_south": (56.18, 26.86),
            "hormuz_island": (56.46, 27.06),
            "bandar_abbas": (56.28, 27.18),
            "khasab": (56.25, 26.18),
            "basra": (47.82, 30.50),
            "kuwait_city": (47.98, 29.37),
            "kharg_island": (50.32, 29.24),
            "ras_tanura": (50.16, 26.64),
            "doha": (51.53, 25.29),
            "abu_dhabi": (54.37, 24.45),
            "fujairah": (56.33, 25.13),
            "gulf_of_oman_exit": (59.60, 24.50),
        },
        map_id="map-gulf",
    )

    # 2. Indian Ocean & East Asia Flow Map (Beat 15: 84% to Asia — contain fit so BOTH Persian Gulf & Japan sit cleanly inside 1920x1080!)
    proj_asia = MercatorProj(44.0, 146.0, 0.0, 44.0, 1920.0, 1080.0, mode="contain")
    coords_manifest["asia_flow"] = build_svg_map(
        DATA_DIR / "map_asia_flow.svg",
        proj_asia, countries, coast, borders, grat,
        eps_poly=1.2, eps_line=1.2,
        key_points={
            "hormuz": (56.45, 26.58),
            "mumbai_india": (72.88, 19.07),
            "malacca_strait": (101.20, 2.80),
            "singapore": (103.82, 1.35),
            "shanghai_china": (121.47, 31.23),
            "guangzhou_china": (113.26, 23.13),
            "busan_skorea": (129.07, 35.18),
            "tokyo_japan": (139.69, 35.68),
        },
        map_id="map-asia",
    )

    # 3. Arabian Peninsula Bypass Pipeline Map (Beat 16: East-West Petroline & Habshan-Fujairah)
    proj_arabia = MercatorProj(33.0, 62.5, 13.5, 31.0, 1920.0, 1080.0)
    coords_manifest["arabia_bypass"] = build_svg_map(
        DATA_DIR / "map_arabia_bypass.svg",
        proj_arabia, countries, coast, borders, grat,
        eps_poly=0.7, eps_line=0.7,
        key_points={
            "hormuz": (56.45, 26.58),
            "abqaiq": (49.68, 25.94),
            "riyadh_mid": (46.72, 24.71),
            "yanbu_redsea": (38.06, 24.09),
            "habshan_uae": (53.62, 23.95),
            "fujairah_oman": (56.36, 25.13),
            "doha_qatar": (51.53, 25.29),
        },
        map_id="map-arabia",
    )

    (DATA_DIR / "map_coords.json").write_text(json.dumps(coords_manifest, indent=2))
    print("WROTE assets/data/map_coords.json")


if __name__ == "__main__":
    main()
