#!/usr/bin/env node
/**
 * Vox Editorial Documentary — Full Automated QA Verification Harness
 * Owned exclusively by `qa-verifier`.
 *
 * Verifies:
 *  1. `npx hyperframes check --json` (and `npx hyperframes lint` if supported) -> 0 errors
 *  2. Audio cross-check: `audio/word_timings.json` + FFmpeg `ffprobe` / `silencedetect` / `ebur128`
 *     on `audio/master_audio.mp3`
 *  3. Local ephemeral static HTTP server (with Range support for <audio>) + headless Chrome
 *     (Playwright preferred when installed, zero-dep native CDP over Node WebSocket fallback)
 *  4. Runtime gates: 0 console errors, 0 pageerrors, 0 failed network/asset requests,
 *     0 broken <img>/<image> assets, opaque #root (#EFECE4), `window.__timelines["hormuz-explainer"]`
 *     present with exact 60s duration, zero CSS transitions/@keyframes
 *  5. 20 exact storyboard verification frames matching `./qa/storyboard_preview.jpg`:
 *     - All 4 Spatial Join midpoints (Join #1 ~08.6s, #2 ~18.3s, #3 ~25.8s, #4A ~31.7s, #4B ~45.1s)
 *     - Beat 10 5-frame archival strobe (28.2s + 5-plate liveness verification)
 *     - Exact climax impact word + dead-silence freeze check (0px diff between silence_start+0.1s
 *       and silence_end-0.1s)
 *     - Final frame (59.96s / frame 1499)
 *     - Backward-seek bit-determinism check
 *  6. Visible <text> (and HTML leaf text) bounding-box audit for 0 viewport clipping & 0 collisions
 *  7. Crisp 4x5 timestamped contact sheet at `./qa/draft1_vox_sheet.jpg` (+ optional brain copy)
 *     and structured JSON report at `./qa/qa_report.json`
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "..");

const PATH_ENV = `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || "/usr/bin:/bin"}`;
const EXEC_ENV = { ...process.env, PATH: PATH_ENV };

const CHROME_CANDIDATES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
];
const MAGICK_BIN = fs.existsSync("/opt/homebrew/bin/magick") ? "/opt/homebrew/bin/magick" : "magick";
const FFMPEG_BIN = fs.existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg";
const FFPROBE_BIN = fs.existsSync("/opt/homebrew/bin/ffprobe") ? "/opt/homebrew/bin/ffprobe" : "ffprobe";
const NPX_BIN = fs.existsSync("/opt/homebrew/bin/npx") ? "/opt/homebrew/bin/npx" : "npx";

const DEFAULT_BRAIN_COPY =
  "/Users/veritan/.gemini/antigravity/brain/e882f1bb-8231-4ea0-8228-38028a913f5a/draft1_vox_sheet.jpg";

// ---------------------------------------------------------------------------
// CLI Argument Parsing
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const opts = {
    root: WORKSPACE_ROOT,
    entry: "/index.html",
    outSheet: path.join(WORKSPACE_ROOT, "qa", "draft1_vox_sheet.jpg"),
    outReport: path.join(WORKSPACE_ROOT, "qa", "qa_report.json"),
    framesDir: path.join(WORKSPACE_ROOT, "qa", "frames"),
    brainCopy: DEFAULT_BRAIN_COPY,
    skipHyperframes: false,
    skipAudio: false,
    label: "DRAFT 1",
    chromePath: CHROME_CANDIDATES.find((p) => fs.existsSync(p)) || CHROME_CANDIDATES[0],
  };

  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root" && argv[i + 1]) opts.root = path.resolve(argv[++i]);
    else if (a === "--entry" && argv[i + 1]) opts.entry = argv[++i];
    else if (a === "--out-sheet" && argv[i + 1]) opts.outSheet = path.resolve(argv[++i]);
    else if (a === "--out-report" && argv[i + 1]) opts.outReport = path.resolve(argv[++i]);
    else if (a === "--frames-dir" && argv[i + 1]) opts.framesDir = path.resolve(argv[++i]);
    else if (a === "--brain-copy" && argv[i + 1]) opts.brainCopy = path.resolve(argv[++i]);
    else if (a === "--no-brain-copy") opts.brainCopy = null;
    else if (a === "--skip-hyperframes") opts.skipHyperframes = true;
    else if (a === "--skip-audio") opts.skipAudio = true;
    else if (a === "--label" && argv[i + 1]) opts.label = argv[++i];
    else if (a === "--chrome" && argv[i + 1]) opts.chromePath = argv[++i];
  }
  return opts;
}

// ---------------------------------------------------------------------------
// Utility Helpers
// ---------------------------------------------------------------------------
function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function round3(n) {
  return Math.round(Number(n) * 1000) / 1000;
}

function safeRun(bin, args, cwd = WORKSPACE_ROOT, timeoutMs = 90000) {
  const res = spawnSync(bin, args, {
    cwd,
    env: EXEC_ENV,
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 25 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const code = typeof res.status === "number" ? res.status : 1;
  const errMsg = res.error ? String(res.error.message || res.error) : "";
  return {
    ok: !res.error && code === 0,
    code,
    stdout: res.stdout ? String(res.stdout) : "",
    stderr: (res.stderr ? String(res.stderr) : "") + (errMsg ? `\n${errMsg}` : ""),
  };
}

function comparePngPixels(pathA, pathB) {
  // ImageMagick `compare -metric AE` prints changed pixel count to stderr (exit 0 if equal, 1 if different)
  const res = safeRun(MAGICK_BIN, ["compare", "-metric", "AE", pathA, pathB, "null:"]);
  const combined = `${res.stderr}\n${res.stdout}`.trim();
  const match = combined.match(/^([0-9]+(?:\.[0-9]+)?(?:e[+-]?[0-9]+)?)/i);
  if (match) {
    const val = Math.round(Number(match[1]));
    return { ok: true, changedPixels: val, raw: combined };
  }
  // Fallback: compare raw PNG bytes
  const eq = sha256(fs.readFileSync(pathA)) === sha256(fs.readFileSync(pathB));
  return { ok: false, changedPixels: eq ? 0 : -1, raw: combined };
}

function findJsonPayload(text) {
  const trimmed = (text || "").trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    // Try extracting outermost {...} or [...]
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
      } catch {
        // ignore
      }
    }
    const firstBracket = trimmed.indexOf("[");
    const lastBracket = trimmed.lastIndexOf("]");
    if (firstBracket >= 0 && lastBracket > firstBracket) {
      try {
        return JSON.parse(trimmed.slice(firstBracket, lastBracket + 1));
      } catch {
        // ignore
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// 1. HyperFrames CLI Checks
// ---------------------------------------------------------------------------
function runHyperframesChecks(rootDir) {
  const result = {
    check: { executed: false, ok: false, errorCount: null, warningCount: null, parsed: null, rawStdout: "", rawStderr: "" },
    lint: { executed: false, supported: false, ok: true, errorCount: 0, warningCount: 0, rawStdout: "", rawStderr: "" },
  };

  // Run `npx hyperframes check --json`
  const checkRes = safeRun(NPX_BIN, ["hyperframes", "check", "--json"], rootDir, 90000);
  result.check.executed = true;
  result.check.exitCode = checkRes.code;
  result.check.rawStdout = checkRes.stdout.slice(0, 12000);
  result.check.rawStderr = checkRes.stderr.slice(0, 6000);

  const parsed = findJsonPayload(checkRes.stdout) || findJsonPayload(checkRes.stderr);
  result.check.parsed = parsed;

  if (parsed && typeof parsed === "object") {
    let errors = 0;
    let warnings = 0;

    if (typeof parsed.errors === "number") {
      errors = parsed.errors;
    } else if (Array.isArray(parsed.errors)) {
      errors = parsed.errors.length;
    } else if (parsed.checks && typeof parsed.checks === "object") {
      for (const sec of Object.values(parsed.checks)) {
        if (!sec || typeof sec !== "object") continue;
        if (typeof sec.errors === "number") errors += sec.errors;
        else if (Array.isArray(sec.errors)) errors += sec.errors.length;
        if (typeof sec.warnings === "number") warnings += sec.warnings;
        else if (Array.isArray(sec.warnings)) warnings += sec.warnings.length;
        if (Array.isArray(sec.issues || sec.findings || sec.diagnostics)) {
          for (const item of sec.issues || sec.findings || sec.diagnostics) {
            const sev = String(item.severity || item.level || "").toLowerCase();
            if (sev === "error" || sev === "fatal") errors++;
            else if (sev === "warning" || sev === "warn") warnings++;
          }
        }
      }
    } else if (Array.isArray(parsed.diagnostics || parsed.issues || parsed.findings || parsed.results)) {
      const list = parsed.diagnostics || parsed.issues || parsed.findings || parsed.results;
      for (const item of list) {
        const sev = String(item.severity || item.level || item.type || "").toLowerCase();
        if (sev === "error" || sev === "fatal" || item.ok === false || item.passed === false) errors++;
        else if (sev === "warning" || sev === "warn") warnings++;
      }
    } else if (parsed.summary && typeof parsed.summary === "object") {
      if (typeof parsed.summary.errors === "number") errors = parsed.summary.errors;
      if (typeof parsed.summary.warnings === "number") warnings = parsed.summary.warnings;
    } else if (typeof parsed.ok === "boolean") {
      errors = parsed.ok ? 0 : 1;
    } else if (typeof parsed.valid === "boolean") {
      errors = parsed.valid ? 0 : 1;
    }

    if (typeof parsed.warnings === "number") warnings = parsed.warnings;
    else if (Array.isArray(parsed.warnings)) warnings = parsed.warnings.length;

    result.check.errorCount = errors;
    result.check.warningCount = warnings;
    result.check.ok = checkRes.ok && (parsed.ok !== false) && errors === 0;
  } else {
    result.check.errorCount = checkRes.ok ? 0 : 1;
    result.check.warningCount = 0;
    result.check.ok = checkRes.ok;
  }

  // Probe `npx hyperframes lint` gracefully
  const lintRes = safeRun(NPX_BIN, ["hyperframes", "lint"], rootDir, 60000);
  result.lint.executed = true;
  result.lint.exitCode = lintRes.code;
  result.lint.rawStdout = lintRes.stdout.slice(0, 6000);
  result.lint.rawStderr = lintRes.stderr.slice(0, 4000);
  const lintCombined = `${lintRes.stdout}\n${lintRes.stderr}`.toLowerCase();
  const unsupported =
    lintCombined.includes("unknown command") ||
    lintCombined.includes("unknown argument") ||
    lintCombined.includes("not a hyperframes command") ||
    lintCombined.includes("unrecognized command") ||
    (lintRes.code !== 0 && lintCombined.includes("usage: hyperframes"));

  if (unsupported) {
    result.lint.supported = false;
    result.lint.ok = true;
  } else {
    result.lint.supported = true;
    const lintJson = findJsonPayload(lintRes.stdout);
    if (lintJson && typeof lintJson.errors === "number") {
      result.lint.errorCount = lintJson.errors;
      result.lint.ok = lintRes.ok && lintJson.errors === 0;
    } else {
      result.lint.errorCount = lintRes.ok ? 0 : 1;
      result.lint.ok = lintRes.ok;
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// 2. Audio Cross-Check (word_timings.json + FFmpeg silencedetect/ffprobe/ebur128)
// ---------------------------------------------------------------------------
function loadAudioTimings(rootDir) {
  const candidates = [
    path.join(rootDir, "audio", "word_timings.json"),
    path.join(rootDir, "assets", "audio", "word_timings.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, "utf8"));
      const climax = raw.climax_word || raw.climax || {};
      return {
        found: true,
        path: p,
        raw,
        climax: {
          word: climax.word || "FREEZES.",
          start_s: Number(climax.start_s ?? climax.word_start_s ?? 29.6),
          end_s: Number(climax.end_s ?? climax.word_end_s ?? 30.0),
          silence_cut_s: Number(climax.silence_cut_s ?? 29.52),
          silence_start_s: Number(climax.silence_start_s ?? 30.0),
          silence_end_s: Number(climax.silence_end_s ?? 31.0),
          silence_duration_s: Number(
            climax.silence_duration_s ??
              (Number(climax.silence_end_s ?? 31.0) - Number(climax.silence_start_s ?? 30.0))
          ),
        },
      };
    }
  }
  return {
    found: false,
    path: candidates[0],
    raw: null,
    climax: {
      word: "FREEZES.",
      start_s: 29.6,
      end_s: 30.0,
      silence_cut_s: 29.52,
      silence_start_s: 30.0,
      silence_end_s: 31.0,
      silence_duration_s: 1.0,
    },
  };
}

function parseSilenceDetect(stderrText) {
  const intervals = [];
  let currentStart = null;
  for (const line of stderrText.split(/\r?\n/)) {
    const startM = line.match(/silence_start:\s*([0-9.+-]+)/);
    if (startM) {
      currentStart = Number(startM[1]);
      continue;
    }
    const endM = line.match(/silence_end:\s*([0-9.+-]+)\s*\|\s*silence_duration:\s*([0-9.+-]+)/);
    if (endM) {
      const end = Number(endM[1]);
      const dur = Number(endM[2]);
      intervals.push({
        start_s: round3(currentStart !== null ? currentStart : end - dur),
        end_s: round3(end),
        duration_s: round3(dur),
      });
      currentStart = null;
    }
  }
  if (currentStart !== null) {
    intervals.push({ start_s: round3(currentStart), end_s: null, duration_s: null, trailing: true });
  }
  return intervals;
}

function verifyAudioMaster(rootDir, timingsInfo) {
  const audioPath = path.join(rootDir, "audio", "master_audio.mp3");
  const report = {
    wordTimingsFound: timingsInfo.found,
    wordTimingsPath: path.relative(rootDir, timingsInfo.path),
    audioFound: fs.existsSync(audioPath),
    audioPath: path.relative(rootDir, audioPath),
    climaxExpected: timingsInfo.climax,
    ffprobe: null,
    loudness: null,
    silencesAtMinus45dB: [],
    silencesAtMinus60dB: [],
    climaxSilenceMatch: null,
    ok: false,
    issues: [],
  };

  if (!timingsInfo.found) {
    report.issues.push("Missing audio/word_timings.json");
  }
  if (!report.audioFound) {
    report.issues.push("Missing audio/master_audio.mp3");
    return report;
  }

  // ffprobe
  const probeRes = safeRun(FFPROBE_BIN, [
    "-v", "error",
    "-show_format",
    "-show_streams",
    "-of", "json",
    audioPath,
  ]);
  if (probeRes.ok) {
    const pj = findJsonPayload(probeRes.stdout);
    const stream = (pj?.streams || [])[0] || {};
    const fmt = pj?.format || {};
    const duration = Number(fmt.duration || stream.duration || 0);
    const sampleRate = Number(stream.sample_rate || 0);
    report.ffprobe = {
      duration_s: round3(duration),
      sample_rate: sampleRate,
      channels: Number(stream.channels || 0),
      bit_rate: Number(fmt.bit_rate || stream.bit_rate || 0),
      codec: stream.codec_name || null,
      size_bytes: Number(fmt.size || 0),
    };
    if (Math.abs(duration - 60.0) > 0.25) {
      report.issues.push(`master_audio.mp3 duration ${round3(duration)}s deviates from 60.00s by >0.25s`);
    }
    if (sampleRate && sampleRate !== 48000) {
      report.issues.push(`master_audio.mp3 sample_rate is ${sampleRate}Hz (expected 48000Hz)`);
    }
  } else {
    report.issues.push(`ffprobe failed: ${probeRes.stderr.slice(0, 200)}`);
  }

  // silencedetect at -45dB (Vox Style Bible threshold) and -60dB (true digital silence check)
  const sd45 = safeRun(FFMPEG_BIN, [
    "-hide_banner", "-nostats", "-i", audioPath,
    "-af", "silencedetect=noise=-45dB:d=0.35",
    "-f", "null", "-",
  ]);
  report.silencesAtMinus45dB = parseSilenceDetect(sd45.stderr);

  const sd60 = safeRun(FFMPEG_BIN, [
    "-hide_banner", "-nostats", "-i", audioPath,
    "-af", "silencedetect=noise=-60dB:d=0.45",
    "-f", "null", "-",
  ]);
  report.silencesAtMinus60dB = parseSilenceDetect(sd60.stderr);

  // ebur128 integrated loudness & true peak
  const lufsRes = safeRun(FFMPEG_BIN, [
    "-hide_banner", "-i", audioPath,
    "-af", "ebur128=peak=true",
    "-f", "null", "-",
  ]);
  const iMatch = lufsRes.stderr.match(/Integrated loudness:[\s\S]*?I:\s*([0-9.+-]+)\s*LUFS/);
  const lraMatch = lufsRes.stderr.match(/Loudness range:[\s\S]*?LRA:\s*([0-9.+-]+)\s*LU/);
  const tpMatch = lufsRes.stderr.match(/True peak:[\s\S]*?Peak:\s*([0-9.+-]+)\s*dBFS/);
  report.loudness = {
    integrated_lufs: iMatch ? Number(iMatch[1]) : null,
    lra_lu: lraMatch ? Number(lraMatch[1]) : null,
    true_peak_dbtp: tpMatch ? Number(tpMatch[1]) : null,
  };

  // Match climax silence window against detected silences
  const expStart = timingsInfo.climax.silence_start_s;
  const expEnd = timingsInfo.climax.silence_end_s;
  const findOverlap = (list) =>
    list.find((iv) => {
      const s = iv.start_s;
      const e = iv.end_s ?? 60.0;
      const overlap = Math.min(e, expEnd) - Math.max(s, expStart);
      return overlap >= 0.45;
    }) || null;

  const match60 = findOverlap(report.silencesAtMinus60dB);
  const match45 = findOverlap(report.silencesAtMinus45dB);
  const best = match60 || match45;

  if (best) {
    report.climaxSilenceMatch = {
      matched: true,
      threshold_db: match60 ? -60 : -45,
      detected: best,
      start_drift_ms: Math.round((best.start_s - expStart) * 1000),
      end_drift_ms: best.end_s !== null ? Math.round((best.end_s - expEnd) * 1000) : null,
    };
  } else {
    report.climaxSilenceMatch = {
      matched: false,
      threshold_db: null,
      detected: null,
    };
    report.issues.push(
      `No dead silence detected in master_audio.mp3 overlapping climax window [${expStart}s, ${expEnd}s]`
    );
  }

  report.ok = report.issues.length === 0;
  return report;
}

// ---------------------------------------------------------------------------
// 3. Local Ephemeral Static HTTP Server (with Range Support)
// ---------------------------------------------------------------------------
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
};

function startStaticServer(rootDir) {
  const missingRequests = [];
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === "/") relPath = "/index.html";
    // Prevent directory traversal
    const fullPath = path.resolve(rootDir, "." + relPath);
    if (!fullPath.startsWith(rootDir)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      if (relPath !== "/favicon.ico") {
        missingRequests.push({ method: req.method, path: relPath, status: 404 });
      }
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end(`Not Found: ${relPath}`);
      return;
    }

    const stat = fs.statSync(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const range = req.headers.range;

    if (range) {
      const m = range.match(/bytes=(\d*)-(\d*)/);
      if (m) {
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(parseInt(m[2], 10), stat.size - 1) : stat.size - 1;
        if (start > end || start >= stat.size) {
          res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
          res.end();
          return;
        }
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": contentType,
          "Cache-Control": "no-store",
        });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        fs.createReadStream(fullPath, { start, end }).pipe(res);
        return;
      }
    }

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stat.size,
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-store",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(fullPath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({
        server,
        port: addr.port,
        baseUrl: `http://127.0.0.1:${addr.port}`,
        missingRequests,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

// ---------------------------------------------------------------------------
// 4. Unified Browser Driver (Playwright preferred, Native CDP fallback)
// ---------------------------------------------------------------------------
async function createBrowserDriver(chromePath) {
  // Attempt Playwright / playwright-core first (local node_modules)
  for (const pkg of ["playwright", "playwright-core"]) {
    try {
      const mod = await import(pkg);
      const chromium = mod.chromium || mod.default?.chromium;
      if (chromium) {
        return createPlaywrightDriver(chromium, chromePath, pkg);
      }
    } catch {
      // Fall through to native CDP
    }
  }
  return createNativeCdpDriver(chromePath);
}

async function createPlaywrightDriver(chromium, chromePath, pkgName) {
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-crash-reporter",
      "--mute-audio",
      "--autoplay-policy=no-user-gesture-required",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
    ],
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    const type = msg.type();
    if (type === "error") consoleErrors.push({ text: msg.text(), location: msg.location() });
    else if (type === "warning") consoleWarnings.push({ text: msg.text() });
  });
  page.on("pageerror", (err) => {
    pageErrors.push({ message: String(err.message || err), stack: String(err.stack || "").slice(0, 600) });
  });
  page.on("requestfailed", (req) => {
    if (req.url().endsWith("/favicon.ico")) return;
    failedRequests.push({
      url: req.url(),
      method: req.method(),
      reason: req.failure()?.errorText || "requestfailed",
    });
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().endsWith("/favicon.ico")) {
      failedRequests.push({
        url: res.url(),
        status: res.status(),
        reason: `HTTP ${res.status()}`,
      });
    }
  });

  return {
    engine: `playwright (${pkgName})`,
    consoleErrors,
    consoleWarnings,
    pageErrors,
    failedRequests,
    async goto(url) {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    },
    async evaluate(fn, arg) {
      return page.evaluate(fn, arg);
    },
    async screenshotPng(outPath) {
      const buf = await page.screenshot({ path: outPath, type: "png", fullPage: false });
      return buf;
    },
    async close() {
      await browser.close();
    },
  };
}

async function createNativeCdpDriver(chromePath) {
  const userDataDir = fs.mkdtempSync("/tmp/qa-vox-chrome-");
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      "--no-first-run",
      "--no-default-browser-check",
      "--no-sandbox",
      "--disable-crash-reporter",
      "--disable-background-networking",
      "--disable-sync",
      "--disable-extensions",
      "--mute-audio",
      "--autoplay-policy=no-user-gesture-required",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1920,1080",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"], env: EXEC_ENV }
  );

  const browserWsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = "";
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chrome DevTools WS. stderr: ${stderrBuf.slice(0, 800)}`));
    }, 15000);
    chrome.stderr.on("data", (chunk) => {
      stderrBuf += chunk.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    chrome.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}). stderr: ${stderrBuf.slice(0, 800)}`));
    });
  });

  // Connect to page target via HTTP /json/list
  const parsedWs = new URL(browserWsUrl);
  const targetsRes = await fetch(`http://127.0.0.1:${parsedWs.port}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === "page") || targets[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error("Could not locate Chrome page target WebSocket URL");
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", () => resolve(), { once: true });
    ws.addEventListener("error", (e) => reject(e), { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();

  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const failedRequests = [];
  const reqUrlById = new Map();

  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(`CDP error ${msg.error.code}: ${msg.error.message}`));
      else resolve(msg.result);
      return;
    }
    if (msg.method) {
      const p = msg.params || {};
      if (msg.method === "Runtime.consoleAPICalled") {
        const text = (p.args || [])
          .map((a) => a.value ?? a.description ?? a.type)
          .join(" ");
        if (p.type === "error") consoleErrors.push({ text });
        else if (p.type === "warning") consoleWarnings.push({ text });
      } else if (msg.method === "Log.entryAdded") {
        if (p.entry?.level === "error") {
          const url = p.entry.url || "";
          if (!url.endsWith("/favicon.ico")) {
            consoleErrors.push({ text: p.entry.text, url, source: p.entry.source });
          }
        }
      } else if (msg.method === "Runtime.exceptionThrown") {
        const d = p.exceptionDetails || {};
        pageErrors.push({
          message: d.exception?.description || d.text || "Uncaught exception",
          line: d.lineNumber,
          column: d.columnNumber,
          url: d.url,
        });
      } else if (msg.method === "Network.requestWillBeSent") {
        if (p.requestId && p.request?.url) reqUrlById.set(p.requestId, p.request.url);
      } else if (msg.method === "Network.responseReceived") {
        const url = p.response?.url || reqUrlById.get(p.requestId) || "";
        const status = p.response?.status || 0;
        if (status >= 400 && !url.endsWith("/favicon.ico")) {
          failedRequests.push({ url, status, reason: `HTTP ${status}` });
        }
      } else if (msg.method === "Network.loadingFailed") {
        const url = reqUrlById.get(p.requestId) || "";
        if (!url.endsWith("/favicon.ico") && !p.canceled) {
          failedRequests.push({ url, reason: p.errorText || "loadingFailed" });
        }
      }

      const cbs = listeners.get(msg.method);
      if (cbs) {
        for (const cb of cbs) cb(p);
      }
    }
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  function onceEvent(method, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        off();
        reject(new Error(`Timed out waiting for CDP event ${method}`));
      }, timeoutMs);
      const cb = (params) => {
        clearTimeout(timer);
        off();
        resolve(params);
      };
      const off = () => {
        const arr = listeners.get(method);
        if (arr) {
          const idx = arr.indexOf(cb);
          if (idx >= 0) arr.splice(idx, 1);
        }
      };
      if (!listeners.has(method)) listeners.set(method, []);
      listeners.get(method).push(cb);
    });
  }

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    mobile: false,
  });

  return {
    engine: "native-cdp (Google Chrome)",
    consoleErrors,
    consoleWarnings,
    pageErrors,
    failedRequests,
    async goto(url) {
      const loaded = onceEvent("Page.loadEventFired", 30000);
      await send("Page.navigate", { url });
      await loaded;
      // Brief settle for async image decoding & fonts
      await new Promise((r) => setTimeout(r, 400));
    },
    async evaluate(fn, arg) {
      const expr = `(${fn.toString()})(${JSON.stringify(arg)})`;
      const res = await send("Runtime.evaluate", {
        expression: expr,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(
          res.exceptionDetails.exception?.description ||
            res.exceptionDetails.text ||
            "Runtime.evaluate failed"
        );
      }
      return res.result?.value;
    },
    async screenshotPng(outPath) {
      const res = await send("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
      });
      const buf = Buffer.from(res.data, "base64");
      fs.writeFileSync(outPath, buf);
      return buf;
    },
    async close() {
      try {
        ws.close();
      } catch {
        // ignore
      }
      try {
        chrome.kill("SIGTERM");
      } catch {
        // ignore
      }
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
      } catch {
        // ignore
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 5. In-Page Inspection Functions (Serialized into Chrome)
// ---------------------------------------------------------------------------
async function waitForAssetsAndInspectRuntime() {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Wait for all HTML <img> elements to finish loading
  const imgs = Array.from(document.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
        setTimeout(done, 5000);
      });
    })
  );

  // Check broken HTML <img> tags
  const brokenImages = imgs
    .filter((img) => !img.complete || img.naturalWidth === 0)
    .map((img) => ({
      tag: "img",
      id: img.id || null,
      src: img.getAttribute("src"),
      currentSrc: img.currentSrc || null,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));

  // Check SVG <image> hrefs
  const svgImages = Array.from(document.querySelectorAll("svg image")).map((el) => ({
    id: el.id || null,
    href: el.getAttribute("href") || el.getAttributeNS("http://www.w3.org/1999/xlink", "href"),
  }));

  // Inspect #root
  const root = document.getElementById("root");
  let rootInfo = { found: false };
  if (root) {
    const cs = getComputedStyle(root);
    const rect = root.getBoundingClientRect();
    rootInfo = {
      found: true,
      compositionId: root.getAttribute("data-composition-id"),
      dataStart: root.getAttribute("data-start"),
      dataDuration: root.getAttribute("data-duration"),
      dataWidth: root.getAttribute("data-width"),
      dataHeight: root.getAttribute("data-height"),
      dataFps: root.getAttribute("data-fps"),
      backgroundColor: cs.backgroundColor,
      opacity: cs.opacity,
      overflow: cs.overflow,
      rect: {
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      },
    };
  }

  // Inspect window.__timelines["hormuz-explainer"] and window.__setTime
  const timelinesObj = window.__timelines || null;
  const tl = timelinesObj ? timelinesObj["hormuz-explainer"] : null;
  const timelineInfo = {
    hasTimelinesObj: Boolean(timelinesObj),
    timelineKeys: timelinesObj ? Object.keys(timelinesObj) : [],
    hasHormuzTimeline: Boolean(tl),
    duration: tl && typeof tl.duration === "function" ? Number(tl.duration()) : null,
    totalDuration: tl && typeof tl.totalDuration === "function" ? Number(tl.totalDuration()) : null,
    paused: tl && typeof tl.paused === "function" ? Boolean(tl.paused()) : null,
    hasSetTime: typeof window.__setTime === "function",
  };

  // Scan stylesheets for disallowed CSS @keyframes or CSS transitions
  const cssDeterminismViolations = [];
  for (const sheet of Array.from(document.styleSheets || [])) {
    try {
      for (const rule of Array.from(sheet.cssRules || [])) {
        if (rule.type === CSSRule.KEYFRAMES_RULE) {
          cssDeterminismViolations.push({ type: "@keyframes", name: rule.name });
        } else if (rule.style) {
          const tr = rule.style.transition || rule.style.transitionProperty;
          const anim = rule.style.animation || rule.style.animationName;
          if (tr && tr !== "none" && tr !== "all 0s ease 0s") {
            cssDeterminismViolations.push({ type: "transition", selector: rule.selectorText, value: tr });
          }
          if (anim && anim !== "none") {
            cssDeterminismViolations.push({ type: "animation", selector: rule.selectorText, value: anim });
          }
        }
      }
    } catch {
      // Cross-origin stylesheet (shouldn't exist)
    }
  }

  // Check <audio> tags
  const audios = Array.from(document.querySelectorAll("audio")).map((a) => ({
    id: a.id || null,
    src: a.getAttribute("src"),
    dataStart: a.getAttribute("data-start"),
    dataDuration: a.getAttribute("data-duration"),
  }));

  return {
    rootInfo,
    timelineInfo,
    imgCount: imgs.length,
    svgImageCount: svgImages.length,
    svgImages,
    brokenImages,
    cssDeterminismViolations,
    audios,
  };
}

/**
 * Seek window.__setTime(t), flush layout/paint, and audit ALL visible SVG <text>
 * AND visible HTML leaf text elements inside the 1920x1080 viewport for:
 *  - Viewport clipping
 *  - Pairwise bounding-box collisions
 */
async function seekAndAuditFrame(params) {
  const { t, isJoinMidpoint } = params;
  window.__setTime(t);

  // Force synchronous style/layout flush + two rAF ticks so paint is fully settled
  void document.body.offsetHeight;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const VW = 1920;
  const VH = 1080;

  function getEffectiveVisibility(el) {
    let cur = el;
    let effOpacity = 1;
    let blurred = false;
    let clipRect = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };

    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") {
        return { visible: false, opacity: 0, blurred: false, clipRect };
      }
      const op = parseFloat(cs.opacity);
      if (!Number.isNaN(op)) effOpacity *= op;
      if (effOpacity <= 0.08) {
        return { visible: false, opacity: effOpacity, blurred, clipRect };
      }
      if (cs.filter && cs.filter.includes("blur")) {
        blurred = true;
      }
      // Check SVG fill/stroke opacity on <text> elements
      if (cur === el && cur.tagName.toLowerCase() === "text") {
        const fillOp = parseFloat(cs.fillOpacity);
        const strokeOp = parseFloat(cs.strokeOpacity);
        const noFill = cs.fill === "none" || (!Number.isNaN(fillOp) && fillOp <= 0.08);
        const noStroke = cs.stroke === "none" || (!Number.isNaN(strokeOp) && strokeOp <= 0.08);
        if (noFill && noStroke) {
          return { visible: false, opacity: 0, blurred, clipRect };
        }
      }
      // Track CSS clip-path: inset(T R B L) if fully clipped
      if (cs.clipPath && cs.clipPath.startsWith("inset(")) {
        const inner = cs.clipPath.slice(6, -1).trim();
        const parts = inner.split(/\s+/);
        // Quick check for 100% clip-out (e.g. inset(0 100% 0 0) or inset(100% 0 0 0))
        const pcts = parts.map((p) => (p.endsWith("%") ? parseFloat(p) : null));
        if (pcts.some((v) => v !== null && v >= 99.5)) {
          return { visible: false, opacity: effOpacity, blurred, clipRect };
        }
      }
      // Track ancestor overflow:hidden bounding box clipping
      if (
        cur !== el &&
        (cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.overflowY === "hidden" || cs.overflow === "clip")
      ) {
        const r = cur.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) {
          return { visible: false, opacity: effOpacity, blurred, clipRect };
        }
        clipRect = {
          left: Math.max(clipRect.left, r.left),
          top: Math.max(clipRect.top, r.top),
          right: Math.min(clipRect.right, r.right),
          bottom: Math.min(clipRect.bottom, r.bottom),
        };
      }
      if (cur.id === "root") break;
      cur = cur.parentElement;
    }
    return { visible: effOpacity > 0.08, opacity: effOpacity, blurred, clipRect };
  }

  function describeEl(el) {
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : "";
    const cls =
      typeof el.className === "string"
        ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((c) => `.${c}`).join("")
        : el.className?.baseVal
        ? el.className.baseVal.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((c) => `.${c}`).join("")
        : "";
    return `${tag}${id}${cls}`;
  }

  function isOccludedByOpaqueOverlay(el, rect) {
    const cx = Math.max(1, Math.min(VW - 2, (rect.left + rect.right) / 2));
    const cy = Math.max(1, Math.min(VH - 2, (rect.top + rect.bottom) / 2));
    const stack = document.elementsFromPoint(cx, cy);
    for (const topEl of stack) {
      if (topEl === el || topEl.contains(el) || el.contains(topEl)) return false;
      const cs = getComputedStyle(topEl);
      if (cs.mixBlendMode && cs.mixBlendMode !== "normal") continue;
      if (parseFloat(cs.opacity) < 0.95) continue;
      const bg = cs.backgroundColor || "";
      const rgba = bg.match(/rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
      if (rgba) {
        const alpha = rgba[4] !== undefined ? parseFloat(rgba[4]) : 1;
        if (alpha >= 0.95) {
          // Opaque solid layer sitting visually in front of `el`
          return true;
        }
      }
    }
    return false;
  }

  function hasUnrotatedLayoutOverlap(elA, elB) {
    // If both HTML elements share the same transformed container (offsetParent),
    // verify whether their local unrotated layout boxes actually intersect.
    // Prevents false-positive AABB overlap on mildly rotated editorial cards (e.g. rotate(-1.5deg)).
    if (
      elA.offsetParent &&
      elA.offsetParent === elB.offsetParent &&
      typeof elA.offsetTop === "number" &&
      typeof elB.offsetTop === "number"
    ) {
      const aL = elA.offsetLeft;
      const aT = elA.offsetTop;
      const aR = aL + elA.offsetWidth;
      const aB = aT + elA.offsetHeight;
      const bL = elB.offsetLeft;
      const bT = elB.offsetTop;
      const bR = bL + elB.offsetWidth;
      const bB = bT + elB.offsetHeight;
      const ox = Math.min(aR, bR) - Math.max(aL, bL);
      const oy = Math.min(aB, bB) - Math.max(aT, bT);
      if (ox <= 2 || oy <= 2) return false;
    }
    return true;
  }

  function collectVisibleTextItems() {
    const root = document.getElementById("root") || document.body;
    const items = [];
    let occludedUnderOverlayCount = 0;

    // 1. All SVG <text> elements
    for (const el of Array.from(root.querySelectorAll("svg text"))) {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) continue;
      const vis = getEffectiveVisibility(el);
      if (!vis.visible) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      // Check if completely clipped by an ancestor overflow:hidden box
      const clippedOut =
        r.right <= vis.clipRect.left + 1 ||
        r.left >= vis.clipRect.right - 1 ||
        r.bottom <= vis.clipRect.top + 1 ||
        r.top >= vis.clipRect.bottom - 1;
      if (clippedOut) continue;

      const inViewport = r.right > 1 && r.left < VW - 1 && r.bottom > 1 && r.top < VH - 1;
      if (!inViewport) continue;
      if (isOccludedByOpaqueOverlay(el, r)) {
        occludedUnderOverlayCount++;
        continue;
      }

      items.push({
        kind: "svg-text",
        el,
        selector: describeEl(el),
        text: text.slice(0, 80),
        opacity: Math.round(vis.opacity * 100) / 100,
        blurred: vis.blurred,
        fontSize: parseFloat(getComputedStyle(el).fontSize) || 0,
        rect: {
          left: Math.round(r.left * 10) / 10,
          top: Math.round(r.top * 10) / 10,
          right: Math.round(r.right * 10) / 10,
          bottom: Math.round(r.bottom * 10) / 10,
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        },
      });
    }

    // 2. All HTML leaf text elements (via TreeWalker on TEXT_NODE)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest("svg, script, style, noscript")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const seenHtmlEls = new Set();
    let tNode;
    while ((tNode = walker.nextNode())) {
      const el = tNode.parentElement;
      if (!el || seenHtmlEls.has(el)) continue;
      seenHtmlEls.add(el);

      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) continue;
      const vis = getEffectiveVisibility(el);
      if (!vis.visible) continue;

      // Use Range over actual text content for tight text bounds (not padded full-width div box)
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;

      const clippedOut =
        r.right <= vis.clipRect.left + 1 ||
        r.left >= vis.clipRect.right - 1 ||
        r.bottom <= vis.clipRect.top + 1 ||
        r.top >= vis.clipRect.bottom - 1;
      if (clippedOut) continue;

      const inViewport = r.right > 1 && r.left < VW - 1 && r.bottom > 1 && r.top < VH - 1;
      if (!inViewport) continue;
      if (isOccludedByOpaqueOverlay(el, r)) {
        occludedUnderOverlayCount++;
        continue;
      }

      items.push({
        kind: "html-text",
        el,
        selector: describeEl(el),
        text: text.slice(0, 80),
        opacity: Math.round(vis.opacity * 100) / 100,
        blurred: vis.blurred,
        fontSize: parseFloat(getComputedStyle(el).fontSize) || 0,
        rect: {
          left: Math.round(r.left * 10) / 10,
          top: Math.round(r.top * 10) / 10,
          right: Math.round(r.right * 10) / 10,
          bottom: Math.round(r.bottom * 10) / 10,
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        },
      });
    }

    return { items, occludedUnderOverlayCount };
  }

  const { items, occludedUnderOverlayCount } = collectVisibleTextItems();
  const clipping = [];
  const joinTransitEdge = [];
  const collisions = [];

  // Check viewport clipping
  for (const it of items) {
    // Ignore intentionally blurred/ghost background copy (e.g. Beat 01-03 newspaper filler)
    if (it.blurred || it.opacity < 0.25) continue;
    const r = it.rect;
    const clippedEdges = [];
    if (r.left < -3) clippedEdges.push(`left:${r.left}`);
    if (r.top < -3) clippedEdges.push(`top:${r.top}`);
    if (r.right > VW + 3) clippedEdges.push(`right:${r.right}`);
    if (r.bottom > VH + 3) clippedEdges.push(`bottom:${r.bottom}`);

    if (clippedEdges.length > 0) {
      const entry = {
        kind: it.kind,
        selector: it.selector,
        text: it.text,
        opacity: it.opacity,
        edges: clippedEdges,
        rect: it.rect,
      };
      if (isJoinMidpoint) joinTransitEdge.push(entry);
      else clipping.push(entry);
    }
  }

  // Check pairwise collisions among non-blurred, opaque-enough visible text elements
  const activeItems = items.filter((it) => !it.blurred && it.opacity >= 0.25);
  for (let i = 0; i < activeItems.length; i++) {
    for (let j = i + 1; j < activeItems.length; j++) {
      const a = activeItems[i];
      const b = activeItems[j];
      // Skip ancestor/descendant DOM relationships (e.g. span inside h1)
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      // Avoid rotation-induced AABB inflation false positives when local layout boxes do not touch
      if (a.kind === "html-text" && b.kind === "html-text" && !hasUnrotatedLayoutOverlap(a.el, b.el)) {
        continue;
      }

      const ox = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
      const oy = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
      if (ox <= 4 || oy <= 4) continue;

      const interArea = ox * oy;
      const areaA = a.rect.width * a.rect.height;
      const areaB = b.rect.width * b.rect.height;
      const minArea = Math.min(areaA, areaB);
      const ratio = minArea > 0 ? interArea / minArea : 0;

      // Genuine collision threshold: >4px on both axes AND >15% of smaller box area
      if (ratio > 0.15) {
        collisions.push({
          a: { kind: a.kind, selector: a.selector, text: a.text, rect: a.rect },
          b: { kind: b.kind, selector: b.selector, text: b.text, rect: b.rect },
          overlapPx: { x: Math.round(ox), y: Math.round(oy) },
          overlapRatio: Math.round(ratio * 1000) / 1000,
        });
      }
    }
  }

  const worldEl = document.getElementById("world-sheet");
  const worldTransform = worldEl ? getComputedStyle(worldEl).transform : null;

  return {
    t,
    visibleTextCount: items.length,
    occludedUnderOverlayCount,
    svgTextCount: items.filter((i) => i.kind === "svg-text").length,
    htmlTextCount: items.filter((i) => i.kind === "html-text").length,
    visibleTextsSample: activeItems.slice(0, 25).map((i) => i.text),
    worldTransform,
    clipping,
    joinTransitEdge,
    collisions,
  };
}

// ---------------------------------------------------------------------------
// 6. 20-Beat Verification Frame Schedule (1:1 with ./qa/storyboard_preview.jpg)
// ---------------------------------------------------------------------------
function buildVerificationFrames(climax) {
  const sStart = climax.silence_start_s;
  const sEnd = climax.silence_end_s;
  const freezeMid = round3((sStart + sEnd) / 2);
  // Join #4A runs immediately out of climax silence_end_s (~31.00 -> 32.40s)
  const join4aMid = round3(Math.max(31.7, sEnd + 0.7));

  return [
    { beat: 1,  t: 1.60,      badge: "B01",        tag: null,          label: "Archival Broadsheet Hook",        isJoinMidpoint: false },
    { beat: 2,  t: 4.80,      badge: "B02",        tag: null,          label: "Multiply #E5DA00 Sweep",          isJoinMidpoint: false },
    { beat: 3,  t: 6.80,      badge: "B03",        tag: "JOIN #1 ->",  label: "Column Rules Isolate",            isJoinMidpoint: false },
    { beat: 4,  t: 8.60,      badge: "B04",        tag: "JOIN #1 MID", label: "JOIN #1: Rules -> Graticules",    isJoinMidpoint: true  },
    { beat: 5,  t: 13.40,     badge: "B05",        tag: null,          label: "Six Gulf Producers + Arcs",       isJoinMidpoint: false },
    { beat: 6,  t: 16.20,     badge: "B06",        tag: "JOIN #2 ->",  label: "Iran vs Musandam Pinch",          isJoinMidpoint: false },
    { beat: 7,  t: 19.20,     badge: "B07",        tag: "21 MI LOCK",  label: "JOIN #2: 21-Mile Caliper Lock",   isJoinMidpoint: false },
    { beat: 8,  t: 23.20,     badge: "B08",        tag: "JOIN #3 ->",  label: "Twin 2-Mile IMO Lanes",           isJoinMidpoint: false },
    { beat: 9,  t: 25.80,     badge: "B09",        tag: "JOIN #3 MID", label: "JOIN #3: Lane -> 1988 Dossier",   isJoinMidpoint: true  },
    { beat: 10, t: 28.20,     badge: "B10",        tag: "STROBE 5f",   label: "5-Frame Archival Strobe (4/5)",   isJoinMidpoint: false },
    { beat: 11, t: freezeMid, badge: "B11",        tag: "DEAD SILENCE",label: "CLIMAX FREEZE (0px Motion)",      isJoinMidpoint: false },
    { beat: 12, t: join4aMid, badge: "B12",        tag: "JOIN #4A MID",label: "JOIN #4A: Rule -> 10x10 Grid",    isJoinMidpoint: true  },
    { beat: 13, t: 36.40,     badge: "B13",        tag: null,          label: "20/100 Dots + Vox Yellow Frame",  isJoinMidpoint: false },
    { beat: 14, t: 39.60,     badge: "B14",        tag: null,          label: "20% Global LNG Trade (Qatar)",    isJoinMidpoint: false },
    { beat: 15, t: 43.00,     badge: "B15",        tag: "JOIN #4B ->", label: "84% Eastward to Asia Arc",        isJoinMidpoint: false },
    { beat: 16, t: 45.10,     badge: "B16",        tag: "JOIN #4B MID",label: "JOIN #4B: Arabian Bypass Pull",   isJoinMidpoint: true  },
    { beat: 17, t: 50.20,     badge: "B17",        tag: null,          label: "Dashed-Leader Bypass Table",      isJoinMidpoint: false },
    { beat: 18, t: 53.60,     badge: "B18",        tag: null,          label: "~16M+ Stranded Gap + 0 LNG",      isJoinMidpoint: false },
    { beat: 19, t: 56.60,     badge: "B19",        tag: "PULL-BACK",   label: "One Sheet of Paper Pull-Back",    isJoinMidpoint: false },
    { beat: 20, t: 59.96,     badge: "B20",        tag: "FINAL f1499", label: "Final Frame: Thesis & Ledger",    isJoinMidpoint: false },
  ];
}

// ---------------------------------------------------------------------------
// 7. ImageMagick 4x5 Timestamped Contact Sheet Assembly
// ---------------------------------------------------------------------------
function buildContactSheet({ frames, outSheet, tmpDir, summaryBanner, brainCopy }) {
  fs.mkdirSync(path.dirname(outSheet), { recursive: true });
  const tileDir = path.join(tmpDir, "tiles");
  fs.mkdirSync(tileDir, { recursive: true });

  const TILE_W = 640;
  const TILE_H = 360;
  const CARD_PAD = 10;
  const CAPTION_H = 44;
  const CARD_W = TILE_W + CARD_PAD * 2; // 660
  const CARD_H = TILE_H + CARD_PAD * 2 + CAPTION_H; // 424

  const tilePaths = [];

  for (const f of frames) {
    const frameNum = Math.round(f.t * 25);
    const tileOut = path.join(tileDir, `tile_${String(f.beat).padStart(2, "0")}.png`);
    const tsLabel = `t=${f.t.toFixed(2)}s  |  f${String(frameNum).padStart(4, "0")}`;
    const statusOk = f.audit.clipping.length === 0 && f.audit.collisions.length === 0;
    const statusColor = statusOk ? "#6BD968" : "#FF5A4E";
    const statusText = statusOk
      ? "OK"
      : `CLIP:${f.audit.clipping.length} COL:${f.audit.collisions.length}`;

    let tagBg = "#35322C";
    let tagFg = "#EFECE4";
    if (f.tag && f.tag.includes("JOIN")) {
      tagBg = "#E99E22";
      tagFg = "#1A1917";
    } else if (f.tag && (f.tag.includes("SILENCE") || f.tag.includes("STROBE"))) {
      tagBg = "#CC1A08";
      tagFg = "#FFFFFF";
    } else if (f.tag && f.tag.includes("FINAL")) {
      tagBg = "#FDF001";
      tagFg = "#1A1917";
    }

    const args = [
      "-size", `${CARD_W}x${CARD_H}`, "xc:#22201D",
      // Composite resized 16:9 render frame
      "(",
      f.pngPath,
      "-resize", `${TILE_W}x${TILE_H}!`,
      ")",
      "-geometry", `+${CARD_PAD}+${CARD_PAD}`,
      "-composite",
      // Subtle hairline border around render frame
      "-fill", "none",
      "-stroke", "#4A453E",
      "-strokewidth", "1",
      "-draw", `rectangle ${CARD_PAD - 1},${CARD_PAD - 1} ${CARD_PAD + TILE_W},${CARD_PAD + TILE_H}`,
      // Beat badge top-left over frame corner
      "-stroke", "none",
      "-fill", "#1A1917CC",
      "-draw", `rectangle ${CARD_PAD + 8},${CARD_PAD + 8} ${CARD_PAD + 56},${CARD_PAD + 32}`,
      "-font", "Arial-Bold",
      "-pointsize", "15",
      "-fill", "#FDF001",
      "-annotate", `+${CARD_PAD + 16}+${CARD_PAD + 25}`, f.badge,
    ];

    if (f.tag) {
      const tagW = Math.max(92, f.tag.length * 8 + 18);
      args.push(
        "-fill", tagBg,
        "-draw", `rectangle ${CARD_PAD + 62},${CARD_PAD + 8} ${CARD_PAD + 62 + tagW},${CARD_PAD + 32}`,
        "-font", "Arial-Bold",
        "-pointsize", "13",
        "-fill", tagFg,
        "-annotate", `+${CARD_PAD + 70}+${CARD_PAD + 24}`, f.tag
      );
    }

    // Bottom caption row: Left = check label, Right = exact timestamp + status dot
    const capTop = TILE_H + CARD_PAD + 4;
    args.push(
      "-font", "Arial-Bold",
      "-pointsize", "15",
      "-fill", "#EFECE4",
      "-annotate", `+${CARD_PAD + 4}+${capTop + 18}`, f.label,
      "-font", "Arial",
      "-pointsize", "13",
      "-fill", "#BDB5A6",
      "-annotate", `+${CARD_PAD + 4}+${capTop + 37}`, tsLabel,
      "-font", "Arial-Bold",
      "-pointsize", "13",
      "-fill", statusColor,
      "-gravity", "SouthEast",
      "-annotate", `+${CARD_PAD + 4}+10`, statusText,
      "-gravity", "NorthWest",
      tileOut
    );

    const res = safeRun(MAGICK_BIN, args);
    if (!res.ok) {
      throw new Error(`ImageMagick tile render failed for B${f.beat}: ${res.stderr}`);
    }
    tilePaths.push(tileOut);
  }

  // Build 5 rows of 4 tiles each
  const rowPaths = [];
  const GAP = 12;
  const ROW_W = CARD_W * 4 + GAP * 5;
  for (let r = 0; r < 5; r++) {
    const rowOut = path.join(tileDir, `row_${r}.png`);
    const args = ["-size", `${ROW_W}x${CARD_H}`, "xc:#141311"];
    for (let c = 0; c < 4; c++) {
      const idx = r * 4 + c;
      const x = GAP + c * (CARD_W + GAP);
      args.push(tilePaths[idx], "-geometry", `+${x}+0`, "-composite");
    }
    args.push(rowOut);
    const res = safeRun(MAGICK_BIN, args);
    if (!res.ok) throw new Error(`ImageMagick row ${r} assembly failed: ${res.stderr}`);
    rowPaths.push(rowOut);
  }

  // Build header banner
  const HEADER_H = 104;
  const headerOut = path.join(tileDir, "header.png");
  const headerArgs = [
    "-size", `${ROW_W}x${HEADER_H}`, "xc:#141311",
    "-fill", "#FDF001",
    "-draw", `rectangle 16,22 26,82`,
    "-font", "Arial-Bold",
    "-pointsize", "30",
    "-fill", "#EFECE4",
    "-annotate", "+44+54", summaryBanner.title,
    "-font", "Arial",
    "-pointsize", "17",
    "-fill", "#BDB5A6",
    "-annotate", "+44+82", summaryBanner.subtitle,
    // Right-side PASS/FAIL pill
    "-fill", summaryBanner.allPassed ? "#255B2A" : "#8B1D14",
    "-draw", `rectangle ${ROW_W - 260},26 ${ROW_W - 18},78`,
    "-font", "Arial-Bold",
    "-pointsize", "22",
    "-fill", "#FFFFFF",
    "-gravity", "NorthEast",
    "-annotate", "+48+41", summaryBanner.allPassed ? "QA GATE: PASS" : "QA GATE: ISSUES",
    "-gravity", "NorthWest",
    headerOut,
  ];
  const hRes = safeRun(MAGICK_BIN, headerArgs);
  if (!hRes.ok) throw new Error(`ImageMagick header failed: ${hRes.stderr}`);

  // Stack header + 5 rows with vertical spacing -> final JPEG
  const TOTAL_H = HEADER_H + CARD_H * 5 + GAP * 6;
  const sheetArgs = ["-size", `${ROW_W}x${TOTAL_H}`, "xc:#141311"];
  sheetArgs.push(headerOut, "-geometry", "+0+0", "-composite");
  for (let r = 0; r < 5; r++) {
    const y = HEADER_H + GAP + r * (CARD_H + GAP);
    sheetArgs.push(rowPaths[r], "-geometry", `+0+${y}`, "-composite");
  }
  sheetArgs.push("-quality", "90", outSheet);
  const sRes = safeRun(MAGICK_BIN, sheetArgs);
  if (!sRes.ok) throw new Error(`ImageMagick final contact sheet failed: ${sRes.stderr}`);

  if (brainCopy) {
    fs.mkdirSync(path.dirname(brainCopy), { recursive: true });
    fs.copyFileSync(outSheet, brainCopy);
  }
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
async function main() {
  const opts = parseArgs(process.argv);
  const startedAt = new Date().toISOString();
  fs.mkdirSync(opts.framesDir, { recursive: true });

  console.log(`[qa_vox] Starting Vox Documentary QA gate in ${opts.root}`);

  // 1. HyperFrames CLI checks
  let hyperframes = { skipped: true, check: { ok: true }, lint: { ok: true } };
  if (!opts.skipHyperframes) {
    console.log("[qa_vox] Running `npx hyperframes check --json` (and probing `lint`)...");
    hyperframes = runHyperframesChecks(opts.root);
    console.log(
      `[qa_vox] hyperframes check -> ok=${hyperframes.check.ok} errors=${hyperframes.check.errorCount} warnings=${hyperframes.check.warningCount}; lint supported=${hyperframes.lint.supported} ok=${hyperframes.lint.ok}`
    );
  }

  // 2. Audio timing + FFmpeg cross-check
  const timingsInfo = loadAudioTimings(opts.root);
  let audioReport = { skipped: true, ok: true };
  if (!opts.skipAudio) {
    console.log("[qa_vox] Verifying audio/word_timings.json & FFmpeg silencedetect on audio/master_audio.mp3...");
    audioReport = verifyAudioMaster(opts.root, timingsInfo);
    console.log(
      `[qa_vox] audio -> ok=${audioReport.ok}, dur=${audioReport.ffprobe?.duration_s}s, LUFS=${audioReport.loudness?.integrated_lufs}, climaxSilenceMatched=${audioReport.climaxSilenceMatch?.matched}`
    );
  }

  // 3. Start local static server & headless Chrome
  console.log("[qa_vox] Starting local static server & headless Chrome...");
  const server = await startStaticServer(opts.root);
  let browser;
  const runtimeChecks = {};
  const storyboardFrames = [];
  const settledPostJoinChecks = [];
  let climaxFreezeCheck = null;
  let strobeLivenessCheck = null;
  let backwardDeterminismCheck = null;

  try {
    browser = await createBrowserDriver(opts.chromePath);
    console.log(`[qa_vox] Browser engine: ${browser.engine} @ ${server.baseUrl}${opts.entry}`);
    await browser.goto(`${server.baseUrl}${opts.entry}`);

    const runtime = await browser.evaluate(waitForAssetsAndInspectRuntime);

    // Verify any SVG <image> hrefs exist on disk
    const missingSvgImageFiles = [];
    for (const img of runtime.svgImages || []) {
      if (!img.href || img.href.startsWith("data:")) continue;
      const cleanHref = img.href.replace(/^\.?\//, "");
      const abs = path.resolve(opts.root, cleanHref);
      if (!fs.existsSync(abs)) {
        missingSvgImageFiles.push({ ...img, expectedPath: abs });
      }
    }

    const rootOk =
      runtime.rootInfo.found &&
      runtime.rootInfo.compositionId === "hormuz-explainer" &&
      Number(runtime.rootInfo.dataDuration) === 60 &&
      Number(runtime.rootInfo.dataWidth) === 1920 &&
      Number(runtime.rootInfo.dataHeight) === 1080 &&
      Number(runtime.rootInfo.dataFps) === 25 &&
      runtime.rootInfo.backgroundColor === "rgb(239, 236, 228)" &&
      runtime.rootInfo.opacity === "1" &&
      runtime.rootInfo.rect.width === 1920 &&
      runtime.rootInfo.rect.height === 1080;

    const timelineOk =
      runtime.timelineInfo.hasHormuzTimeline &&
      runtime.timelineInfo.hasSetTime &&
      runtime.timelineInfo.duration !== null &&
      Math.abs(runtime.timelineInfo.duration - 60) < 0.05 &&
      runtime.timelineInfo.paused === true;

    Object.assign(runtimeChecks, {
      engine: browser.engine,
      rootOk,
      rootInfo: runtime.rootInfo,
      timelineOk,
      timelineInfo: runtime.timelineInfo,
      imgCount: runtime.imgCount,
      svgImageCount: runtime.svgImageCount,
      brokenImages: runtime.brokenImages,
      missingSvgImageFiles,
      cssDeterminismViolations: runtime.cssDeterminismViolations,
      audios: runtime.audios,
    });

    if (!runtime.timelineInfo.hasSetTime) {
      throw new Error("window.__setTime is missing — cannot seek frames!");
    }

    // 4. Seek & capture 20 exact storyboard verification frames
    const schedule = buildVerificationFrames(timingsInfo.climax);
    console.log(`[qa_vox] Capturing 20 storyboard verification frames...`);

    for (const spec of schedule) {
      const audit = await browser.evaluate(seekAndAuditFrame, {
        t: spec.t,
        isJoinMidpoint: spec.isJoinMidpoint,
      });
      const pngPath = path.join(
        opts.framesDir,
        `b${String(spec.beat).padStart(2, "0")}_t${spec.t.toFixed(2).replace(".", "_")}.png`
      );
      const buf = await browser.screenshotPng(pngPath);
      storyboardFrames.push({
        ...spec,
        frame: Math.round(spec.t * 25),
        pngPath,
        sha256: sha256(buf),
        audit,
      });
    }

    // 5. Extra settled post-join bounding-box checks (after each join finishes landing)
    const settledJoinTimes = [
      { name: "post-join-1-gulf", t: 10.2 },
      { name: "post-join-2-caliper", t: 20.2 },
      { name: "post-join-3-dossier", t: 27.0 },
      { name: "post-join-4a-dots", t: Math.max(33.6, timingsInfo.climax.silence_end_s + 2.6) },
      { name: "post-join-4b-arabia", t: 47.0 },
    ];
    for (const s of settledJoinTimes) {
      const audit = await browser.evaluate(seekAndAuditFrame, {
        t: round3(s.t),
        isJoinMidpoint: false,
      });
      const spng = path.join(opts.framesDir, `settled_${s.name}.png`);
      await browser.screenshotPng(spng);
      settledPostJoinChecks.push({ name: s.name, pngPath: path.relative(opts.root, spng), ...audit });
    }

    // 6. Climax Impact Word + Dead-Silence Freeze Check (0px delta check!)
    const c = timingsInfo.climax;
    const tImpactOnset = round3(c.start_s); // e.g. 29.545s (frame 739)
    const tImpact = round3(Math.max(c.start_s + 0.05, c.end_s - 0.08));
    const tFreezeA = round3(c.silence_start_s + 0.1);
    const tFreezeB = round3(c.silence_end_s - 0.1);

    const impactOnsetAudit = await browser.evaluate(seekAndAuditFrame, { t: tImpactOnset, isJoinMidpoint: false });
    const impactOnsetPng = path.join(opts.framesDir, "climax_impact_onset.png");
    const impactOnsetBuf = await browser.screenshotPng(impactOnsetPng);

    const impactAudit = await browser.evaluate(seekAndAuditFrame, { t: tImpact, isJoinMidpoint: false });
    const impactPng = path.join(opts.framesDir, "climax_impact.png");
    const impactBuf = await browser.screenshotPng(impactPng);

    const freezeAuditA = await browser.evaluate(seekAndAuditFrame, { t: tFreezeA, isJoinMidpoint: false });
    const freezePngA = path.join(opts.framesDir, "climax_freeze_start.png");
    const freezeBufA = await browser.screenshotPng(freezePngA);

    const freezeAuditB = await browser.evaluate(seekAndAuditFrame, { t: tFreezeB, isJoinMidpoint: false });
    const freezePngB = path.join(opts.framesDir, "climax_freeze_end.png");
    const freezeBufB = await browser.screenshotPng(freezePngB);

    const hashA = sha256(freezeBufA);
    const hashB = sha256(freezeBufB);
    const diffRes = comparePngPixels(freezePngA, freezePngB);
    const impactWordUpper = String(c.word || "FREEZES").replace(/[^A-Za-z]/g, "").toUpperCase();
    const hasImpactTextInFreeze = freezeAuditA.visibleTextsSample.some((txt) =>
      txt.toUpperCase().includes(impactWordUpper)
    );

    climaxFreezeCheck = {
      climaxWord: c.word,
      tImpactOnset,
      frameImpactOnset: Math.round(tImpactOnset * 25),
      tImpact,
      tFreezeStart: tFreezeA,
      tFreezeEnd: tFreezeB,
      impactOnsetSha256: sha256(impactOnsetBuf),
      impactOnsetTexts: impactOnsetAudit.visibleTextsSample,
      impactSha256: sha256(impactBuf),
      freezeStartSha256: hashA,
      freezeEndSha256: hashB,
      hashesIdentical: hashA === hashB,
      changedPixels: diffRes.changedPixels,
      hasImpactTextInFreeze,
      impactTexts: impactAudit.visibleTextsSample,
      freezeTexts: freezeAuditA.visibleTextsSample,
      ok: diffRes.changedPixels === 0 && hasImpactTextInFreeze,
    };
    console.log(
      `[qa_vox] Climax freeze (${tFreezeA}s vs ${tFreezeB}s): changedPixels=${diffRes.changedPixels}, hashesIdentical=${hashA === hashB}, impactWordVisible=${hasImpactTextInFreeze}`
    );

    // 7. Beat 10 5-Frame Archival Strobe Liveness Check (all 5 plates)
    const b10Meta = Array.isArray(timingsInfo.raw?.beats)
      ? timingsInfo.raw.beats.find((b) => Number(b.id) === 10)
      : null;
    const strobeStart = b10Meta ? Number(b10Meta.start_s ?? 27.6) : 27.6;
    const strobeEnd = b10Meta ? Number(b10Meta.end_s ?? 28.6) : 28.6;
    const strobeSlice = (strobeEnd - strobeStart) / 5;
    const strobeTimes = [0, 1, 2, 3, 4].map((i) => round3(strobeStart + (i + 0.4) * strobeSlice));
    const strobeHashes = [];
    for (let i = 0; i < strobeTimes.length; i++) {
      await browser.evaluate(seekAndAuditFrame, { t: strobeTimes[i], isJoinMidpoint: false });
      const sp = path.join(opts.framesDir, `strobe_${i}.png`);
      const sb = await browser.screenshotPng(sp);
      strobeHashes.push({ index: i, t: strobeTimes[i], sha256: sha256(sb) });
    }
    const distinctStrobePlates = new Set(strobeHashes.map((s) => s.sha256)).size;
    strobeLivenessCheck = {
      plates: strobeHashes,
      distinctCount: distinctStrobePlates,
      ok: distinctStrobePlates >= 4,
    };
    console.log(`[qa_vox] Beat 10 strobe liveness: ${distinctStrobePlates}/5 distinct frames`);

    // 8. Backward-Seek Bit-Determinism Check (seek back to B02 t=4.80s)
    const b02Ref = storyboardFrames.find((f) => f.beat === 2);
    await browser.evaluate(seekAndAuditFrame, { t: b02Ref.t, isJoinMidpoint: false });
    const reseekPath = path.join(opts.framesDir, "reseek_b02_check.png");
    const reseekBuf = await browser.screenshotPng(reseekPath);
    const reseekDiff = comparePngPixels(b02Ref.pngPath, reseekPath);
    backwardDeterminismCheck = {
      targetBeat: 2,
      t: b02Ref.t,
      originalSha256: b02Ref.sha256,
      reseekSha256: sha256(reseekBuf),
      changedPixels: reseekDiff.changedPixels,
      ok: reseekDiff.changedPixels === 0,
    };
    console.log(`[qa_vox] Backward-seek determinism (t=${b02Ref.t}s): changedPixels=${reseekDiff.changedPixels}`);

    // Collect network & console errors
    runtimeChecks.consoleErrors = browser.consoleErrors;
    runtimeChecks.consoleWarnings = browser.consoleWarnings;
    runtimeChecks.pageErrors = browser.pageErrors;
    runtimeChecks.failedRequests = [...browser.failedRequests, ...server.missingRequests];
  } finally {
    if (browser) await browser.close();
    await server.close();
  }

  // Aggregate text clipping & collision failures across all 20 frames + settled post-join checks
  const totalClipping =
    storyboardFrames.reduce((sum, f) => sum + f.audit.clipping.length, 0) +
    settledPostJoinChecks.reduce((sum, f) => sum + f.clipping.length, 0);
  const totalCollisions =
    storyboardFrames.reduce((sum, f) => sum + f.audit.collisions.length, 0) +
    settledPostJoinChecks.reduce((sum, f) => sum + f.collisions.length, 0);

  const gates = {
    hyperframesCheckZeroErrors: Boolean(hyperframes.check?.ok),
    hyperframesLintZeroErrors: Boolean(hyperframes.lint?.ok),
    zeroConsoleErrors: (runtimeChecks.consoleErrors?.length || 0) === 0,
    zeroPageErrors: (runtimeChecks.pageErrors?.length || 0) === 0,
    zeroFailedRequests:
      (runtimeChecks.failedRequests?.length || 0) === 0 &&
      (runtimeChecks.brokenImages?.length || 0) === 0 &&
      (runtimeChecks.missingSvgImageFiles?.length || 0) === 0,
    opaqueRootEfece4: Boolean(runtimeChecks.rootOk),
    timelineExact60s: Boolean(runtimeChecks.timelineOk),
    zeroCssTransitionsOrKeyframes: (runtimeChecks.cssDeterminismViolations?.length || 0) === 0,
    zeroTextClipping: totalClipping === 0,
    zeroTextCollisions: totalCollisions === 0,
    climaxFreezeZeroPixels: Boolean(climaxFreezeCheck?.ok),
    beat10StrobeActive: Boolean(strobeLivenessCheck?.ok),
    backwardSeekDeterministic: Boolean(backwardDeterminismCheck?.ok),
    audioMasterAndSilenceVerified: Boolean(audioReport?.ok),
  };

  const allPassed = Object.values(gates).every(Boolean);

  // 9. Assemble 4x5 timestamped contact sheet
  console.log(`[qa_vox] Assembling 4x5 timestamped contact sheet -> ${opts.outSheet}`);
  buildContactSheet({
    frames: storyboardFrames,
    outSheet: opts.outSheet,
    tmpDir: opts.framesDir,
    brainCopy: opts.brainCopy,
    summaryBanner: {
      title: `${opts.label} VOX RENDER QA SHEET — 20-BEAT VERIFICATION (1920x1080 @ 25fps)`,
      subtitle:
        `hyperframes:${gates.hyperframesCheckZeroErrors ? "0err" : "ERR"}  •  ` +
        `console:${runtimeChecks.consoleErrors?.length || 0}  •  ` +
        `netFail:${runtimeChecks.failedRequests?.length || 0}  •  ` +
        `clip:${totalClipping}  •  col:${totalCollisions}  •  ` +
        `freeze:${climaxFreezeCheck?.changedPixels ?? "?"}px  •  ` +
        `strobe:${strobeLivenessCheck?.distinctCount ?? "?"}/5  •  ` +
        `audioLUFS:${audioReport?.loudness?.integrated_lufs ?? "n/a"}`,
      allPassed,
    },
  });

  // 10. Write structured QA JSON report
  const report = {
    startedAt,
    finishedAt: new Date().toISOString(),
    allPassed,
    gates,
    hyperframes,
    audio: audioReport,
    runtime: runtimeChecks,
    climaxFreezeCheck,
    strobeLivenessCheck,
    backwardDeterminismCheck,
    textAuditSummary: {
      totalClipping,
      totalCollisions,
    },
    frames: storyboardFrames.map((f) => ({
      beat: f.beat,
      badge: f.badge,
      tag: f.tag,
      label: f.label,
      t: f.t,
      frame: f.frame,
      isJoinMidpoint: f.isJoinMidpoint,
      pngPath: path.relative(opts.root, f.pngPath),
      sha256: f.sha256,
      audit: f.audit,
    })),
    settledPostJoinChecks,
    outputs: {
      contactSheet: path.relative(opts.root, opts.outSheet),
      brainCopy: opts.brainCopy,
      report: path.relative(opts.root, opts.outReport),
    },
  };

  fs.mkdirSync(path.dirname(opts.outReport), { recursive: true });
  fs.writeFileSync(opts.outReport, JSON.stringify(report, null, 2));

  console.log("\n================ QA GATE SUMMARY ================");
  for (const [k, v] of Object.entries(gates)) {
    console.log(`  ${v ? "PASS" : "FAIL"}  ${k}`);
  }
  console.log("=================================================");
  console.log(`Contact Sheet: ${opts.outSheet}`);
  if (opts.brainCopy) console.log(`Brain Copy:    ${opts.brainCopy}`);
  console.log(`JSON Report:   ${opts.outReport}`);

  process.exit(allPassed ? 0 : 1);
}

main().catch((err) => {
  console.error("[qa_vox] FATAL ERROR:", err);
  process.exit(2);
});
