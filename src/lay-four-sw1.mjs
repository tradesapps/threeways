// Layout 4: power at Switch 1, 4-way in the middle, light after Switch 2
import { Scene, sw3, sw4, light, spread, TOPY, BOTY, LTY, W2, W3 } from './geom.mjs';

export default function () {
  const S = new Scene('four-sw1');
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw4('F', '4-way', ''));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());

  S.sheath([[0, 300], [240, 300], [240, TOPY]], 'From breaker (15 A)', ['start', 12, 282], W2);
  S.sheath([[240, BOTY], [240, 800], [600, 800], [600, BOTY]], '14/3', ['middle', 420, 824], W3);
  S.sheath([[680, BOTY], [680, 860], [1040, 860], [1040, BOTY]], '14/3', ['middle', 860, 884], W3);
  S.sheath([[1040, TOPY], [1040, 300], [640, 300], [640, LTY]], '14/2 to light', ['middle', 840, 282], W2);

  // S1 feed and travelers, same fan as layout 1
  const f = spread(240, TOPY, 'v', 3);
  S.lead('white', [f[0], [f[0][0], 448], [186, 448]]);
  S.lead('black', [f[1], [240, 480]]);
  S.lead('ground', [f[2], [f[2][0], 520], [294, 520]]);
  S.nut(186, 448, 'neutrals', ['start', 196, 452]);
  S.nut(294, 520, '', null, 1);
  S.lead('ground', [[294, 520], [294, 500], [272, 500]]);
  S.gscrew(272, 500);
  const b = spread(240, BOTY, 'v', 4);
  S.lead('white', [b[0], [186, b[0][1]], [186, 448]]);
  S.lead('red', [b[1], [b[1][0], 624], [224, 624], [224, 600]]);
  S.lead('black', [b[2], [b[2][0], 636], [256, 636], [256, 600]], 'red');
  S.lead('ground', [b[3], [294, b[3][1]], [294, 520]]);

  // 4-way. Left cable on pair A, right cable on pair B. Neutrals and grounds splice through.
  const A = spread(600, BOTY, 'v', 4);
  const B = spread(680, BOTY, 'v', 4);
  S.lead('black', [A[0], [A[0][0], 520], [608, 520]]);
  S.lead('red', [A[1], [A[1][0], 560], [608, 560]]);
  S.lead('ground', [A[2], [A[2][0], 636], [640, 636]]);
  S.lead('white', [A[3], [A[3][0], 656], [640, 656]]);
  S.lead('white', [B[0], [B[0][0], 656], [640, 656]]);
  S.lead('ground', [B[1], [B[1][0], 636], [640, 636]]);
  S.lead('red', [B[2], [B[2][0], 560], [672, 560]]);
  S.lead('black', [B[3], [B[3][0], 520], [672, 520]]);
  S.nut(640, 656, 'N through', ['middle', 640, 674]);
  S.nut(640, 636, '', null, 1);
  S.lead('ground', [[640, 636], [640, 614]]);
  S.gscrew(640, 614);

  // S2, same fan as layout 1
  const t = spread(1040, TOPY, 'v', 3);
  S.lead('ground', [t[0], [t[0][0], 520], [986, 520]]);
  S.lead('black', [t[1], [1040, 480]]);
  S.lead('white', [t[2], [t[2][0], 448], [1094, 448]]);
  S.nut(1094, 448, 'neutrals', ['end', 1084, 452]);
  S.nut(986, 520, '', null, 1);
  S.lead('ground', [[986, 520], [986, 500], [1008, 500]]);
  S.gscrew(1008, 500);
  const u = spread(1040, BOTY, 'v', 4);
  S.lead('ground', [u[0], [986, u[0][1]], [986, 520]]);
  S.lead('red', [u[1], [u[1][0], 624], [1024, 624], [1024, 600]]);
  S.lead('black', [u[2], [u[2][0], 612], [1056, 612], [1056, 600]]);
  S.lead('white', [u[3], [1094, u[3][1]], [1094, 448]]);

  const L = spread(640, LTY, 'v', 3);
  S.lead('black', [L[0], [L[0][0], 160], [616, 160], [616, 132]]);
  S.lead('ground', [L[1], [640, 132]]);
  S.lead('white', [L[2], [L[2][0], 160], [664, 160], [664, 132]]);
  S.gscrew(640, 132);
  return S.scene();
}
