import {staticFile, continueRender, delayRender} from 'remotion';

export const FONT = "'Hind Siliguri', sans-serif";
export const FONT_DISPLAY = "'Baloo Da 2', 'Hind Siliguri', sans-serif";

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('fonts');
  const faces = [
    new FontFace('Hind Siliguri', `url(${staticFile('fonts/hind-siliguri-bengali-700-normal.woff2')})`, {weight: '400 900'}),
    new FontFace('Baloo Da 2', `url(${staticFile('fonts/baloo-da-2-bengali-600-normal.woff2')})`, {weight: '400 900'}),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
};
