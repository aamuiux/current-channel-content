// Ep 2 stills, reusing one bundle + browser: node tools/stills2.mjs 10 500 900  (frames) -> stills/ep2/f<frame>.png, plus a contact sheet
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const HS = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..');
const out = path.join(root, 'stills/ep2');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: HS});
const composition = await selectComposition({serveUrl, id: process.env.COMP || 'Ep2', puppeteerInstance: browser});
for (const a of process.argv.slice(2)) {
  const frame = Number(a);
  await renderStill({composition, serveUrl, frame, output: path.join(out, `f${frame}.png`), puppeteerInstance: browser, scale: 0.4});
  console.log('ok', frame);
}
await browser.close({silent: true});
