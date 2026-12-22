// Re-render short frame ranges with one bundle: node tools/patch_frames.mjs <Composition> <outDir> 432-442 642-647 ...
// Each range (inclusive) becomes <outDir>/p<start>.mp4; lay them over the master with ffmpeg overlay instead of a full re-render.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const HS = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..');
const [id, dir, ...ranges] = process.argv.slice(2);
const out = path.join(root, dir);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: HS});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
for (const r of ranges) {
  const [a, b] = r.split('-').map(Number);
  await renderMedia({composition, serveUrl, codec: 'h264', crf: 14, muted: true, frameRange: [a, b], concurrency: 4, timeoutInMilliseconds: 120000, puppeteerInstance: browser, outputLocation: path.join(out, `p${a}.mp4`), logLevel: 'error'});
}
await browser.close({silent: true});
console.log('patched', ranges.length);
