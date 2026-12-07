// Layout 1: power at Switch 1, light after Switch 2
import { Scene, sw3, light, spread, TOPY, BOTY, LTY, W2, W3, CX } from './geom.mjs';

export default function () {
  const S = new Scene('two-sw1');
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());
  const s1 = CX.S1;
  const s2 = CX.S2;

  S.sheath([[0, 300], [s1, 300], [s1, TOPY]], 'From breaker (15 A)', ['start', 12, 282], W2);
  S.sheath([[s1, BOTY], [s1, 820], [s2, 820], [s2, BOTY]], '14/3', ['middle', 640, 844], W3);
  S.sheath([[s2, TOPY], [s2, 300], [640, 300], [640, LTY]], '14/2 to light', ['middle', 840, 282], W2);

  // S1 feed, left to right: white, black, ground
  const f = spread(s1, TOPY, 'v', 3);
  S.lead('white', [f[0], [f[0][0], 448], [186, 448]]);
  S.lead('black', [f[1], [s1, 480]]);
  S.lead('ground', [f[2], [f[2][0], 520], [294, 520]]);
  S.nut(186, 448, 'neutrals', ['start', 196, 452]);
  S.nut(294, 520, '', null, 1);
  S.lead('ground', [[294, 520], [294, 500], [272, 500]]);
  S.gscrew(272, 500);

  // S1 14/3, left to right: white, red, black, ground
  const b = spread(s1, BOTY, 'v', 4);
  S.lead('white', [b[0], [186, b[0][1]], [186, 448]]);
  S.lead('red', [b[1], [b[1][0], 624], [224, 624], [224, 600]]);
  S.lead('black', [b[2], [b[2][0], 636], [256, 636], [256, 600]], 'red');
  S.lead('ground', [b[3], [294, b[3][1]], [294, 520]]);

  // S2 light cable, left to right: ground, black, white
  const t = spread(s2, TOPY, 'v', 3);
  S.lead('ground', [t[0], [t[0][0], 520], [986, 520]]);
  S.lead('black', [t[1], [s2, 480]]);
  S.lead('white', [t[2], [t[2][0], 448], [1094, 448]]);
  S.nut(1094, 448, 'neutrals', ['end', 1084, 452]);
  S.nut(986, 520, '', null, 1);
  S.lead('ground', [[986, 520], [986, 500], [1008, 500]]);
  S.gscrew(1008, 500);

  // S2 14/3, left to right: ground, red, black, white
  const u = spread(s2, BOTY, 'v', 4);
  S.lead('ground', [u[0], [986, u[0][1]], [986, 520]]);
  S.lead('red', [u[1], [u[1][0], 624], [1024, 624], [1024, 600]]);
  S.lead('black', [u[2], [u[2][0], 612], [1056, 612], [1056, 600]]);
  S.lead('white', [u[3], [1094, u[3][1]], [1094, 448]]);

  // light, left to right: black, ground, white
  const L = spread(640, LTY, 'v', 3);
  S.lead('black', [L[0], [L[0][0], 160], [616, 160], [616, 132]]);
  S.lead('ground', [L[1], [640, 132]]);
  S.lead('white', [L[2], [L[2][0], 160], [664, 160], [664, 132]]);
  S.gscrew(640, 132);
  return S.scene();
}
