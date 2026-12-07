// Layout 2: power at the light, light between the switches
import { Scene, sw3, light, spread, TOPY, BOTY, LTY, LRX, W2, W3 } from './geom.mjs';

export default function (era = 'old') {
  const now = era === 'now';
  const S = new Scene('two-lightMid-' + era);
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());

  S.sheath([[1280, 148], [LRX, 148]], 'From breaker (15 A)', ['end', 1268, 132], W2);
  S.sheath([[600, LTY], [600, 300], [240, 300], [240, TOPY]], '14/3 to Switch 1', ['middle', 420, 284], W3);
  S.sheath([[680, LTY], [680, 300], [1040, 300], [1040, TOPY]], '14/3 to Switch 2', ['middle', 860, 284], W3);

  // Light. Left cable (to S1): black switched-return, then red, white, ground toward the gap.
  // Right cable (to S2) mirrors that. Feed enters from the right.
  // Hot turns above the ground run, so the ground can cross under it. Travelers turn
// closer to the sheath, so the ground run crosses only where their verticals have ended.
  S.lead('black', [[591, LTY], [591, 150], [616, 150], [616, 132]]);
  S.lead('ground', [[597, LTY], [597, 166], [640, 166]]);
  S.lead('red', [[603, LTY], [603, 186], [630, 186]]);
  S.lead('wt', [[609, LTY], [609, 198], [630, 198]], 'red');
  S.lead('wt', [[671, LTY], [671, 198], [630, 198]], 'red');
  S.lead('red', [[677, LTY], [677, 186], [630, 186]]);
  S.lead('ground', [[683, LTY], [683, 166], [640, 166]]);
  S.lead('black', [[689, LTY], [689, 174], [730, 174]]);
  S.nut(630, 186, '', null);
  S.nut(630, 198, 'travelers', ['start', 638, 194]);
  S.nut(640, 166, '', null, 1);
  S.lead('ground', [[640, 166], [640, 132]]);
  S.gscrew(640, 132);
  S.lead('white', [[732, 140], [664, 140], [664, 132]]);
  S.lead('ground', [[732, 148], [720, 148], [720, 166], [683, 166]]);
  S.lead('black', [[732, 158], [730, 158], [730, 174]]);
  S.nut(730, 174, 'line', ['start', 738, 170]);

  // Switch 1, cable from above. Left to right: red, ground, black, white-traveler.
  S.lead('red', [[226, TOPY], [188, TOPY], [188, 620], [224, 620], [224, 600]], 'red');
  S.lead('ground', [[234, TOPY], [234, 540], [208, 540]]);
  S.lead('black', [[242, TOPY], [242, 470], [240, 470], [240, 480]]);
  S.lead('wt', [[250, TOPY], [292, TOPY], [292, 620], [256, 620], [256, 600]], 'red');
  S.gscrew(208, 540);

  // Switch 2
  S.lead('red', [[1030, TOPY], [988, TOPY], [988, 620], [1024, 620], [1024, 600]], 'red');
  S.lead('ground', [[1038, TOPY], [1038, 540], [1008, 540]]);
  S.lead('black', [[1046, TOPY], [1046, 470], [1040, 470], [1040, 480]]);
  S.lead('wt', [[1054, TOPY], [1092, TOPY], [1092, 620], [1056, 620], [1056, 600]], 'red');
  S.gscrew(1008, 540);

  // Current code: one 14/2 brings the grounded conductor to Switch 1 only.
  if (now) {
    S.sheath([[540, LTY], [540, 270], [140, 270], [140, 780], [175, 780], [175, BOTY]], '14/2 neutral', ['start', 148, 258], W2);
    S.lead('spare', [[534, LTY], [534, 96]]);
    S.lead('ground', [[540, LTY], [540, 116], [683, 116], [683, 166]]);
    S.lead('white', [[546, LTY], [546, 128], [664, 128], [664, 140]]);
    S.cap(534, 96, 'spare', ['end', 522, 88]);
    S.lead('white', [[169, BOTY], [169, 640]]);
    S.lead('spare', [[175, BOTY], [175, 652]]);
    S.lead('ground', [[181, BOTY], [181, 630], [250, 630], [250, 550], [208, 550], [208, 540]]);
    S.cap(169, 640, 'N, capped', ['end', 156, 632]);
    S.cap(175, 652, 'spare', ['start', 183, 644]);
  }
  return S.scene();
}
