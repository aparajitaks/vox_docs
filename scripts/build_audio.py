#!/usr/bin/env python3
"""
Deterministic Broadcast Audio Synthesis & Mastering Pipeline
Project: Why One 21-Mile Strait Controls Global Oil (60.00s @ 25fps = 1,500 frames)

Outputs:
  - ./audio/master_audio.mp3   (48 kHz, 256 kbps, exact 60.00s, -12 to -14 LUFS, <= -1.0 dBTP)
  - ./audio/word_timings.json  (beat + word millisecond timings & climax dead-silence metadata)
  - ./audio/stems/*            (intermediate VO, music bed, and tactile Foley stems)

Usage:
  python3.12 scripts/build_audio.py              # Full pipeline (synth + mix + verify)
  python3.12 scripts/build_audio.py --synth-only # Only network Edge-TTS beat synthesis
  python3.12 scripts/build_audio.py --mix-only   # Pure offline DSP + FFmpeg mixing & QA
"""

from __future__ import annotations

import argparse
import array
import json
import math
import os
import re
import struct
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

# ---------------------------------------------------------------------------
# Constants & Tool Paths
# ---------------------------------------------------------------------------
PROJECT_ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = PROJECT_ROOT / "audio"
STEMS_DIR = AUDIO_DIR / "stems"
VO_RAW_DIR = STEMS_DIR / "vo_raw"
VO_TRIM_DIR = STEMS_DIR / "vo_trim"

FFMPEG = "/opt/homebrew/bin/ffmpeg"
FFPROBE = "/opt/homebrew/bin/ffprobe"
EDGE_TTS_PYTHON = "/Users/veritan/.local/share/uv/tools/edge-tts/bin/python"
EDGE_TTS_BIN = "/Users/veritan/.local/bin/edge-tts"

VOICE = "en-US-AvaMultilingualNeural"
SAMPLE_RATE = 48000
DURATION_S = 60.0
FPS = 25
TOTAL_FRAMES = int(round(DURATION_S * FPS))  # 1500
TOTAL_SAMPLES = int(round(DURATION_S * SAMPLE_RATE))  # 2,880,000

# Target integrated loudness strictly inside [-14.0, -12.0] LUFS
TARGET_LUFS = -13.0
TRUE_PEAK_CEILING_DB = -1.2

# Exact 20-beat specification from ./PLAN.md Section 4 (142 orthographic words)
# Each spoken beat has optional `tts_rate` to keep natural unhurried journalistic cadence
# comfortably inside its PLAN.md window with zero awkward time-stretching.
BEATS_SPEC: list[dict[str, Any]] = [
    {
        "id": 1,
        "start_s": 0.00,
        "end_s": 3.20,
        "target_vo_start": 0.14,
        "target_vo_end": 3.08,
        "text": "Whenever Middle East tensions flare, markets panic over one waterway.",
        "tts_rate": "+26%",
        "tighten_pauses": True,
    },
    {
        "id": 2,
        "start_s": 3.20,
        "end_s": 5.60,
        "target_vo_start": 3.32,
        "target_vo_end": 5.35,
        "text": "Just twenty-one miles wide.",
        "tts_rate": "+0%",
    },
    {
        "id": 3,
        "start_s": 5.60,
        "end_s": 7.60,
        "target_vo_start": 5.68,
        "target_vo_end": 7.15,
        "text": "The Strait of Hormuz.",
        "tts_rate": "+0%",
    },
    {
        "id": 4,
        "start_s": 7.60,
        "end_s": 10.80,
        "target_vo_start": 7.78,
        "target_vo_end": 10.62,
        "text": "The Persian Gulf's sole exit to the open sea.",
        "tts_rate": "+4%",
    },
    {
        "id": 5,
        "start_s": 10.80,
        "end_s": 14.40,
        "target_vo_start": 10.88,
        "target_vo_end": 14.28,
        "text": "Saudi Arabia, Iraq, Kuwait, Qatar, and Iran all ship crude here.",
        "tts_rate": "+24%",
        "tighten_pauses": True,
    },
    {
        "id": 6,
        "start_s": 14.40,
        "end_s": 17.20,
        "target_vo_start": 14.48,
        "target_vo_end": 17.10,
        "text": "Iran sits north. Oman's Musandam Peninsula pinches south.",
        "tts_rate": "+24%",
        "tighten_pauses": True,
    },
    {
        "id": 7,
        "start_s": 17.20,
        "end_s": 20.80,
        "target_vo_start": 17.38,
        "target_vo_end": 20.64,
        "text": "At its narrowest pinch, barely 21 miles separate them.",
        "tts_rate": "+16%",
        "tighten_pauses": True,
    },
    {
        "id": 8,
        "start_s": 20.80,
        "end_s": 24.80,
        "target_vo_start": 20.94,
        "target_vo_end": 24.64,
        "text": "Supertankers squeeze through twin shipping lanes—each two miles wide.",
        "tts_rate": "+20%",
        "tighten_pauses": True,
    },
    {
        "id": 9,
        "start_s": 24.80,
        "end_s": 27.60,
        "target_vo_start": 24.88,
        "target_vo_end": 27.46,
        "text": "In 1988, mines turned these lanes into a war zone.",
        "tts_rate": "+24%",
        "tighten_pauses": True,
    },
    {
        "id": 10,
        "start_s": 27.60,
        "end_s": 28.60,
        "target_vo_start": None,
        "target_vo_end": None,
        "text": "",
        "tts_rate": "+0%",
    },
    {
        # Beat 11 is synthesized as two clips (11a setup + 11b climax impact word)
        # so "FREEZES." lands bone-dry finishing right at 30.000s, followed by 1.00s dead silence!
        "id": 11,
        "start_s": 28.60,
        "end_s": 31.00,
        "target_vo_start": 28.56,
        "target_vo_end": 30.00,
        "text": "Block those four miles, and global energy... FREEZES.",
        "parts": [
            {
                "part_id": "11a",
                "text": "Block those four miles, and global energy",
                "tts_text": "Block those four miles and global energy",
                "tts_rate": "+48%",
            },
            {
                "part_id": "11b",
                "text": "FREEZES.",
                "tts_text": "Freezes.",
                "tts_rate": "+28%",
                "is_climax": True,
            },
        ],
    },
    {
        "id": 12,
        "start_s": 31.00,
        "end_s": 34.40,
        "target_vo_start": 31.14,
        "target_vo_end": 34.18,
        "text": "Twenty million barrels cross Hormuz every day.",
        "tts_rate": "+4%",
    },
    {
        "id": 13,
        "start_s": 34.40,
        "end_s": 37.60,
        "target_vo_start": 34.50,
        "target_vo_end": 37.38,
        "text": "One in every five barrels burned on Earth.",
        "tts_rate": "+2%",
    },
    {
        "id": 14,
        "start_s": 37.60,
        "end_s": 41.00,
        "target_vo_start": 37.74,
        "target_vo_end": 40.78,
        "text": "Plus one-fifth of global liquefied natural gas.",
        "tts_rate": "+6%",
    },
    {
        "id": 15,
        "start_s": 41.00,
        "end_s": 44.20,
        "target_vo_start": 41.14,
        "target_vo_end": 44.02,
        "text": "Over eighty percent sails straight to Asian economies.",
        "tts_rate": "+6%",
    },
    {
        "id": 16,
        "start_s": 44.20,
        "end_s": 47.80,
        "target_vo_start": 44.38,
        "target_vo_end": 47.52,
        "text": "Land pipelines try to bypass it—barely.",
        "tts_rate": "+2%",
    },
    {
        "id": 17,
        "start_s": 47.80,
        "end_s": 51.60,
        "target_vo_start": 47.94,
        "target_vo_end": 51.38,
        "text": "Spare capacity reroutes roughly three million barrels daily.",
        "tts_rate": "+12%",
    },
    {
        "id": 18,
        "start_s": 51.60,
        "end_s": 54.80,
        "target_vo_start": 51.74,
        "target_vo_end": 54.58,
        "text": "Qatar's gas has zero bypass at all.",
        "tts_rate": "+2%",
    },
    {
        "id": 19,
        "start_s": 54.80,
        "end_s": 57.80,
        "target_vo_start": 54.90,
        "target_vo_end": 57.68,
        "text": "Twenty-one miles of water—holding global trade hostage.",
        "tts_rate": "+20%",
        "tighten_pauses": True,
    },
    {
        "id": 20,
        "start_s": 57.80,
        "end_s": 60.00,
        "target_vo_start": None,
        "target_vo_end": None,
        "text": "",
        "tts_rate": "+0%",
    },
]


# ---------------------------------------------------------------------------
# Utilities
# ---------------------------------------------------------------------------
def run_cmd(cmd: list[str], check: bool = True, capture: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        cmd,
        check=check,
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
        text=True,
    )


def ffprobe_duration(path: Path) -> float:
    res = run_cmd([
        FFPROBE, "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ])
    return float(res.stdout.strip())


def write_wav_stereo(path: Path, left: array.array, right: array.array, sr: int = SAMPLE_RATE) -> None:
    """Write float [-1, 1] stereo arrays to 16-bit PCM WAV (fast vectorized pack)."""
    n = len(left)
    assert len(right) == n
    interleaved = array.array("h", [0]) * (n * 2)
    scale = 32767.0
    for i in range(n):
        lv = left[i]
        if lv > 1.0:
            lv = 1.0
        elif lv < -1.0:
            lv = -1.0
        rv = right[i]
        if rv > 1.0:
            rv = 1.0
        elif rv < -1.0:
            rv = -1.0
        interleaved[2 * i] = int(lv * scale)
        interleaved[2 * i + 1] = int(rv * scale)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(interleaved.tobytes())


def write_wav_mono(path: Path, samples: array.array, sr: int = SAMPLE_RATE) -> None:
    """Write float [-1, 1] mono array to 16-bit PCM WAV."""
    n = len(samples)
    pcm = array.array("h", [0]) * n
    scale = 32767.0
    for i in range(n):
        v = samples[i]
        if v > 1.0:
            v = 1.0
        elif v < -1.0:
            v = -1.0
        pcm[i] = int(v * scale)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def read_wav_mono_float(path: Path) -> tuple[array.array, int]:
    """Read 16-bit mono WAV into float32/double array in [-1, 1]."""
    with wave.open(str(path), "rb") as wf:
        assert wf.getnchannels() == 1, f"Expected mono WAV: {path}"
        assert wf.getsampwidth() == 2, f"Expected 16-bit WAV: {path}"
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    pcm = array.array("h")
    pcm.frombytes(raw)
    inv = 1.0 / 32768.0
    out = array.array("d", (s * inv for s in pcm))
    return out, sr


def read_wav_stereo_float(path: Path) -> tuple[array.array, array.array, int]:
    """Read 16-bit stereo WAV into (left, right) float arrays."""
    with wave.open(str(path), "rb") as wf:
        assert wf.getnchannels() == 2, f"Expected stereo WAV: {path}"
        assert wf.getsampwidth() == 2, f"Expected 16-bit WAV: {path}"
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    pcm = array.array("h")
    pcm.frombytes(raw)
    n = len(pcm) // 2
    inv = 1.0 / 32768.0
    left = array.array("d", [0.0]) * n
    right = array.array("d", [0.0]) * n
    for i in range(n):
        left[i] = pcm[2 * i] * inv
        right[i] = pcm[2 * i + 1] * inv
    return left, right, sr


class DeterministicRNG:
    """Mulberry32 deterministic PRNG (zero nondeterminism across runs)."""

    def __init__(self, seed: int = 0x564F5831) -> None:
        self.state = seed & 0xFFFFFFFF

    def rand(self) -> float:
        self.state = (self.state + 0x6D2B79F5) & 0xFFFFFFFF
        t = self.state
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t = (t ^ (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF))) & 0xFFFFFFFF
        t = (t ^ (t >> 14)) & 0xFFFFFFFF
        return t / 4294967296.0

    def signed(self) -> float:
        return self.rand() * 2.0 - 1.0


# ---------------------------------------------------------------------------
# Stage 1: Edge-TTS Synthesis with Native WordBoundary Capture
# ---------------------------------------------------------------------------
def build_synth_jobs() -> list[dict[str, Any]]:
    jobs: list[dict[str, Any]] = []
    for b in BEATS_SPEC:
        if "parts" in b:
            for p in b["parts"]:
                jobs.append({
                    "key": f"beat_{b['id']:02d}_{p['part_id']}",
                    "beat_id": b["id"],
                    "part_id": p["part_id"],
                    "display_text": p["text"],
                    "tts_text": p["tts_text"],
                    "rate": p["tts_rate"],
                    "is_climax": bool(p.get("is_climax", False)),
                })
        elif b["text"]:
            jobs.append({
                "key": f"beat_{b['id']:02d}",
                "beat_id": b["id"],
                "part_id": None,
                "display_text": b["text"],
                "tts_text": b["text"],
                "rate": b["tts_rate"],
                "is_climax": False,
            })
    return jobs


EDGE_WORKER_SCRIPT = r"""
import asyncio
import json
import sys
from pathlib import Path
import edge_tts

async def synth_one(job, voice, out_dir):
    mp3_path = out_dir / f"{job['key']}.mp3"
    meta_path = out_dir / f"{job['key']}.json"
    comm = edge_tts.Communicate(
        job["tts_text"],
        voice,
        rate=job["rate"],
        boundary="WordBoundary",
    )
    boundaries = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            ctype = chunk["type"]
            if ctype == "audio":
                f.write(chunk["data"])
            elif ctype in ("WordBoundary", "SentenceBoundary"):
                boundaries.append({
                    "type": ctype,
                    "text": chunk["text"],
                    "offset_s": chunk["offset"] / 10_000_000.0,
                    "duration_s": chunk["duration"] / 10_000_000.0,
                })
    # Fallback check: if no WordBoundary came back (some multilingual voices only send SentenceBoundary)
    wb = [b for b in boundaries if b["type"] == "WordBoundary"]
    meta = {
        "key": job["key"],
        "beat_id": job["beat_id"],
        "part_id": job["part_id"],
        "display_text": job["display_text"],
        "tts_text": job["tts_text"],
        "rate": job["rate"],
        "voice": voice,
        "boundary_mode": "WordBoundary" if wb else "SentenceBoundary",
        "boundaries": boundaries,
    }
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"[synth] {job['key']} rate={job['rate']} words={len(wb)} total_meta={len(boundaries)}", flush=True)

async def main():
    payload = json.loads(sys.argv[1])
    out_dir = Path(payload["out_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    voice = payload["voice"]
    for job in payload["jobs"]:
        await synth_one(job, voice, out_dir)

asyncio.run(main())
"""


def stage_synthesize(force: bool = False) -> None:
    VO_RAW_DIR.mkdir(parents=True, exist_ok=True)
    jobs = build_synth_jobs()
    if not force:
        pending = []
        for j in jobs:
            mp3_p = VO_RAW_DIR / f"{j['key']}.mp3"
            meta_p = VO_RAW_DIR / f"{j['key']}.json"
            if not mp3_p.exists() or not meta_p.exists():
                pending.append(j)
            else:
                cached = json.loads(meta_p.read_text(encoding="utf-8"))
                if cached.get("rate") != j["rate"] or cached.get("tts_text") != j["tts_text"]:
                    pending.append(j)
    else:
        pending = jobs

    if not pending:
        print(f"[synth] All {len(jobs)} raw VO clips already exist in {VO_RAW_DIR}")
        return

    payload = json.dumps({
        "voice": VOICE,
        "out_dir": str(VO_RAW_DIR),
        "jobs": pending,
    })

    if Path(EDGE_TTS_PYTHON).exists():
        print(f"[synth] Synthesizing {len(pending)} clips via edge_tts Python API ({VOICE})...")
        proc = subprocess.run(
            [EDGE_TTS_PYTHON, "-c", EDGE_WORKER_SCRIPT, payload],
            check=True,
        )
        assert proc.returncode == 0
    else:
        # Fallback CLI invocation
        print(f"[synth] Synthesizing {len(pending)} clips via {EDGE_TTS_BIN}...")
        for job in pending:
            mp3_path = VO_RAW_DIR / f"{job['key']}.mp3"
            srt_path = VO_RAW_DIR / f"{job['key']}.srt"
            run_cmd([
                EDGE_TTS_BIN,
                "--voice", VOICE,
                "--rate", job["rate"],
                "--text", job["tts_text"],
                "--write-media", str(mp3_path),
                "--write-subtitles", str(srt_path),
                "--no-progress",
            ], capture=False)
            meta_path = VO_RAW_DIR / f"{job['key']}.json"
            meta_path.write_text(json.dumps({
                "key": job["key"],
                "beat_id": job["beat_id"],
                "part_id": job["part_id"],
                "display_text": job["display_text"],
                "tts_text": job["tts_text"],
                "rate": job["rate"],
                "voice": VOICE,
                "boundary_mode": "SRT",
                "boundaries": [],
            }, indent=2), encoding="utf-8")


# ---------------------------------------------------------------------------
# Stage 2A: VO Trimming, Word-Boundary Alignment & Timeline Assembly
# ---------------------------------------------------------------------------
def tokenize_display_words(display_text: str) -> list[str]:
    """
    Tokenize display text matching PLAN.md orthographic tokens cleanly while splitting
    em-dash compounds ('lanes—each' -> 'lanes—', 'each') so each spoken word gets
    its own timestamp.
    """
    # Insert space after em-dash so each word aligns cleanly
    s = display_text.replace("—", "— ")
    return [tok for tok in s.split() if tok]


def map_boundaries_to_display_words(
    display_text: str,
    boundaries: list[dict[str, Any]],
    trim_start_s: float,
    trimmed_dur_s: float,
) -> list[dict[str, Any]]:
    """
    Convert Edge-TTS WordBoundary offsets (relative to raw MP3 start) into trimmed-clip
    relative timestamps, and map them cleanly onto the canonical display words.
    Falls back to syllable/character-weighted interpolation if WordBoundary metadata is absent.
    """
    display_words = tokenize_display_words(display_text)
    if not display_words:
        return []

    wb = [b for b in boundaries if b.get("type") == "WordBoundary"]

    if wb:
        # Build flat list of adjusted raw word boundaries
        raw_words = []
        for b in wb:
            st = max(0.0, b["offset_s"] - trim_start_s)
            en = max(st + 0.04, min(trimmed_dur_s, (b["offset_s"] + b["duration_s"]) - trim_start_s))
            raw_words.append({"text": b["text"], "start_s": st, "end_s": en})

        # Special exact 1-word case (e.g., "FREEZES.")
        if len(display_words) == 1:
            return [{
                "word": display_words[0],
                "start_s": 0.0,
                "end_s": trimmed_dur_s,
            }]

        # If counts match cleanly, pair 1:1
        if len(raw_words) == len(display_words):
            return [
                {
                    "word": display_words[i],
                    "start_s": raw_words[i]["start_s"],
                    "end_s": raw_words[i]["end_s"],
                }
                for i in range(len(display_words))
            ]

        # Otherwise align sequentially by normalized alphanumeric prefix / sub-token grouping
        # (handles e.g. 'twenty-one' -> ['twenty', 'one'], '21' -> ['twenty', 'one'], '1988' -> ['nineteen', 'eighty', 'eight'])
        def norm(t: str) -> str:
            return re.sub(r"[^a-z0-9]", "", t.lower())

        aligned: list[dict[str, Any]] = []
        r_idx = 0
        n_raw = len(raw_words)
        n_disp = len(display_words)

        for d_idx, dw in enumerate(display_words):
            rem_disp = n_disp - d_idx
            rem_raw = n_raw - r_idx
            if rem_raw <= 0:
                prev_end = aligned[-1]["end_s"] if aligned else 0.0
                aligned.append({"word": dw, "start_s": prev_end, "end_s": min(trimmed_dur_s, prev_end + 0.12)})
                continue

            if d_idx == n_disp - 1:
                # Consume remaining raw words
                st = raw_words[r_idx]["start_s"]
                en = raw_words[-1]["end_s"]
                aligned.append({"word": dw, "start_s": st, "end_s": en})
                r_idx = n_raw
                continue

            # Determine how many raw sub-tokens belong to this display token
            dw_clean = dw.strip(".,!?;:\"'—-")
            sub_parts = [p for p in re.split(r"[-—/]", dw_clean) if p]
            expected_take = len(sub_parts)
            if dw_clean.isdigit():
                # 21 -> 2 ("twenty one"), 1988 -> 3 ("nineteen eighty eight")
                expected_take = 3 if len(dw_clean) == 4 else (2 if len(dw_clean) == 2 else 1)
            # Ensure we leave at least 1 raw word for each remaining display word when possible
            max_take = max(1, rem_raw - (rem_disp - 1))
            take = min(max(1, expected_take), max_take)

            # Refine by matching next display token against lookahead raw token
            if d_idx + 1 < n_disp and take > 1:
                next_norm = norm(display_words[d_idx + 1])
                for cand in range(1, max_take + 1):
                    if r_idx + cand < n_raw and norm(raw_words[r_idx + cand]["text"]) == next_norm:
                        take = cand
                        break
            elif d_idx + 1 < n_disp and rem_raw > rem_disp:
                next_norm = norm(display_words[d_idx + 1])
                for cand in range(1, min(4, max_take) + 1):
                    if r_idx + cand < n_raw and norm(raw_words[r_idx + cand]["text"]) == next_norm:
                        take = cand
                        break

            st = raw_words[r_idx]["start_s"]
            en = raw_words[r_idx + take - 1]["end_s"]
            aligned.append({"word": dw, "start_s": st, "end_s": en})
            r_idx += take

        return aligned

    # Fallback: weighted proportional distribution using speech energy + syllable weights
    weights = []
    for w in display_words:
        alpha = re.sub(r"[^a-zA-Z0-9]", "", w)
        wgt = max(2.0, float(len(alpha)))
        if any(p in w for p in (",", ".", "—")):
            wgt += 1.5
        weights.append(wgt)
    total_w = sum(weights)
    out = []
    cursor = 0.0
    for w, wgt in zip(display_words, weights):
        dur = trimmed_dur_s * (wgt / total_w)
        out.append({"word": w, "start_s": cursor, "end_s": cursor + dur})
        cursor += dur
    return out


def decode_and_trim_clip(key: str, threshold_db: float = -42.0) -> tuple[array.array, float, float, dict[str, Any]]:
    """
    Decode raw Edge-TTS MP3 to 48kHz mono WAV, trim leading/trailing near-silence
    with a crisp 8ms fade margin, and return (samples, trim_start_s, trimmed_dur_s, meta).
    """
    VO_TRIM_DIR.mkdir(parents=True, exist_ok=True)
    mp3_path = VO_RAW_DIR / f"{key}.mp3"
    meta_path = VO_RAW_DIR / f"{key}.json"
    wav_path = VO_TRIM_DIR / f"{key}_raw48k.wav"

    run_cmd([
        FFMPEG, "-y", "-v", "error",
        "-i", str(mp3_path),
        "-ar", str(SAMPLE_RATE),
        "-ac", "1",
        "-c:a", "pcm_s16le",
        str(wav_path),
    ])

    samples, sr = read_wav_mono_float(wav_path)
    assert sr == SAMPLE_RATE
    meta = json.loads(meta_path.read_text(encoding="utf-8"))

    thresh = 10.0 ** (threshold_db / 20.0)
    n = len(samples)
    # Find first and last sample exceeding threshold
    first = 0
    while first < n and abs(samples[first]) < thresh:
        first += 1
    last = n - 1
    while last > first and abs(samples[last]) < thresh:
        last -= 1

    # Add 12ms pre-pad and 30ms tail pad (clamped to clip bounds) so plosives/sibilants never clip
    pre_pad = int(0.012 * sr)
    post_pad = int(0.030 * sr)
    start_idx = max(0, first - pre_pad)
    end_idx = min(n, last + post_pad)
    trimmed = array.array("d", samples[start_idx:end_idx])

    # Apply short 6ms cosine fade-in and 12ms cosine fade-out to avoid clicks
    fi = min(int(0.006 * sr), len(trimmed) // 4)
    fo = min(int(0.012 * sr), len(trimmed) // 4)
    for i in range(fi):
        trimmed[i] *= 0.5 * (1.0 - math.cos(math.pi * i / fi))
    for i in range(fo):
        trimmed[len(trimmed) - 1 - i] *= 0.5 * (1.0 - math.cos(math.pi * i / fo))

    trim_start_s = start_idx / sr
    trimmed_dur_s = len(trimmed) / sr
    return trimmed, trim_start_s, trimmed_dur_s, meta


def time_stretch_clip(samples: array.array, key: str, tempo: float) -> array.array:
    """Apply clean FFmpeg atempo (pitch-preserving) if a clip exceeds its beat window."""
    if abs(tempo - 1.0) < 0.005:
        return samples
    in_wav = VO_TRIM_DIR / f"{key}_prestretch.wav"
    out_wav = VO_TRIM_DIR / f"{key}_stretched.wav"
    write_wav_mono(in_wav, samples, SAMPLE_RATE)
    # Chain atempo cleanly within [0.5, 2.0]
    run_cmd([
        FFMPEG, "-y", "-v", "error",
        "-i", str(in_wav),
        "-filter:a", f"atempo={tempo:.6f}",
        "-ar", str(SAMPLE_RATE),
        "-ac", "1",
        "-c:a", "pcm_s16le",
        str(out_wav),
    ])
    stretched, _ = read_wav_mono_float(out_wav)
    return stretched


def tighten_internal_pauses(
    samples: array.array,
    boundaries: list[dict[str, Any]],
    trim_start_s: float,
    max_gap_s: float = 0.14,
    target_gap_s: float = 0.085,
) -> tuple[array.array, list[dict[str, Any]]]:
    """
    Editorial radio/Vox breath tightening: splices out excess dead silence inside
    long mid-sentence comma/em-dash pauses (> max_gap_s -> target_gap_s) using clean
    10ms cosine crossfades and shifts all subsequent WordBoundary offsets identically
    so millisecond word timings stay 100% sample-accurate without stretching pitch/speed!
    """
    wb = [dict(b) for b in boundaries if b.get("type") == "WordBoundary"]
    if len(wb) < 2:
        return samples, boundaries

    cuts: list[tuple[int, int, float]] = []  # (cut_start_sample, cut_end_sample, removed_s)
    for i in range(len(wb) - 1):
        w_end_s = (wb[i]["offset_s"] + wb[i]["duration_s"]) - trim_start_s
        next_start_s = wb[i + 1]["offset_s"] - trim_start_s
        gap = next_start_s - w_end_s
        if gap > max_gap_s:
            # Leave ~45ms breath tail after previous word and ~40ms pre-onset before next word
            keep_pre = min(0.050, target_gap_s * 0.55)
            keep_post = target_gap_s - keep_pre
            c_start_s = w_end_s + keep_pre
            c_end_s = next_start_s - keep_post
            if c_end_s - c_start_s > 0.025:
                s0 = max(0, int(round(c_start_s * SAMPLE_RATE)))
                s1 = min(len(samples), int(round(c_end_s * SAMPLE_RATE)))
                if s1 - s0 > int(0.020 * SAMPLE_RATE):
                    cuts.append((s0, s1, (s1 - s0) / SAMPLE_RATE))

    if not cuts:
        return samples, boundaries

    # Rebuild spliced buffer with 8ms crossfade across each removed silence gap
    xfade = int(round(0.008 * SAMPLE_RATE))
    out = array.array("d")
    cursor = 0
    for s0, s1, _ in cuts:
        if s0 > cursor:
            out.extend(samples[cursor:s0])
        # Crossfade tail of out with head of post-cut segment to guarantee zero click
        if len(out) >= xfade and s1 + xfade <= len(samples):
            base = len(out) - xfade
            for k in range(xfade):
                w = 0.5 * (1.0 - math.cos(math.pi * k / xfade))
                out[base + k] = out[base + k] * (1.0 - w) + samples[s1 + k] * w
            cursor = s1 + xfade
        else:
            cursor = s1
    if cursor < len(samples):
        out.extend(samples[cursor:])

    # Shift every WordBoundary offset that falls after each cut
    new_boundaries: list[dict[str, Any]] = []
    for b in boundaries:
        nb = dict(b)
        b_rel = b["offset_s"] - trim_start_s
        shift = 0.0
        for s0, s1, rem_s in cuts:
            if b_rel >= (s0 / SAMPLE_RATE):
                shift += rem_s
        nb["offset_s"] = max(trim_start_s, b["offset_s"] - shift)
        new_boundaries.append(nb)

    return out, new_boundaries


def assemble_vo_timeline() -> tuple[array.array, list[dict[str, Any]], list[dict[str, Any]], dict[str, Any]]:
    """
    Assemble the exact 60.00s VO mono buffer and compute millisecond-accurate beat + word
    timings and climax dead-silence coordinates.
    """
    vo_buf = array.array("d", [0.0]) * TOTAL_SAMPLES
    beats_out: list[dict[str, Any]] = []
    words_out: list[dict[str, Any]] = []
    climax_info: dict[str, Any] = {}

    def mix_into(buf: array.array, clip: array.array, start_s: float) -> None:
        s0 = int(round(start_s * SAMPLE_RATE))
        for i, v in enumerate(clip):
            idx = s0 + i
            if 0 <= idx < TOTAL_SAMPLES:
                buf[idx] += v

    for b in BEATS_SPEC:
        bid = b["id"]
        if bid in (10, 20):
            beats_out.append({
                "id": bid,
                "start_s": round(b["start_s"], 3),
                "end_s": round(b["end_s"], 3),
                "vo_start_s": None,
                "vo_end_s": None,
                "text": "",
            })
            continue

        if bid == 11:
            # Two-part climax assembly:
            # Part 11b ("FREEZES.") finishes at EXACTLY 30.000s so the 1.00s dead-silence
            # drop sits cleanly at 30.000s -> 31.000s (frames 750 -> 775)!
            c11a, ts11a, dur11a, m11a = decode_and_trim_clip("beat_11_11a", threshold_db=-38.0)
            c11b, ts11b, dur11b, m11b = decode_and_trim_clip("beat_11_11b", threshold_db=-35.0)

            # Keep "FREEZES." crisp & authoritative (~0.38-0.44s -> ~29.58..30.00s)
            target_11b_max = 0.43
            tempo_11b = 1.0
            if dur11b > target_11b_max:
                tempo_11b = min(1.25, dur11b / target_11b_max)
                c11b = time_stretch_clip(c11b, "beat_11_11b", tempo_11b)
                dur11b = len(c11b) / SAMPLE_RATE

            # Anchor FREEZES. end at exact 30.000s (silence_start_s = 30.00s, silence_end_s = 31.00s)
            climax_end_s = 30.000
            climax_start_s = round(climax_end_s - dur11b, 3)
            # Music + Foley hard-cut EXACTLY 80ms (2 frames @ 25fps) BEFORE climax word starts!
            silence_cut_s = round(climax_start_s - 0.080, 3)
            silence_start_s = 30.000
            silence_end_s = 31.000

            # Place 11a ("Block those four miles, and global energy") cleanly from 28.560s
            # (right after Beat 10's 5th shutter click at 28.40s finishes by 28.47s)
            # up to 40ms before FREEZES. starts — note 11a's final syllable rides over the
            # 80ms music cut cleanly into bone-dry FREEZES. (authentic Vox drop grammar!)
            p11a_start_s = 28.560
            p11a_end_limit = climax_start_s - 0.035
            p11a_avail = p11a_end_limit - p11a_start_s
            tempo_11a = 1.0
            if dur11a > p11a_avail:
                tempo_11a = dur11a / p11a_avail
                print(f"[vo] Beat 11a natural={dur11a:.3f}s > avail={p11a_avail:.3f}s -> atempo={tempo_11a:.3f}")
                c11a = time_stretch_clip(c11a, "beat_11_11a", tempo_11a)
                dur11a = len(c11a) / SAMPLE_RATE
            else:
                p11a_start_s = max(28.560, round(p11a_end_limit - dur11a, 3))

            mix_into(vo_buf, c11a, p11a_start_s)
            mix_into(vo_buf, c11b, climax_start_s)

            # Map words for 11a and 11b
            w11a = map_boundaries_to_display_words(
                b["parts"][0]["text"], m11a["boundaries"], ts11a, len(c11a) / SAMPLE_RATE * tempo_11a
            )
            for w in w11a:
                ws = round(p11a_start_s + w["start_s"] / tempo_11a, 3)
                we = round(p11a_start_s + w["end_s"] / tempo_11a, 3)
                words_out.append({"word": w["word"], "start_s": ws, "end_s": we, "beat": 11})

            words_out.append({
                "word": "FREEZES.",
                "start_s": round(climax_start_s, 3),
                "end_s": round(climax_end_s, 3),
                "beat": 11,
            })

            beats_out.append({
                "id": 11,
                "start_s": round(b["start_s"], 3),
                "end_s": round(b["end_s"], 3),
                "vo_start_s": round(p11a_start_s, 3),
                "vo_end_s": round(climax_end_s, 3),
                "text": b["text"],
            })

            climax_info = {
                "word": "FREEZES.",
                "start_s": round(climax_start_s, 3),
                "end_s": round(climax_end_s, 3),
                "silence_cut_s": round(silence_cut_s, 3),
                "silence_start_s": round(silence_start_s, 3),
                "silence_end_s": round(silence_end_s, 3),
                "silence_duration_s": round(silence_end_s - silence_start_s, 3),
                "frame_impact": int(round(climax_start_s * FPS)),
                "frame_silence_start": int(round(silence_start_s * FPS)),
                "frame_silence_end": int(round(silence_end_s * FPS)),
            }
            print(
                f"[vo] Beat 11: 11a=[{p11a_start_s:.3f}..{p11a_start_s + dur11a:.3f}s] (tempo={tempo_11a:.3f}) "
                f"cut={silence_cut_s:.3f}s FREEZES=[{climax_start_s:.3f}..{climax_end_s:.3f}s] (tempo={tempo_11b:.3f}) "
                f"DEAD_SILENCE=[{silence_start_s:.3f}..{silence_end_s:.3f}s]"
            )
            continue

        # Standard single-clip beat
        key = f"beat_{bid:02d}"
        clip, trim_start_s, dur_s, meta = decode_and_trim_clip(key)
        boundaries = meta["boundaries"]
        if b.get("tighten_pauses"):
            clip, boundaries = tighten_internal_pauses(clip, boundaries, trim_start_s)
            dur_s = len(clip) / SAMPLE_RATE

        win_start = b["target_vo_start"]
        win_end = b["target_vo_end"]
        avail = win_end - win_start
        tempo = 1.0
        if dur_s > avail:
            tempo = dur_s / avail
            print(f"[vo] Beat {bid:02d} natural={dur_s:.3f}s > avail={avail:.3f}s -> atempo={tempo:.3f}")
            clip = time_stretch_clip(clip, key, tempo)
            dur_s = len(clip) / SAMPLE_RATE

        slack = max(0.0, avail - dur_s)
        vo_start = round(win_start + min(0.06, slack * 0.25), 3)
        vo_end = round(vo_start + dur_s, 3)

        mix_into(vo_buf, clip, vo_start)

        w_list = map_boundaries_to_display_words(
            b["text"], boundaries, trim_start_s, dur_s * tempo
        )
        for w in w_list:
            ws = round(vo_start + w["start_s"] / tempo, 3)
            we = round(vo_start + w["end_s"] / tempo, 3)
            words_out.append({"word": w["word"], "start_s": ws, "end_s": we, "beat": bid})

        beats_out.append({
            "id": bid,
            "start_s": round(b["start_s"], 3),
            "end_s": round(b["end_s"], 3),
            "vo_start_s": vo_start,
            "vo_end_s": vo_end,
            "text": b["text"],
        })
        print(f"[vo] Beat {bid:02d}: [{vo_start:6.3f}..{vo_end:6.3f}s] (dur={dur_s:.3f}s, tempo={tempo:.3f})")

    return vo_buf, beats_out, words_out, climax_info


def process_vo_broadcast(vo_raw: array.array, climax_info: dict[str, Any]) -> array.array:
    """Apply 48kHz broadcast vocal EQ & gentle compression via FFmpeg, then enforce hard silence gates."""
    raw_path = STEMS_DIR / "vo_assembled_raw.wav"
    proc_path = STEMS_DIR / "vo_master.wav"
    write_wav_mono(raw_path, vo_raw, SAMPLE_RATE)

    # Broadcast journalistic vocal chain:
    # - 80Hz highpass rumble cut
    # - Gentle 240Hz mud dip (-1.5dB)
    # - 3.0kHz vocal presence lift (+2.6dB) for crisp consonant authority
    # - Subtle 8.5kHz air shelf (+1.2dB)
    # - Gentle broadcast compressor + clean peak limiter
    af = (
        "highpass=f=80:p=2,"
        "equalizer=f=240:t=q:w=1.2:g=-1.5,"
        "equalizer=f=3000:t=q:w=1.4:g=2.5,"
        "highshelf=f=8500:g=1.2,"
        "acompressor=threshold=-18dB:ratio=2.2:attack=12:release=140:makeup=2.2,"
        "alimiter=limit=-1.5dB:attack=4:release=45:level=false"
    )
    run_cmd([
        FFMPEG, "-y", "-v", "error",
        "-i", str(raw_path),
        "-af", af,
        "-ar", str(SAMPLE_RATE),
        "-ac", "1",
        "-t", f"{DURATION_S:.6f}",
        "-c:a", "pcm_s16le",
        str(proc_path),
    ])

    vo_proc, _ = read_wav_mono_float(proc_path)
    # Ensure exact TOTAL_SAMPLES length
    if len(vo_proc) < TOTAL_SAMPLES:
        vo_proc.extend([0.0] * (TOTAL_SAMPLES - len(vo_proc)))
    elif len(vo_proc) > TOTAL_SAMPLES:
        vo_proc = array.array("d", vo_proc[:TOTAL_SAMPLES])

    # Enforce hard digital zero during silent windows (Beat 10, Climax dead-silence, Beat 20)
    def zero_window(t0: float, t1: float, ramp_ms: float = 10.0) -> None:
        i0 = max(0, int(round(t0 * SAMPLE_RATE)))
        i1 = min(TOTAL_SAMPLES, int(round(t1 * SAMPLE_RATE)))
        r = int(round((ramp_ms / 1000.0) * SAMPLE_RATE))
        # Ramp down just before i0
        for k in range(r):
            idx = i0 - r + k
            if 0 <= idx < TOTAL_SAMPLES:
                vo_proc[idx] *= 0.5 * (1.0 + math.cos(math.pi * k / r))
        # Hard zero [i0, i1)
        for idx in range(i0, i1):
            vo_proc[idx] = 0.0
        # Ramp up just after i1
        for k in range(r):
            idx = i1 + k
            if 0 <= idx < TOTAL_SAMPLES:
                vo_proc[idx] *= 0.5 * (1.0 - math.cos(math.pi * k / r))

    # Beat 10 (0 VO shutter burst)
    zero_window(27.55, 28.53, ramp_ms=8.0)
    # TRUE DEAD-SILENCE DROP immediately after FREEZES. (30.000 -> 31.000s)
    # Use tiny 4ms fade ending RIGHT at silence_start_s so [silence_start_s, silence_end_s] is 100% digital zero!
    zero_window(climax_info["silence_start_s"], climax_info["silence_end_s"], ramp_ms=4.0)
    # Beat 20 (0 VO resolution)
    zero_window(57.76, 60.00, ramp_ms=10.0)

    write_wav_mono(proc_path, vo_proc, SAMPLE_RATE)
    return vo_proc


# ---------------------------------------------------------------------------
# Stage 2B: Minimalist Documentary Cello + Felt-Piano + Pizzicato Music Bed
# ---------------------------------------------------------------------------
def midi_to_hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def synthesize_music_bed(silence_cut_s: float, silence_end_s: float) -> tuple[array.array, array.array]:
    """
    Pure deterministic 48kHz stereo Python DSP synthesis of a restrained Vox-Atlas
    investigative score in D minor:
      - Warm bowed cello bass/tenor sustain with gentle vibrato & harmonic warmth
      - Muted felt piano sparse documentary voicings (soft hammer + damped decay)
      - Subtle dry pizzicato eighth-note pulse (75 BPM = 0.40s eighth = 10 frames exact)
      - Hard knife-edge cut to digital zero at silence_cut_s (~29.52s) through silence_end_s (31.00s)
      - Somber cello + felt-piano resolution decaying cleanly to silence by 59.85s
    """
    left = array.array("d", [0.0]) * TOTAL_SAMPLES
    right = array.array("d", [0.0]) * TOTAL_SAMPLES
    rng = DeterministicRNG(0x4D555349)

    # Helper to add bowed cello note (warm odd/even harmonics, gentle bow attack, slow vibrato)
    def add_cello(
        t_start: float,
        dur: float,
        midi: float,
        amp: float,
        attack: float = 0.45,
        release: float = 0.55,
        pan: float = -0.15,
        swell_end: float = 1.0,
    ) -> None:
        s0 = max(0, int(round(t_start * SAMPLE_RATE)))
        n = int(round(dur * SAMPLE_RATE))
        s1 = min(TOTAL_SAMPLES, s0 + n)
        if s1 <= s0:
            return
        freq = midi_to_hz(midi)
        lg = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        rg = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        # Bowed cello harmonic spectrum (warm, wood-resonant, no harsh upper buzz)
        harms = [
            (1.0, 1.00),
            (2.0, 0.58),
            (3.0, 0.34),
            (4.0, 0.16),
            (5.0, 0.08),
            (6.0, 0.035),
        ]
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        att_s = max(0.02, attack)
        rel_s = max(0.02, release)
        vib_rate = 4.6
        vib_depth = 0.0042  # subtle natural string vibrato

        phase = 0.0
        for i in range(s1 - s0):
            t = i * inv_sr
            # Envelope
            if t < att_s:
                env = 0.5 * (1.0 - math.cos(math.pi * t / att_s))
            elif t > dur - rel_s:
                rem = max(0.0, dur - t)
                env = 0.5 * (1.0 - math.cos(math.pi * rem / rel_s))
            else:
                env = 1.0
            # Optional dynamic crescendo toward swell_end
            if swell_end != 1.0:
                prog = t / dur
                env *= 1.0 + (swell_end - 1.0) * (prog * prog)

            # Vibrato ramps in gently after 0.35s
            vib_env = min(1.0, t / 0.6)
            inst_freq = freq * (1.0 + vib_depth * vib_env * math.sin(two_pi * vib_rate * t))
            phase += two_pi * inst_freq * inv_sr

            val = 0.0
            for h_mul, h_amp in harms:
                val += h_amp * math.sin(phase * h_mul)
            val *= env * 0.48
            idx = s0 + i
            left[idx] += val * lg
            right[idx] += val * rg

    # Helper to add muted felt-piano note (intimate soft hammer + warm decaying fundamental)
    def add_felt_piano(t_start: float, dur: float, midi: float, amp: float, pan: float = 0.18) -> None:
        s0 = max(0, int(round(t_start * SAMPLE_RATE)))
        n = int(round(dur * SAMPLE_RATE))
        s1 = min(TOTAL_SAMPLES, s0 + n)
        if s1 <= s0:
            return
        f0 = midi_to_hz(midi)
        lg = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        rg = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        # Slight piano inharmonicity + damped upper partials (felt mute)
        tau1 = max(0.45, dur * 0.42)
        tau2 = tau1 * 0.48
        tau3 = tau1 * 0.24
        # Soft felt hammer thump state
        lp_noise = 0.0
        for i in range(s1 - s0):
            t = i * inv_sr
            att = min(1.0, t / 0.011)
            rel = 1.0 if t < dur - 0.15 else max(0.0, (dur - t) / 0.15)
            e1 = math.exp(-t / tau1)
            e2 = math.exp(-t / tau2)
            e3 = math.exp(-t / tau3)
            tone = (
                1.00 * e1 * math.sin(two_pi * f0 * t)
                + 0.28 * e2 * math.sin(two_pi * (f0 * 2.0007) * t + 0.2)
                + 0.07 * e3 * math.sin(two_pi * (f0 * 3.0020) * t + 0.5)
            )
            # Subtle muted felt thud in first 18ms
            thud = 0.0
            if t < 0.025:
                lp_noise = 0.88 * lp_noise + 0.12 * rng.signed()
                thud = lp_noise * math.exp(-t / 0.006) * 0.18
            val = (tone * 0.62 + thud) * att * rel
            idx = s0 + i
            left[idx] += val * lg
            right[idx] += val * rg

    # Helper to add dry pizzicato string pluck (crisp editorial investigative tick-pulse)
    def add_pizzicato(t_start: float, midi: float, amp: float, pan: float = 0.0) -> None:
        dur = 0.48
        s0 = max(0, int(round(t_start * SAMPLE_RATE)))
        n = int(round(dur * SAMPLE_RATE))
        s1 = min(TOTAL_SAMPLES, s0 + n)
        if s1 <= s0:
            return
        f0 = midi_to_hz(midi)
        lg = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        rg = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        for i in range(s1 - s0):
            t = i * inv_sr
            att = min(1.0, t / 0.004)
            # Subtle initial pitch bend from string pluck tension
            pitch_drop = 1.0 + 0.009 * math.exp(-t / 0.022)
            p = two_pi * f0 * pitch_drop * t
            val = (
                1.00 * math.exp(-t / 0.15) * math.sin(p)
                + 0.46 * math.exp(-t / 0.085) * math.sin(2.0 * p + 0.3)
                + 0.20 * math.exp(-t / 0.045) * math.sin(3.0 * p + 0.7)
                + 0.08 * math.exp(-t / 0.020) * math.sin(4.0 * p)
            ) * att * 0.55
            idx = s0 + i
            left[idx] += val * lg
            right[idx] += val * rg

    # -----------------------------------------------------------------------
    # Musical Score Arrangement (D minor investigative documentary)
    # MIDI ref: D2=38, F2=41, G2=43, A2=45, Bb2=46, C3=48, D3=50, E3=52, F3=53,
    #           G3=55, A3=57, Bb3=58, C4=60, D4=62, E4=64, F4=65, G4=67, A4=69
    # -----------------------------------------------------------------------

    # 1) BOWED CELLO HARMONIC BED
    # Act 1 (00.20 - 07.60): Opening investigative gravity on D2
    add_cello(0.20, 7.60, 38, 0.20, attack=0.80, release=0.60, pan=-0.18)
    add_cello(3.20, 4.50, 45, 0.09, attack=0.90, release=0.60, pan=0.14)  # subtle A2 fifth

    # Act 2 (07.60 - 17.20): Persian Gulf map & six producers (Dm -> Bb -> C -> Am)
    add_cello(7.60, 3.30, 38, 0.22, attack=0.45, release=0.50, pan=-0.16)
    add_cello(10.80, 3.70, 34, 0.22, attack=0.45, release=0.50, pan=-0.16)  # Bb1
    add_cello(10.80, 3.70, 50, 0.09, attack=0.60, release=0.50, pan=0.16)   # D3 upper drone
    add_cello(14.40, 2.90, 36, 0.23, attack=0.40, release=0.45, pan=-0.14)  # C2
    add_cello(14.40, 2.90, 48, 0.10, attack=0.50, release=0.45, pan=0.14)

    # Act 3 (17.20 - 24.80): 21-mile pinch & twin shipping lanes (tighter tension)
    add_cello(17.20, 3.70, 38, 0.25, attack=0.35, release=0.40, pan=-0.18)
    add_cello(17.20, 3.70, 45, 0.13, attack=0.50, release=0.40, pan=0.18)
    add_cello(20.80, 4.10, 33, 0.25, attack=0.35, release=0.45, pan=-0.16)  # A1 tension
    add_cello(20.80, 4.10, 52, 0.10, attack=0.50, release=0.45, pan=0.18)   # E3

    # Act 4 (24.80 - 29.52): 1988 Tanker War darker minor & crescendo swell into hard silence cut!
    add_cello(24.80, 3.90, 34, 0.26, attack=0.30, release=0.40, pan=-0.18)  # Bb1 dark
    add_cello(24.80, 3.90, 41, 0.13, attack=0.40, release=0.40, pan=0.18)   # F2
    # Swell right up to silence_cut_s (~29.52s) — will be knife-cut clean!
    swell_dur = max(0.5, silence_cut_s - 28.50 + 0.15)
    add_cello(28.50, swell_dur, 38, 0.24, attack=0.25, release=0.10, pan=-0.15, swell_end=1.85)
    add_cello(28.50, swell_dur, 45, 0.14, attack=0.25, release=0.10, pan=0.15, swell_end=1.85)
    add_cello(28.65, swell_dur - 0.15, 53, 0.08, attack=0.30, release=0.10, pan=0.0, swell_end=1.75)

    # [DEAD SILENCE: silence_cut_s .. 31.00s — ZERO NOTES SCHEDULED!]

    # Act 5 (31.00 - 44.20): Lucid data re-entry (100-dot oil grid, LNG, Asia 84%)
    add_cello(31.10, 3.40, 38, 0.21, attack=0.45, release=0.45, pan=-0.16)
    add_cello(34.40, 3.30, 41, 0.21, attack=0.40, release=0.45, pan=-0.16)  # F2
    add_cello(37.60, 3.50, 36, 0.22, attack=0.40, release=0.45, pan=-0.14)  # C2
    add_cello(37.60, 3.50, 50, 0.10, attack=0.55, release=0.45, pan=0.18)   # warm upper pad D3
    add_cello(41.00, 3.30, 43, 0.22, attack=0.40, release=0.45, pan=-0.16)  # G2
    add_cello(41.00, 3.30, 50, 0.10, attack=0.50, release=0.45, pan=0.18)

    # Act 6 (44.20 - 54.80): Bypass pipelines counter-question -> unbypassable gap
    add_cello(44.20, 3.70, 34, 0.21, attack=0.40, release=0.45, pan=-0.16)  # Bb1
    add_cello(47.80, 3.90, 36, 0.22, attack=0.40, release=0.45, pan=-0.16)  # C2
    add_cello(51.60, 3.30, 33, 0.24, attack=0.40, release=0.50, pan=-0.16)  # A1 somber
    add_cello(51.60, 3.30, 45, 0.12, attack=0.50, release=0.50, pan=0.16)

    # Coda (54.80 - 59.82): Somber resolved D minor cello sustain decaying cleanly to silence by 59.85s
    add_cello(54.80, 5.02, 38, 0.25, attack=0.55, release=1.45, pan=-0.14)  # D2
    add_cello(54.80, 4.95, 45, 0.13, attack=0.70, release=1.45, pan=0.16)   # A2
    add_cello(56.20, 3.55, 53, 0.07, attack=0.80, release=1.35, pan=0.05)   # F3 warm minor third

    # 2) SPARSE MUTED FELT PIANO MOTIFS
    piano_events = [
        # Act 1 (intro sparse editorial notes)
        (0.25, 2.4, 62, 0.16, 0.20),   # D4
        (1.85, 2.2, 65, 0.13, -0.15),  # F4
        (3.40, 2.4, 64, 0.14, 0.18),   # E4
        (5.65, 2.2, 62, 0.15, -0.12),  # D4
        (6.45, 1.8, 57, 0.12, 0.14),   # A3
        # Act 2 (Persian Gulf map)
        (7.80, 2.4, 62, 0.15, 0.18),
        (9.40, 2.0, 69, 0.12, -0.16),  # A4
        (11.00, 2.4, 65, 0.14, 0.18),  # F4
        (12.60, 2.0, 62, 0.13, -0.14),
        (14.60, 2.2, 64, 0.14, 0.18),  # E4
        (16.00, 1.8, 60, 0.12, -0.15), # C4
        # Act 3 (21-mile pinch)
        (17.40, 2.4, 62, 0.15, 0.18),
        (19.20, 2.0, 65, 0.14, -0.16),
        (21.00, 2.2, 64, 0.14, 0.18),
        (22.60, 2.0, 69, 0.13, -0.16),
        # Act 4 (1988 Tanker War)
        (25.00, 2.2, 65, 0.15, 0.16),
        (26.40, 1.9, 62, 0.14, -0.16),
        # Act 5 (Post-silence clarity: 100-dot grid, LNG, Asia)
        (31.40, 2.4, 62, 0.15, 0.18),
        (33.00, 2.0, 65, 0.13, -0.15),
        (34.60, 2.2, 69, 0.14, 0.18),
        (36.20, 2.0, 65, 0.12, -0.14),
        (37.80, 2.4, 64, 0.14, 0.18),
        (39.40, 2.0, 60, 0.12, -0.15),
        (41.20, 2.2, 67, 0.14, 0.18),  # G4
        (42.80, 2.0, 65, 0.13, -0.15),
        # Act 6 (Bypass pipelines & table)
        (44.40, 2.4, 62, 0.14, 0.18),
        (46.00, 2.0, 58, 0.13, -0.16), # Bb3
        (48.00, 2.2, 60, 0.14, 0.18),  # C4
        (49.80, 2.0, 64, 0.13, -0.15),
        (51.80, 2.4, 64, 0.14, 0.18),
        (53.40, 2.0, 61, 0.12, -0.15), # C#4 subtle leading tone to D
        # Coda: Final sparse 3-note editorial resolution (A4 -> F4 -> D4)
        (55.40, 2.6, 69, 0.16, 0.16),  # A4
        (56.60, 2.6, 65, 0.15, -0.14), # F4
        (57.85, 1.98, 62, 0.18, 0.04), # D4 final resting chord tone
        (57.85, 1.95, 50, 0.13, -0.06), # D3 octave warmth
    ]
    for t_s, d_s, m_n, amp, pan in piano_events:
        if t_s < silence_cut_s - 0.1 or t_s >= silence_end_s:
            add_felt_piano(t_s, d_s, m_n, amp, pan)

    # 3) MINIMAL PIZZICATO INVESTIGATIVE PULSE (0.40s eighth-note grid = 10 frames @ 25fps!)
    # Gentle rhythmic drive from Beat 04 (07.60s) -> Beat 09 (27.20s), and Beat 12 (31.40s) -> 57.20s
    pizz_patterns = [
        # (t_start, t_end, chord_midis, step_s, base_amp)
        (7.60, 10.80, [50, 57, 53, 57], 0.40, 0.11),        # Dm
        (10.80, 14.40, [46, 53, 50, 53], 0.40, 0.12),       # Bb
        (14.40, 17.20, [48, 55, 52, 55], 0.40, 0.12),       # C
        (17.20, 20.80, [50, 57, 53, 57], 0.40, 0.13),       # Dm (pinch)
        (20.80, 24.80, [45, 52, 48, 52], 0.40, 0.14),       # Am (shipping lanes)
        (24.80, 27.40, [46, 50, 53, 50], 0.40, 0.12),       # Bb minor tension
        # Resumes after dead-silence ping at 31.40s, drops cleanly out at 57.20s!
        (31.40, 34.40, [50, 57, 53, 57], 0.40, 0.11),       # Dm (100-dot grid)
        (34.40, 37.60, [53, 57, 60, 57], 0.40, 0.12),       # F (1 in 5)
        (37.60, 41.00, [48, 55, 52, 55], 0.40, 0.12),       # C (LNG)
        (41.00, 44.20, [43, 50, 53, 50], 0.40, 0.12),       # Gm (Asia)
        (44.20, 47.80, [46, 53, 50, 53], 0.40, 0.11),       # Bb (Bypass)
        (47.80, 51.60, [48, 55, 52, 55], 0.40, 0.11),       # C (Table)
        (51.60, 54.80, [45, 52, 48, 52], 0.40, 0.10),       # Am (Gap)
        (54.80, 57.20, [50, 57, 53, 50], 0.40, 0.08),       # Dm tapering out by 57.2s
    ]
    for seg_start, seg_end, notes, step, base_amp in pizz_patterns:
        k = 0
        t = seg_start
        while t < seg_end - 0.05:
            midi_n = notes[k % len(notes)]
            # Accent pattern: downbeat slightly warmer, offbeats delicate
            accent = 1.0 if (k % 2 == 0) else 0.72
            pan = -0.22 if (k % 2 == 0) else 0.22
            add_pizzicato(t, midi_n, base_amp * accent, pan=pan)
            t += step
            k += 1

    # Write raw music stem, pass through warm editorial FFmpeg EQ + vocal-formant carve + subtle room
    raw_music_path = STEMS_DIR / "music_raw.wav"
    filt_music_path = STEMS_DIR / "music_bed.wav"
    write_wav_stereo(raw_music_path, left, right, SAMPLE_RATE)

    # Warm editorial filtering:
    # - Gentle 45Hz sub cleanup
    # - Low-mid warmth +2dB @ 160Hz
    # - Carve vocal formant pocket (-3.0dB @ 1.3kHz, -6.0dB @ 2.8kHz) so VO sits effortlessly on top
    # - Smooth warm rolloff above 5.5kHz
    # - Subtle natural studio room tail (BEFORE we apply the hard digital-zero silence gate!)
    music_af = (
        "highpass=f=45:p=2,"
        "equalizer=f=160:t=q:w=1.0:g=2.0,"
        "equalizer=f=1300:t=q:w=1.3:g=-3.0,"
        "equalizer=f=2800:t=q:w=1.2:g=-6.0,"
        "lowpass=f=5800:p=2,"
        "aecho=0.85:0.72:26|47:0.15|0.09"
    )
    run_cmd([
        FFMPEG, "-y", "-v", "error",
        "-i", str(raw_music_path),
        "-af", music_af,
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-t", f"{DURATION_S:.6f}",
        "-c:a", "pcm_s16le",
        str(filt_music_path),
    ])

    ml, mr, _ = read_wav_stereo_float(filt_music_path)
    if len(ml) < TOTAL_SAMPLES:
        pad = TOTAL_SAMPLES - len(ml)
        ml.extend([0.0] * pad)
        mr.extend([0.0] * pad)
    else:
        ml = array.array("d", ml[:TOTAL_SAMPLES])
        mr = array.array("d", mr[:TOTAL_SAMPLES])

    # ENFORCE HARD KNIFE-EDGE DEAD-SILENCE CUT ON MUSIC BED:
    # 15ms cosine cut ending at EXACTLY silence_cut_s (~29.52s) -> TRUE DIGITAL ZERO through silence_end_s (31.00s)!
    cut_idx = int(round(silence_cut_s * SAMPLE_RATE))
    resume_idx = int(round(silence_end_s * SAMPLE_RATE))
    ramp_down = int(round(0.015 * SAMPLE_RATE))
    for k in range(ramp_down):
        idx = cut_idx - ramp_down + k
        if 0 <= idx < TOTAL_SAMPLES:
            g = 0.5 * (1.0 + math.cos(math.pi * k / ramp_down))
            ml[idx] *= g
            mr[idx] *= g
    for idx in range(cut_idx, min(TOTAL_SAMPLES, resume_idx)):
        ml[idx] = 0.0
        mr[idx] = 0.0
    # Clean 15ms entry right at 31.00s
    ramp_up = int(round(0.015 * SAMPLE_RATE))
    for k in range(ramp_up):
        idx = resume_idx + k
        if 0 <= idx < TOTAL_SAMPLES:
            g = 0.5 * (1.0 - math.cos(math.pi * k / ramp_up))
            ml[idx] *= g
            mr[idx] *= g

    # Clean ending fade to exact digital silence by 59.85s
    fade_start = int(round(59.10 * SAMPLE_RATE))
    fade_end = int(round(59.85 * SAMPLE_RATE))
    for idx in range(fade_start, min(TOTAL_SAMPLES, fade_end)):
        prog = (idx - fade_start) / max(1, fade_end - fade_start)
        g = 0.5 * (1.0 + math.cos(math.pi * prog))
        ml[idx] *= g
        mr[idx] *= g
    for idx in range(fade_end, TOTAL_SAMPLES):
        ml[idx] = 0.0
        mr[idx] = 0.0

    write_wav_stereo(filt_music_path, ml, mr, SAMPLE_RATE)
    return ml, mr


# ---------------------------------------------------------------------------
# Stage 2C: Subtle Tactile Documentary Foley Stems
# ---------------------------------------------------------------------------
def synthesize_foley(silence_cut_s: float, silence_end_s: float) -> tuple[array.array, array.array]:
    """
    Synthesize every subtle physical/tactile Foley cue specified in PLAN.md & brief:
      - 00.08s: Soft paper settle
      - 03.40s: Highlighter marker air swish
      - 05.60s: Delicate title reveal tick
      - 07.60s: Soft paper-slide whoosh (Join #1)
      - 11.2, 11.6, 12.0, 12.4, 12.8s: 5 crisp map/producer ticks
      - 15.80s: Musandam demarcation click
      - 17.20s: Soft lens-glide air breath (Join #2)
      - 19.20s: Crisp caliper snap
      - 21.40s, 22.60s: Maritime sonar ticks
      - 25.20s: Manila folder slide rustle (Join #3)
      - 27.60, 27.80, 28.00, 28.20, 28.40s: 5 frame-exact mechanical 35mm SLR shutter clicks!
      - [29.52s .. 31.00s]: STRICT ZERO (DEAD SILENCE)
      - 31.00s: Delicate resonant marimba/sonar ping launching Beat 12 out of silence!
      - 34.50..35.30s: Data-dot cascade ticks (10 crisp ticks)
      - 37.80s: Mechanical switch click (LNG card)
      - 41.00s: Paper-map glide whoosh (Asia arc)
      - 42.0, 42.3, 42.6, 42.9s: 4 Asia pin ticks
      - 48.2, 49.0, 49.8s: 3 dashed-table row ticks
      - 52.40s: Soft bracket lock click
    """
    left = array.array("d", [0.0]) * TOTAL_SAMPLES
    right = array.array("d", [0.0]) * TOTAL_SAMPLES
    rng = DeterministicRNG(0x464F4C45)

    def add_sample(idx: int, val: float, pan: float = 0.0) -> None:
        if 0 <= idx < TOTAL_SAMPLES:
            lg = math.cos((pan + 1.0) * math.pi * 0.25)
            rg = math.sin((pan + 1.0) * math.pi * 0.25)
            left[idx] += val * lg
            right[idx] += val * rg

    def add_band_noise_sweep(
        t_start: float,
        dur: float,
        amp: float,
        f_lo: float,
        f_hi: float,
        peak_pos: float = 0.35,
        pan: float = 0.0,
    ) -> None:
        """Filtered noise brush for paper settle, highlighter swish, folder slide, air glide."""
        s0 = int(round(t_start * SAMPLE_RATE))
        n = int(round(dur * SAMPLE_RATE))
        # Simple 2-pole resonant bandpass via state-variable filter
        low = 0.0
        band = 0.0
        q = 1.6
        inv_sr = 1.0 / SAMPLE_RATE
        for i in range(n):
            u = i / max(1, n - 1)
            # Smooth bell envelope peaking at peak_pos
            if u < peak_pos:
                env = math.sin(0.5 * math.pi * (u / max(1e-4, peak_pos))) ** 1.4
            else:
                env = math.cos(0.5 * math.pi * ((u - peak_pos) / max(1e-4, 1.0 - peak_pos))) ** 1.8
            fc = f_lo + (f_hi - f_lo) * u
            f_coeff = 2.0 * math.sin(math.pi * min(0.45, fc * inv_sr))
            x = rng.signed()
            low += f_coeff * band
            high = x - low - band / q
            band += f_coeff * high
            add_sample(s0 + i, band * env * amp, pan=pan)

    def add_tactile_tick(
        t_start: float,
        amp: float,
        freq: float = 1650.0,
        decay: float = 0.014,
        pan: float = 0.0,
    ) -> None:
        """Crisp dry mechanical/wood editorial tick (producer, data-dot, pin, table row)."""
        s0 = int(round(t_start * SAMPLE_RATE))
        n = int(round(0.08 * SAMPLE_RATE))
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        for i in range(n):
            t = i * inv_sr
            click = rng.signed() * math.exp(-t / 0.0018) * 0.45
            body = (
                0.75 * math.sin(two_pi * freq * t) * math.exp(-t / decay)
                + 0.35 * math.sin(two_pi * (freq * 1.62) * t) * math.exp(-t / (decay * 0.55))
            )
            add_sample(s0 + i, (click + body) * amp, pan=pan)

    def add_caliper_snap(t_start: float, amp: float = 0.28, pan: float = 0.0) -> None:
        """Metallic precision brass caliper stop snap."""
        s0 = int(round(t_start * SAMPLE_RATE))
        n = int(round(0.11 * SAMPLE_RATE))
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        for i in range(n):
            t = i * inv_sr
            imp = rng.signed() * math.exp(-t / 0.0015) * 0.6
            ring = (
                0.65 * math.sin(two_pi * 2420.0 * t) * math.exp(-t / 0.018)
                + 0.45 * math.sin(two_pi * 3890.0 * t) * math.exp(-t / 0.011)
                + 0.25 * math.sin(two_pi * 5320.0 * t) * math.exp(-t / 0.006)
            )
            add_sample(s0 + i, (imp + ring) * amp, pan=pan)

    def add_camera_shutter(t_start: float, amp: float = 0.46, pan: float = 0.0) -> None:
        """
        Authentic mechanical 35mm SLR camera shutter click-clack:
          - t=0ms: crisp mirror-flip metallic click
          - t=16ms: focal-plane shutter curtain release snap
          - t=36ms: subtle damped spring settle
        """
        s0 = int(round(t_start * SAMPLE_RATE))
        n = int(round(0.11 * SAMPLE_RATE))
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        lp1 = 0.0
        for i in range(n):
            t = i * inv_sr
            nz = rng.signed()
            lp1 = 0.55 * lp1 + 0.45 * nz
            hp = nz - lp1
            # Transient 1: Mirror up (0ms)
            e1 = math.exp(-t / 0.0028)
            m1 = (hp * 0.85 + math.sin(two_pi * 2950.0 * t) * 0.40 + math.sin(two_pi * 820.0 * t) * 0.30) * e1
            # Transient 2: Curtain slap (17ms)
            m2 = 0.0
            if t >= 0.017:
                dt2 = t - 0.017
                e2 = math.exp(-dt2 / 0.0038)
                m2 = (hp * 0.95 + math.sin(two_pi * 1880.0 * dt2) * 0.45 + math.sin(two_pi * 490.0 * dt2) * 0.35) * e2
            # Transient 3: Spring settle (37ms)
            m3 = 0.0
            if t >= 0.037:
                dt3 = t - 0.037
                e3 = math.exp(-dt3 / 0.0055)
                m3 = (lp1 * 0.35 + math.sin(two_pi * 1340.0 * dt3) * 0.20) * e3
            add_sample(s0 + i, (m1 + m2 * 0.90 + m3 * 0.45) * amp, pan=pan)

    def add_marimba_sonar_ping(t_start: float, amp: float = 0.36, freq: float = 587.33, pan: float = 0.0) -> None:
        """
        Delicate resonant Vox marimba/sonar ping (D5 = 587.33 Hz) launching Beat 12
        cleanly out of the 1.00s dead-silence drop.
        """
        s0 = int(round(t_start * SAMPLE_RATE))
        dur = 1.65
        n = int(round(dur * SAMPLE_RATE))
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        for i in range(n):
            t = i * inv_sr
            att = min(1.0, t / 0.003)
            # Pure marimba fundamental + tuned 4th harmonic (wood bar overtone) + gentle sonar octave shimmer
            val = (
                1.00 * math.exp(-t / 0.42) * math.sin(two_pi * freq * t)
                + 0.26 * math.exp(-t / 0.14) * math.sin(two_pi * (freq * 2.0) * t)
                + 0.14 * math.exp(-t / 0.035) * math.sin(two_pi * (freq * 3.98) * t)
                + 0.10 * math.exp(-t / 0.006) * rng.signed()  # soft yarn mallet transient
            ) * att * 0.68
            add_sample(s0 + i, val * amp, pan=pan)

    def add_maritime_ping(t_start: float, amp: float = 0.14, freq: float = 1174.66, pan: float = 0.12) -> None:
        """Quiet restrained maritime sonar/radar tick for Beat 08 shipping lanes."""
        s0 = int(round(t_start * SAMPLE_RATE))
        n = int(round(0.32 * SAMPLE_RATE))
        two_pi = 2.0 * math.pi
        inv_sr = 1.0 / SAMPLE_RATE
        for i in range(n):
            t = i * inv_sr
            att = min(1.0, t / 0.004)
            val = (
                0.85 * math.sin(two_pi * freq * t) * math.exp(-t / 0.075)
                + 0.20 * math.sin(two_pi * (freq * 2.0) * t) * math.exp(-t / 0.030)
            ) * att
            add_sample(s0 + i, val * amp, pan=pan)

    # --- Place every Foley cue strictly on its exact editorial timestamp ---
    # Beat 01: Soft paper settle
    add_band_noise_sweep(0.08, 0.18, amp=0.14, f_lo=1100.0, f_hi=2400.0, peak_pos=0.30, pan=-0.10)
    # Beat 02: Highlighter marker air swish
    add_band_noise_sweep(3.40, 0.44, amp=0.13, f_lo=1400.0, f_hi=3200.0, peak_pos=0.45, pan=0.08)
    # Beat 03: Delicate title tick
    add_tactile_tick(5.60, amp=0.16, freq=1420.0, decay=0.018, pan=0.0)
    # Beat 04: Spatial Join #1 paper-slide whoosh
    add_band_noise_sweep(7.60, 0.55, amp=0.12, f_lo=450.0, f_hi=1300.0, peak_pos=0.40, pan=0.15)
    # Beat 05: 5 crisp map/producer ticks (11.2 - 12.8s)
    for k, ts in enumerate([11.20, 11.60, 12.00, 12.40, 12.80]):
        add_tactile_tick(ts, amp=0.17, freq=1500.0 + k * 90.0, decay=0.012, pan=-0.20 + k * 0.10)
    # Beat 06: Musandam demarcation click
    add_tactile_tick(15.80, amp=0.18, freq=1820.0, decay=0.012, pan=0.05)
    # Beat 07: Spatial Join #2 subtle lens-glide breath + caliper snap
    add_band_noise_sweep(17.20, 0.60, amp=0.10, f_lo=320.0, f_hi=900.0, peak_pos=0.50, pan=0.0)
    add_caliper_snap(19.20, amp=0.25, pan=0.0)
    # Beat 08: Maritime sonar ticks
    add_maritime_ping(21.40, amp=0.14, freq=1174.66, pan=-0.18)
    add_maritime_ping(22.60, amp=0.14, freq=1318.51, pan=0.18)
    # Beat 09: Manila folder slide paper rustle
    add_band_noise_sweep(25.20, 0.38, amp=0.17, f_lo=850.0, f_hi=2200.0, peak_pos=0.32, pan=0.12)
    # Beat 10: 5 frame-exact mechanical 35mm camera-shutter click-clacks (0 VO!)
    shutter_pans = [-0.14, 0.10, -0.06, 0.12, 0.0]
    for ts, p in zip([27.60, 27.80, 28.00, 28.20, 28.40], shutter_pans):
        add_camera_shutter(ts, amp=0.50, pan=p)

    # [29.52s .. 31.00s]: STRICT ZERO — NO FOLEY!

    # Beat 12: Delicate marimba/sonar ping at EXACT 31.00s launching out of dead silence!
    add_marimba_sonar_ping(silence_end_s, amp=0.38, freq=587.33, pan=0.0)
    # Beat 13: Data-dot cascade ticks (34.50 - 35.30s)
    for k in range(11):
        ts = 34.50 + k * 0.08
        add_tactile_tick(ts, amp=0.12, freq=1350.0 + k * 55.0, decay=0.009, pan=-0.25 + k * 0.05)
    # Beat 14: Mechanical switch click
    add_tactile_tick(37.80, amp=0.19, freq=1920.0, decay=0.011, pan=0.12)
    # Beat 15: Paper-map glide whoosh + 4 Asia pin ticks (42.0 - 42.9s)
    add_band_noise_sweep(41.00, 0.48, amp=0.11, f_lo=480.0, f_hi=1350.0, peak_pos=0.40, pan=-0.12)
    for k, ts in enumerate([42.00, 42.30, 42.60, 42.90]):
        add_tactile_tick(ts, amp=0.18, freq=1680.0 + k * 110.0, decay=0.013, pan=-0.15 + k * 0.12)
    # Beat 17: 3 dashed-table row ticks (48.2, 49.0, 49.8s)
    for k, ts in enumerate([48.20, 49.00, 49.80]):
        add_tactile_tick(ts, amp=0.22, freq=1180.0 + k * 140.0, decay=0.016, pan=0.0)
    # Beat 18: Crisp bracket snap
    add_caliper_snap(52.40, amp=0.20, pan=0.0)

    # Enforce strict digital zero throughout [silence_cut_s, silence_end_s)
    c0 = int(round(silence_cut_s * SAMPLE_RATE))
    c1 = int(round(silence_end_s * SAMPLE_RATE))
    for idx in range(c0, min(TOTAL_SAMPLES, c1)):
        left[idx] = 0.0
        right[idx] = 0.0

    foley_path = STEMS_DIR / "foley_stems.wav"
    write_wav_stereo(foley_path, left, right, SAMPLE_RATE)
    return left, right


# ---------------------------------------------------------------------------
# Stage 2D: Master Mix, Sidechain Ducking, Loudness Normalization & Export
# ---------------------------------------------------------------------------
def compute_vo_duck_envelope(vo: array.array) -> array.array:
    """
    Deterministic smooth ducking gain curve for the music bed:
      - When VO is active: music sits cleanly at ~0.72x (-2.8 dB duck)
      - During VO breaths / Beat 10 / Beat 20: music breathes gracefully up to 1.00x
    """
    win = int(round(0.050 * SAMPLE_RATE))  # 50ms RMS blocks (1200 blocks for 60s)
    n_blocks = (TOTAL_SAMPLES + win - 1) // win
    block_gain = [1.0] * n_blocks
    thresh = 0.018
    for b in range(n_blocks):
        s0 = b * win
        s1 = min(TOTAL_SAMPLES, s0 + win)
        acc = 0.0
        for i in range(s0, s1):
            acc += vo[i] * vo[i]
        rms = math.sqrt(acc / max(1, s1 - s0))
        block_gain[b] = 0.68 if rms > thresh else 1.00

    # Smooth block transitions (fast attack 100ms, gentle release 350ms)
    smoothed = [1.0] * n_blocks
    cur = 1.0
    for b in range(n_blocks):
        tgt = block_gain[b]
        alpha = 0.45 if tgt < cur else 0.14
        cur = cur + alpha * (tgt - cur)
        smoothed[b] = cur

    env = array.array("d", [1.0]) * TOTAL_SAMPLES
    for b in range(n_blocks):
        s0 = b * win
        s1 = min(TOTAL_SAMPLES, s0 + win)
        g0 = smoothed[b]
        g1 = smoothed[min(n_blocks - 1, b + 1)]
        span = max(1, s1 - s0)
        for i in range(s0, s1):
            env[i] = g0 + (g1 - g0) * ((i - s0) / span)
    return env


def measure_ebur128(path: Path) -> dict[str, float]:
    """Measure Integrated LUFS, LRA, and True Peak via FFmpeg ebur128 filter."""
    res = run_cmd([
        FFMPEG, "-nostats", "-i", str(path),
        "-filter_complex", "ebur128=peak=true",
        "-f", "null", "-",
    ])
    stderr = res.stderr
    # Parse Summary block at the end
    summary_idx = stderr.rfind("Summary:")
    tail = stderr[summary_idx:] if summary_idx != -1 else stderr

    def grab(pattern: str, default: float = 0.0) -> float:
        m = re.search(pattern, tail)
        return float(m.group(1)) if m else default

    return {
        "integrated_lufs": grab(r"I:\s+([-\d.]+)\s+LUFS", -99.0),
        "lra_lu": grab(r"LRA:\s+([-\d.]+)\s+LU", 0.0),
        "true_peak_dbtp": grab(r"Peak:\s+([-\d.]+)\s+dBFS", 0.0),
    }


def detect_silences(path: Path, noise_db: float = -60.0, min_dur: float = 0.8) -> list[dict[str, float]]:
    res = run_cmd([
        FFMPEG, "-nostats", "-i", str(path),
        "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}",
        "-f", "null", "-",
    ])
    silences: list[dict[str, float]] = []
    cur_start = None
    for line in res.stderr.splitlines():
        m_st = re.search(r"silence_start:\s*([-\d.]+)", line)
        if m_st:
            cur_start = float(m_st.group(1))
        m_en = re.search(r"silence_end:\s*([-\d.]+)\s*\|\s*silence_duration:\s*([-\d.]+)", line)
        if m_en:
            silences.append({
                "start_s": cur_start if cur_start is not None else float(m_en.group(1)) - float(m_en.group(2)),
                "end_s": float(m_en.group(1)),
                "duration_s": float(m_en.group(2)),
            })
            cur_start = None
    return silences


def mix_and_master(
    vo: array.array,
    music_l: array.array,
    music_r: array.array,
    foley_l: array.array,
    foley_r: array.array,
    climax_info: dict[str, Any],
) -> dict[str, Any]:
    """
    Combine stems with editorial balance (music ~18 dB below VO, tactile Foley dry & crisp),
    apply precision EBU R128 gain + True Peak ceiling (-1.2 dBTP), re-enforce exact sample-zero
    during [silence_start_s, silence_end_s], and export 48kHz 256kbps master_audio.mp3.
    """
    duck_env = compute_vo_duck_envelope(vo)

    # Editorial stem balance gains:
    # VO lead (0 dB reference), music bed understated (-14.5 dB nominal, ducked to -17.8 dB under VO),
    # Foley dry & tactile (-9 dB bus gain -> ~-18 to -24 dB relative to VO peaks; shutter clicks pop cleanly)
    g_vo = 0.85
    g_music = 0.23
    g_foley = 0.42

    mix_l = array.array("d", [0.0]) * TOTAL_SAMPLES
    mix_r = array.array("d", [0.0]) * TOTAL_SAMPLES
    for i in range(TOTAL_SAMPLES):
        v = vo[i] * g_vo
        mg = g_music * duck_env[i]
        mix_l[i] = v + music_l[i] * mg + foley_l[i] * g_foley
        mix_r[i] = v + music_r[i] * mg + foley_r[i] * g_foley

    # Enforce hard digital zero across ALL stems during [silence_start_s, silence_end_s]
    s_start = int(round(climax_info["silence_start_s"] * SAMPLE_RATE))
    s_end = int(round(climax_info["silence_end_s"] * SAMPLE_RATE))
    for idx in range(s_start, min(TOTAL_SAMPLES, s_end)):
        mix_l[idx] = 0.0
        mix_r[idx] = 0.0

    premaster_wav = STEMS_DIR / "premaster_mix.wav"
    write_wav_stereo(premaster_wav, mix_l, mix_r, SAMPLE_RATE)

    # Measure integrated LUFS of premaster and compute exact linear gain to hit TARGET_LUFS (-13.0 LUFS)
    pre_stats = measure_ebur128(premaster_wav)
    delta_db = TARGET_LUFS - pre_stats["integrated_lufs"]
    print(
        f"[master] Premaster: I={pre_stats['integrated_lufs']:.2f} LUFS, "
        f"LRA={pre_stats['lra_lu']:.2f} LU, Peak={pre_stats['true_peak_dbtp']:.2f} dBTP "
        f"-> applying {delta_db:+.2f} dB + true-peak limiter ({TRUE_PEAK_CEILING_DB} dBTP)"
    )

    # Apply exact linear gain + clean transparent brickwall true-peak limiter via FFmpeg
    # (Using linear volume + alimiter instead of single-pass dynamic loudnorm preserves exact
    # dynamic contrast and prevents pumping into the dead-silence drop!)
    master_wav = STEMS_DIR / "master_audio_48k.wav"
    run_cmd([
        FFMPEG, "-y", "-v", "error",
        "-i", str(premaster_wav),
        "-af", f"volume={delta_db:.3f}dB,alimiter=limit={TRUE_PEAK_CEILING_DB}dB:attack=3:release=40:level=false",
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-t", f"{DURATION_S:.6f}",
        "-c:a", "pcm_s16le",
        str(master_wav),
    ])

    # Re-zero the exact dead-silence samples AND tail >= 59.85s after limiter so PCM is bit-perfect 0.0
    ml_f, mr_f, _ = read_wav_stereo_float(master_wav)
    if len(ml_f) < TOTAL_SAMPLES:
        pad = TOTAL_SAMPLES - len(ml_f)
        ml_f.extend([0.0] * pad)
        mr_f.extend([0.0] * pad)
    else:
        ml_f = array.array("d", ml_f[:TOTAL_SAMPLES])
        mr_f = array.array("d", mr_f[:TOTAL_SAMPLES])

    # 3ms ultra-clean micro-ramp into exact 0.0 at silence_start_s so there is zero click
    micro_r = int(round(0.003 * SAMPLE_RATE))
    for k in range(micro_r):
        idx = s_start - micro_r + k
        if 0 <= idx < TOTAL_SAMPLES:
            g = 0.5 * (1.0 + math.cos(math.pi * k / micro_r))
            ml_f[idx] *= g
            mr_f[idx] *= g
    for idx in range(s_start, min(TOTAL_SAMPLES, s_end)):
        ml_f[idx] = 0.0
        mr_f[idx] = 0.0
    for idx in range(int(round(59.86 * SAMPLE_RATE)), TOTAL_SAMPLES):
        ml_f[idx] = 0.0
        mr_f[idx] = 0.0

    write_wav_stereo(master_wav, ml_f, mr_f, SAMPLE_RATE)

    # Check if we need a second tiny trim to land squarely in [-13.8, -12.2] LUFS
    wav_stats = measure_ebur128(master_wav)
    if not (-13.8 <= wav_stats["integrated_lufs"] <= -12.2):
        adj_db = TARGET_LUFS - wav_stats["integrated_lufs"]
        print(f"[master] Fine-tuning loudness by {adj_db:+.2f} dB...")
        tmp_wav = STEMS_DIR / "master_audio_48k_adj.wav"
        run_cmd([
            FFMPEG, "-y", "-v", "error",
            "-i", str(master_wav),
            "-af", f"volume={adj_db:.3f}dB,alimiter=limit={TRUE_PEAK_CEILING_DB}dB:attack=3:release=40:level=false",
            "-ar", str(SAMPLE_RATE),
            "-ac", "2",
            "-t", f"{DURATION_S:.6f}",
            "-c:a", "pcm_s16le",
            str(tmp_wav),
        ])
        ml_f, mr_f, _ = read_wav_stereo_float(tmp_wav)
        for idx in range(s_start, min(TOTAL_SAMPLES, s_end)):
            ml_f[idx] = 0.0
            mr_f[idx] = 0.0
        for idx in range(int(round(59.86 * SAMPLE_RATE)), TOTAL_SAMPLES):
            ml_f[idx] = 0.0
            mr_f[idx] = 0.0
        write_wav_stereo(master_wav, ml_f, mr_f, SAMPLE_RATE)

    # Export final unified master_audio.mp3 (48 kHz, 256 kbps CBR, exact 60.00s)
    master_mp3 = AUDIO_DIR / "master_audio.mp3"
    run_cmd([
        FFMPEG, "-y", "-v", "error",
        "-i", str(master_wav),
        "-c:a", "libmp3lame",
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-b:a", "256k",
        "-t", f"{DURATION_S:.6f}",
        str(master_mp3),
    ])

    # Run full forensic verification on the final exported MP3!
    mp3_dur = ffprobe_duration(master_mp3)
    mp3_ebur = measure_ebur128(master_mp3)
    mp3_silences = detect_silences(master_mp3, noise_db=-60.0, min_dur=0.8)

    return {
        "master_mp3": str(master_mp3),
        "duration_s": mp3_dur,
        "ebur128": mp3_ebur,
        "silences": mp3_silences,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Vox Editorial 60s Master Audio & Word Timings")
    parser.add_argument("--synth-only", action="store_true", help="Only run Edge-TTS beat synthesis")
    parser.add_argument("--mix-only", action="store_true", help="Only run offline DSP, FFmpeg mix & QA")
    parser.add_argument("--force-synth", action="store_true", help="Re-synthesize all VO clips even if cached")
    args = parser.parse_args()

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    STEMS_DIR.mkdir(parents=True, exist_ok=True)

    if not args.mix_only:
        stage_synthesize(force=args.force_synth)
        if args.synth_only:
            print("[done] --synth-only complete.")
            return

    # Stage 2: Pure offline assembly, DSP, mastering & verification
    vo_raw, beats_out, words_out, climax_info = assemble_vo_timeline()
    vo_proc = process_vo_broadcast(vo_raw, climax_info)
    music_l, music_r = synthesize_music_bed(climax_info["silence_cut_s"], climax_info["silence_end_s"])
    foley_l, foley_r = synthesize_foley(climax_info["silence_cut_s"], climax_info["silence_end_s"])
    report = mix_and_master(vo_proc, music_l, music_r, foley_l, foley_r, climax_info)

    # Write ./audio/word_timings.json with exact required schema
    timings_payload = {
        "duration_s": round(DURATION_S, 3),
        "fps": FPS,
        "total_frames": TOTAL_FRAMES,
        "voice": VOICE,
        "integrated_lufs": round(report["ebur128"]["integrated_lufs"], 2),
        "climax_word": climax_info,
        "beats": beats_out,
        "words": words_out,
    }
    timings_path = AUDIO_DIR / "word_timings.json"
    timings_path.write_text(json.dumps(timings_payload, indent=2), encoding="utf-8")

    # Summary verification report
    print("\n================ MASTER AUDIO VERIFICATION ================")
    print(f"File:            {report['master_mp3']}")
    print(f"Duration:        {report['duration_s']:.6f} s (target: 60.000000 s)")
    print(f"Integrated LUFS: {report['ebur128']['integrated_lufs']:.2f} LUFS (target: -12 to -14 LUFS)")
    print(f"LRA:             {report['ebur128']['lra_lu']:.2f} LU")
    print(f"True Peak:       {report['ebur128']['true_peak_dbtp']:.2f} dBTP (target: <= -1.0 dBTP)")
    print(f"Word count:      {len(words_out)} timestamped words across {len(beats_out)} beats")
    print(f"Climax word:     {json.dumps(climax_info)}")
    print(f"Silence detect (-60dB, >=0.8s): {json.dumps(report['silences'])}")
    print("===========================================================\n")

    # Hard assertions
    assert abs(report["duration_s"] - 60.0) <= 0.03, f"Duration out of tolerance: {report['duration_s']}"
    assert -14.0 <= report["ebur128"]["integrated_lufs"] <= -12.0, (
        f"LUFS out of [-14, -12]: {report['ebur128']['integrated_lufs']}"
    )
    assert report["ebur128"]["true_peak_dbtp"] <= -1.0, (
        f"True peak exceeds -1.0 dBTP: {report['ebur128']['true_peak_dbtp']}"
    )
    climax_silence = [
        s for s in report["silences"]
        if 29.85 <= s["start_s"] <= 30.15 and s["duration_s"] >= 0.85
    ]
    assert climax_silence, f"Dead-silence drop after FREEZES. not verified! Got: {report['silences']}"
    print("[OK] All broadcast loudness, exact duration, word-timing, and dead-silence checks PASSED!")


if __name__ == "__main__":
    main()
