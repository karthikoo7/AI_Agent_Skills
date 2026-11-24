// Join approved clips with 0.4 s cross-fades into one video, plus a contact sheet.
// Usage: node assemble.mjs <out.mp4> <clip1.mp4> <clip2.mp4> ...
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const [out, ...clips] = process.argv.slice(2).map((p) => path.resolve(p));
if (!out || clips.length < 1) {
  console.error('usage: node assemble.mjs <out.mp4> <clip1.mp4> [clip2.mp4 ...]');
  process.exit(2);
}
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const ffprobe = process.env.FFPROBE || 'ffprobe';
const FADE = 0.4;

function duration(file) {
  const r = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const d = Number(r.stdout.trim());
  if (r.status !== 0 || !Number.isFinite(d)) throw new Error(`cannot read duration of ${file}`);
  return d;
}

const lengths = clips.map(duration);
const inputs = clips.flatMap((c) => ['-i', c]);
let filter = '';
let last = '[0:v]';
let offset = 0;
for (let i = 1; i < clips.length; i++) {
  offset += lengths[i - 1] - FADE;
  const label = i === clips.length - 1 ? '[v]' : `[x${i}]`;
  filter += `${last}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${label};`;
  last = label;
}
const map = clips.length === 1 ? ['-map', '0:v'] : ['-filter_complex', filter.replace(/;$/, ''), '-map', '[v]'];
const r = spawnSync(ffmpeg, ['-v', 'error', '-y', ...inputs, ...map, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
  '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status || 1);

const total = duration(out);
const base = out.replace(/\.mp4$/i, '');
spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', out, '-vf', `fps=1/2,scale=320:-1,tile=6x${Math.ceil(total / 12)}:padding=6:color=white`,
  '-frames:v', '1', `${base}.sheet.png`], { stdio: 'inherit' });
console.log(`wrote ${out} (${total.toFixed(1)} s)\n      ${base}.sheet.png`);
