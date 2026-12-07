import fs from 'fs';
import { toSvg } from './render3.mjs';
const keys = process.argv.slice(2);
for (const k of keys) {
  const mod = await import(`./lay-${k.replace(/-(now|old)$/, '')}.mjs?${Date.now()}`);
  const era = (k.match(/-(now|old)$/) || [])[1];
  const sc = mod.default(era);
  fs.writeFileSync(`scene-${k}.json`, JSON.stringify(sc));
  fs.writeFileSync(`v3-${k}.svg`, toSvg(sc, false));
  fs.writeFileSync(`v3-${k}-grounds.svg`, toSvg(sc, true));
}
