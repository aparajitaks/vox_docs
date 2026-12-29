#!/usr/bin/env node
/**
 * Captures 4-frame sub-beat motion strips across all Spatial Joins & Climax Freeze:
 *   Row 1: Join #1 (07.68s, 08.28s, 08.88s, 09.48s) — Opaque Broadsheet -> Persian Gulf 25°N Graticule
 *   Row 2: Join #2 (17.40s, 18.00s, 18.60s, 19.20s) — Continuous Rostrum Zoom -> 21-Mile Caliper
 *   Row 3: Join #3 (25.00s, 25.60s, 26.20s, 26.80s) — Shipping Lane (y=540) -> 1988 Dossier Timeline Rule
 *   Row 4: Climax & Join #4A (29.56s f739, 30.00s f750, 30.96s f774, 31.76s f794) — 1/25s FREEZES. + 0px Silence + 10x10 Grid
 * Outputs crisp 4x4 montage to ./qa/r02_join_strips.jpg and prints exact 1/25s climax pixel-diff verification.
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MAGICK = fs.existsSync("/opt/homebrew/bin/magick") ? "/opt/homebrew/bin/magick" : "magick";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp3": "audio/mpeg",
};

const STRIPS = [
  // Row 1: Spatial Join #1 (07.60 -> 09.60s)
  { id: "j1_0", t: 7.68, label: "JOIN #1 [1/4]  t=07.68s (f192) — Opaque Broadsheet Start" },
  { id: "j1_1", t: 8.28, label: "JOIN #1 [2/4]  t=08.28s (f207) — Seam Pull + 25°N Rule" },
  { id: "j1_2", t: 8.88, label: "JOIN #1 [3/4]  t=08.88s (f222) — Gulf Map Enters Cleanly" },
  { id: "j1_3", t: 9.48, label: "JOIN #1 [4/4]  t=09.48s (f237) — Settle on Persian Gulf" },
  // Row 2: Spatial Join #2 (17.20 -> 18.88s + 18.92s "21 miles" caliper)
  { id: "j2_0", t: 17.40, label: "JOIN #2 [1/4]  t=17.40s (f435) — Zoom Ramp Start" },
  { id: "j2_1", t: 18.00, label: "JOIN #2 [2/4]  t=18.00s (f450) — Peak Velocity Mid-Zoom" },
  { id: "j2_2", t: 18.60, label: "JOIN #2 [3/4]  t=18.60s (f465) — Decelerating on Pinch" },
  { id: "j2_3", t: 19.20, label: "JOIN #2 [4/4]  t=19.20s (f480) — 21 MILES Caliper Lock" },
  // Row 3: Spatial Join #3 (24.80 -> 26.80s)
  { id: "j3_0", t: 25.00, label: "JOIN #3 [1/4]  t=25.00s (f625) — Pull-Back + Bridge Draw" },
  { id: "j3_1", t: 25.60, label: "JOIN #3 [2/4]  t=25.60s (f640) — Crossing Walnut Seam" },
  { id: "j3_2", t: 26.20, label: "JOIN #3 [3/4]  t=26.20s (f655) — y=540 Lane -> 1988 Rule" },
  { id: "j3_3", t: 26.80, label: "JOIN #3 [4/4]  t=26.80s (f670) — Settle on 1988 Dossier" },
  // Row 4: Frame-Exact 1/25s Climax Freeze & Join #4A (29.56s -> 31.76s)
  { id: "cl_0", t: 29.56, label: "CLIMAX [f739]  t=29.56s — 'FREEZES.' Onset (29.545s VO)" },
  { id: "cl_1", t: 30.00, label: "SILENCE [f750] t=30.00s — Dead Silence Start (-∞ dB)" },
  { id: "cl_2", t: 30.96, label: "SILENCE [f774] t=30.96s — Silence End (0px Diff Proof)" },
  { id: "cl_3", t: 31.76, label: "JOIN #4A [f794] t=31.76s — Crimson Rule -> 10x10 Grid" },
];

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const filePath = path.resolve(ROOT, rel);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function waitForWs(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Chrome CDP did not become ready");
}

async function main() {
  const { server, baseUrl } = await startServer();
  const cdpPort = 9222 + Math.floor(process.pid % 500);
  const userDataDir = fs.mkdtempSync("/tmp/vox-r02-strips-");
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu-sandbox",
      "--no-sandbox",
      "--hide-scrollbars",
      "--window-size=1920,1080",
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  const tmpDir = path.join(ROOT, "qa", "r02_strip_frames");
  fs.mkdirSync(tmpDir, { recursive: true });

  try {
    const wsUrl = await waitForWs(cdpPort);
    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener("open", res);
      ws.addEventListener("error", rej);
    });

    let msgId = 0;
    const pending = new Map();
    ws.addEventListener("message", (ev) => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      }
    });
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: `${baseUrl}/index.html` });
    // Wait for timeline + all images
    for (let i = 0; i < 60; i++) {
      const { result } = await send("Runtime.evaluate", {
        expression: `Boolean(window.__setTime && Array.from(document.images).every(img => img.complete && img.naturalWidth > 0))`,
        returnByValue: true,
      });
      if (result.value) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    const tilePaths = [];
    const hashes = {};
    for (const item of STRIPS) {
      await send("Runtime.evaluate", {
        expression: `window.__setTime(${item.t}); void document.body.offsetHeight;`,
      });
      await new Promise((r) => setTimeout(r, 40));
      const { data } = await send("Page.captureScreenshot", { format: "png" });
      const buf = Buffer.from(data, "base64");
      const rawPng = path.join(tmpDir, `${item.id}.png`);
      fs.writeFileSync(rawPng, buf);
      hashes[item.id] = crypto.createHash("sha256").update(buf).digest("hex");

      const lblPng = path.join(tmpDir, `${item.id}_lbl.jpg`);
      spawnSync(
        MAGICK,
        [
          rawPng,
          "-resize", "560x315!",
          "-gravity", "South", "-background", "#1A1917", "-splice", "0x30",
          "-fill", "#EFECE4", "-font", "Helvetica-Bold", "-pointsize", "13",
          "-annotate", "+0+8", item.label,
          "-quality", "92",
          lblPng,
        ],
        { stdio: "inherit" }
      );
      tilePaths.push(lblPng);
    }

    // Exact 1/25s freeze comparison across f750 (30.00s) vs f774 (30.96s)
    const cmp = spawnSync(MAGICK, [
      "compare", "-metric", "AE",
      path.join(tmpDir, "cl_1.png"),
      path.join(tmpDir, "cl_2.png"),
      "null:",
    ], { encoding: "utf8" });
    const diffPx = `${cmp.stderr || ""}${cmp.stdout || ""}`.trim();
    console.log(`CLIMAX 1/25s FREEZE (f750 @ 30.00s vs f774 @ 30.96s): diffPx=${diffPx} | shaEqual=${hashes.cl_1 === hashes.cl_2}`);

    const outSheet = path.join(ROOT, "qa", "r02_join_strips.jpg");
    spawnSync(
      MAGICK,
      [
        "montage",
        ...tilePaths,
        "-tile", "4x4",
        "-geometry", "+10+10",
        "-background", "#121110",
        "-bordercolor", "#2E2B26", "-border", "1",
        "-title", "R02 SUB-BEAT SPATIAL JOIN & 1/25s CLIMAX FREEZE MOTION STRIPS (25fps)",
        "-fill", "#EFECE4", "-font", "Helvetica-Bold", "-pointsize", "22",
        "-quality", "92",
        outSheet,
      ],
      { stdio: "inherit" }
    );
    console.log(`WROTE ${outSheet}`);
    ws.close();
  } finally {
    chrome.kill("SIGKILL");
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
