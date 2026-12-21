// Render selected frames reusing one bundle + one browser: node tools/stills.mjs 10 500 900
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
const HS = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: HS});
const composition = await selectComposition({serveUrl, id: 'Ep1', puppeteerInstance: browser});
for (const a of process.argv.slice(2)) {
  const frame = Number(a);
  await renderStill({composition, serveUrl, frame, output: path.join(root, `stills/f${frame}.png`), puppeteerInstance: browser, scale: 0.5});
  console.log('ok', frame);
}
await browser.close({silent: true});
