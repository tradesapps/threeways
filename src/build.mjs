import fs from 'fs';
import path from 'path';
import { toSvg } from './render3.mjs';

export const ALL = [
  'two-sw1',
  'two-lightMid-old',
  'two-lightMid-now',
  'two-lightEnd-old',
  'two-lightEnd-now',
  'four-sw1',
  'four-lightMid-old',
  'four-lightMid-now',
  'four-lightEnd-old',
  'four-lightEnd-now',
  'two-sw1Light-old',
  'two-sw1Light-now',
  'four-sw1Light-old',
  'four-sw1Light-now',
];

const keys = process.argv.slice(2);
const list = keys.length ? keys : ALL;
const scenes = {};
fs.mkdirSync('scenes', { recursive: true });
fs.mkdirSync('dist', { recursive: true });

for (const k of list) {
  const mod = await import(`./lay-${k.replace(/-(now|old)$/, '')}.mjs?${Date.now()}`);
  const era = (k.match(/-(now|old)$/) || [])[1];
  const sc = mod.default(era);
  scenes[k] = sc;
  fs.writeFileSync(path.join('scenes', `scene-${k}.json`), JSON.stringify(sc));
  fs.writeFileSync(path.join('dist', `v3-${k}.svg`), toSvg(sc, false));
  fs.writeFileSync(path.join('dist', `v3-${k}-grounds.svg`), toSvg(sc, true));
}

const bundle = {};
for (const k of Object.keys(scenes)) bundle[k] = { off: toSvg(scenes[k], false), on: toSvg(scenes[k], true) };
fs.mkdirSync('apps', { recursive: true });
fs.writeFileSync('apps/scenes.js', 'window.SCENES = ' + JSON.stringify(bundle) + ';\n');
