#!/usr/bin/env python3
"""
Download Natural Earth 50m GeoJSON layers into ./assets/data/
and verified Public-Domain archival images from Wikimedia Commons into ./assets/archive/.
"""

import json
import urllib.parse
import urllib.request
from pathlib import Path

WORKSPACE = Path("/Users/veritan/studies/editing/video 2")
DATA_DIR = WORKSPACE / "assets/data"
ARCHIVE_DIR = WORKSPACE / "assets/archive"

UA = "VoxDocumentaryBuilder/1.0 (https://example.org/edu-project; contact: research@example.org)"

NE_FILES = [
    "ne_50m_land.geojson",
    "ne_50m_admin_0_countries.geojson",
    "ne_50m_coastline.geojson",
    "ne_50m_admin_0_boundary_lines_land.geojson",
    "ne_50m_populated_places.geojson",
    "ne_50m_graticules_5.geojson",
]
NE_BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"

WIKI_FILES = [
    ("earnest_will_convoy.jpg", "File:Earnest_Will_convoy.jpg"),
    ("sahand_burning.jpg", "File:Aerial_view_of_Iranian_frigate_Sahand_burning_after_air_attack_Operation_Praying_Mantis_DN-SN-89-03125.jpg"),
    ("samuel_b_roberts_damage.jpg", "File:Samuel_B_Roberts_damage.jpg"),
    ("oil_tanker_abqaiq.jpg", "File:Oil_tanker_Abqaiq_in_2003.jpg"),
    ("kharg_terminal_1967.jpg", "File:Kharg_oil_loading_terminal.jpg"),
    ("hormuz_modis_nasa.jpg", "File:Strait_of_Hormuz_(MODIS_2020-12-04).jpg"),
    ("hormuz_pcl_map.jpg", "File:Strait_of_hormuz_full.jpg"),
]


def download_url(url: str, dest: Path):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = resp.read()
    dest.write_bytes(data)
    print(f"OK  {dest.name:44s} {len(data)/1024:8.1f} KB")


def resolve_wikimedia_url(file_title: str) -> str:
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": file_title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "2048",
        "format": "json",
    })
    api_url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(api_url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    pages = payload.get("query", {}).get("pages", {})
    for pid, page in pages.items():
        infos = page.get("imageinfo") or []
        if infos:
            info = infos[0]
            # Prefer high-res original if <= 6MB or <= 3000px, else 2048px thumb for fast crisp editorial use
            orig_w = info.get("width", 0)
            orig_size = info.get("size", 0)
            if orig_size <= 6_000_000 and orig_w <= 3600:
                return info["url"]
            return info.get("thumburl") or info["url"]
    raise RuntimeError(f"Could not resolve Wikimedia Commons file: {file_title}")


def main():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)

    print("=== Downloading Natural Earth 50m GeoJSON ===")
    for fname in NE_FILES:
        dest = DATA_DIR / fname
        if not dest.exists() or dest.stat().st_size < 1000:
            download_url(NE_BASE + fname, dest)
        else:
            print(f"SKIP {fname} (already exists)")

    print("\n=== Downloading Wikimedia Commons Public-Domain Archive ===")
    for local_name, wiki_title in WIKI_FILES:
        dest = ARCHIVE_DIR / local_name
        if not dest.exists() or dest.stat().st_size < 5000:
            img_url = resolve_wikimedia_url(wiki_title)
            download_url(img_url, dest)
        else:
            print(f"SKIP {local_name} (already exists)")

    print("\nALL DOWNLOADS COMPLETE.")


if __name__ == "__main__":
    main()
