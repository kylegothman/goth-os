// Bundles each folder of ASCII frames in ascii-frames/<id>/ for the desktop background:
//   public/assets/ascii/<id>.txt         all frames, joined by the ASCII record separator (0x1E),
//                                        every line padded to the frame's width, no trailing newline
//   public/assets/ascii/<id>.json        { frames, rows, cols, fps?, color? }
//   public/assets/ascii/<id>.colors.png  copied from <id>/colors.png when the set has colour
// One request per background instead of one per frame. Runs before `npm run dev` and `npm run build`.
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const SOURCE_DIR = 'ascii-frames';
const OUTPUT_DIR = 'public/assets/ascii';
const FRAME_SEPARATOR = '\x1e';

await mkdir(OUTPUT_DIR, { recursive: true });

const sets = (await readdir(SOURCE_DIR, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

/** Equal-length lines and no trailing newline, so a colour sheet maps 1:1 onto the character grid. */
function normalize(frame, cols) {
  return frame
    .replace(/\r/g, '')
    .replace(/\n+$/, '')
    .split('\n')
    .map((line) => line.padEnd(cols))
    .join('\n');
}

for (const set of sets) {
  const dir = join(SOURCE_DIR, set);
  const names = (await readdir(dir)).filter((name) => /\.txt$/.test(name) && name !== 'colors.txt').sort();
  const raw = await Promise.all(names.map((name) => readFile(join(dir, name), 'utf8')));
  const cols = Math.max(...raw.map((frame) => Math.max(...frame.split('\n').map((line) => line.replace(/\r/g, '').length))));
  const frames = raw.map((frame) => normalize(frame, cols));
  const rows = frames[0].split('\n').length;

  const meta = { frames: frames.length, rows, cols };
  try {
    const color = JSON.parse(await readFile(join(dir, 'colors.json'), 'utf8'));
    if (color.cols !== cols || color.rows !== rows) {
      throw new Error(`colors.json is ${color.cols}x${color.rows} but the frames are ${cols}x${rows}`);
    }
    await copyFile(join(dir, 'colors.png'), join(OUTPUT_DIR, `${set}.colors.png`));
    meta.color = { sheetCols: color.sheetCols, sheetRows: color.sheetRows };
    if (color.fps) meta.fps = color.fps;
  } catch (err) {
    if (err.code !== 'ENOENT') throw err; // no colour data for this set is fine
  }

  await writeFile(join(OUTPUT_DIR, `${set}.txt`), frames.join(FRAME_SEPARATOR));
  await writeFile(join(OUTPUT_DIR, `${set}.json`), JSON.stringify(meta));
  console.log(`${set.padEnd(10)} ${String(frames.length).padStart(4)} frames  ${cols}x${rows}${meta.color ? '  +colour' : ''}`);
}
