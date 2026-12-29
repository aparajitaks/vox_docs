#!/usr/bin/env python3
"""
Download remaining verified Public-Domain archival images from Wikimedia Commons
into ./assets/archive/ using deterministic upload.wikimedia.org MD5 paths + polite pacing.
"""

import hashlib
import time
import urllib.parse
import urllib.request
from pathlib import Path

WORKSPACE = Path("/Users/veritan/studies/editing/video 2")
ARCHIVE_DIR = WORKSPACE / "assets/archive"

# Wikimedia requires a descriptive User-Agent per policy
UA = "HormuzEditorialDocu/1.0 (https://github.com/editorial-doc; research-archive@localhost) Python-urllib/3.12"

WIKI_FILES = [
    ("earnest_will_convoy.jpg", "Earnest_Will_convoy.jpg"),
    ("sahand_burning.jpg", "Aerial_view_of_Iranian_frigate_Sahand_burning_after_air_attack_Operation_Praying_Mantis_DN-SN-89-03125.jpg"),
    ("samuel_b_roberts_damage.jpg", "Samuel_B_Roberts_damage.jpg"),
    ("oil_tanker_abqaiq.jpg", "Oil_tanker_Abqaiq_in_2003.jpg"),
    ("kharg_terminal_1967.jpg", "Kharg_oil_loading_terminal.jpg"),
    ("hormuz_modis_nasa.jpg", "Strait_of_Hormuz_(MODIS_2020-12-04).jpg"),
    ("hormuz_pcl_map.jpg", "Strait_of_hormuz_full.jpg"),
]


def commons_urls(filename: str) -> list[str]:
    norm = filename.replace(" ", "_")
    h = hashlib.md5(norm.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(norm)
    # Try direct original URL first, then 1600px thumb if huge
    return [
        f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}",
        f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/1600px-{q}",
    ]


def download_with_retry(urls: list[str], dest: Path):
    last_err = None
    for url in urls:
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})
                with urllib.request.urlopen(req, timeout=45) as resp:
                    data = resp.read()
                if len(data) > 5000 and data[:2] == b"\xff\xd8":
                    dest.write_bytes(data)
                    print(f"OK  {dest.name:36s} {len(data)/1024:8.1f} KB  ({url.split('/')[-1][:36]})")
                    return
                raise RuntimeError(f"Unexpected payload size/header: {len(data)} bytes")
            except Exception as e:
                last_err = e
                wait_s = 3 * (attempt + 1)
                print(f"RETRY {dest.name} attempt {attempt+1} ({e}); waiting {wait_s}s...")
                time.sleep(wait_s)
    raise RuntimeError(f"Failed to download {dest.name}: {last_err}")


def main():
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    for idx, (local_name, commons_name) in enumerate(WIKI_FILES):
        dest = ARCHIVE_DIR / local_name
        if dest.exists() and dest.stat().st_size > 5000:
            print(f"SKIP {local_name} (already exists)")
            continue
        if idx > 0:
            time.sleep(2.0)
        download_with_retry(commons_urls(commons_name), dest)
    print("ALL ARCHIVAL DOWNLOADS COMPLETE.")


if __name__ == "__main__":
    main()
