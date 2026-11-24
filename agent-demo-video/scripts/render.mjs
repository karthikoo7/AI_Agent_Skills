// Render one scene to MP4, plus a contact sheet (one frame a second) and a poster frame.
// Usage: node render.mjs <clip.html> <out.mp4> [--fps 30] [--poster-only] [--at 1.5,4,7]
// --at writes stills (<out>.at-<t>.png) at those times and renders no video.
// --scale sets the pixel density over the 1280x720 layout: 1.5 (default) gives 1920x1080, 3 gives 3840x2160.
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--fps', '--at', '--scale'].includes(args[i - 1])));
const scale = Number(opt('--scale', 1.5));
const stillTimes = opt('--at', '') ? opt('--at', '').split(',').map(Number) : [];
if (positional.length < 2) {
  console.error('usage: node render.mjs <clip.html> <out.mp4> [--fps 30] [--poster-only]');
  process.exit(2);
}
const [clip, out] = positional.map((p) => path.resolve(p));
const fps = Number(opt('--fps', 30));
const base = out.replace(/\.mp4$/i, '');
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
// High-quality H.264 that plays everywhere (PowerPoint, Teams, browsers): near-lossless CRF, High profile, BT.709 tags.
const QUALITY = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'];

// A Chromium already on this machine is used first, because `playwright install` can hang while unpacking on Windows.
function chromiumPath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const root = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  const known = [
    'chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe',
    'chromium-1243/chrome-win64/chrome.exe',
  ].map((p) => path.join(root, p));
  return known.find((p) => existsSync(p));
}

const browser = await chromium.launch({ executablePath: chromiumPath() });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: scale });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pathToFileURL(clip).href, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.seek === 'function' && typeof window.sceneInfo === 'function');
  const { duration, poster } = await page.evaluate(() => window.sceneInfo());

  const shot = async (t) => { await page.evaluate((x) => window.seek(x), t); return page.screenshot({ type: 'png' }); };

  for (const t of stillTimes) {
    await shot(t);
    await page.screenshot({ path: `${base}.at-${t}.png` });
    console.log(`      ${base}.at-${t}.png`);
  }
  await shot(poster);
  await page.screenshot({ path: `${base}.poster.png` });
  if (!flag('--poster-only') && !stillTimes.length) {
    const total = Math.round(duration * fps);
    const enc = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      ...QUALITY, out],
      { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => enc.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));
    for (let i = 0; i < total; i++) {
      const buf = await shot(i / fps);
      if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
      if (i % fps === 0) process.stdout.write(`\r${(i / fps).toFixed(0)}/${duration}s`);
    }
    enc.stdin.end();
    await done;
    const rows = Math.ceil(duration / 5);
    const sheet = spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', out, '-vf', `fps=1,scale=384:-1,tile=5x${rows}:padding=6:color=white`,
      '-frames:v', '1', `${base}.sheet.png`], { stdio: 'inherit' });
    if (sheet.status !== 0) throw new Error('contact sheet failed');
    console.log(`\nwrote ${out}\n      ${base}.sheet.png`);
  }
  console.log(`      ${base}.poster.png (t=${poster}s)`);
  if (errors.length) { console.error('page errors:\n  ' + errors.join('\n  ')); process.exitCode = 1; }
} finally {
  await browser.close();
}
