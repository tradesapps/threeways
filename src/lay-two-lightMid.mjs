// Layout 2: power at the light, light between the switches
import { Scene, sw3, light, spread, TOPY, BOTY, LTY, W2, W3, FEED_LIGHT, FEED_LAB } from './geom.mjs';

export default function (era = 'old', scope = 'all') {
  const now = era === 'now';
  const all = scope !== 'one';
  const S = new Scene('two-lightMid-' + (now ? 'now-' + (all ? 'all' : 'one') : 'old'));
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());

  S.sheath(FEED_LIGHT, 'From breaker (15 A)', FEED_LAB, W2);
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

  if (now) {
    S.sheath([[540, LTY], [540, 250], [140, 250], [140, 880], [175, 880], [175, BOTY]], '14/2 neutral', ['start', 118, 234], W2);
    S.lead('spare', [[534, LTY], [534, 96]]);
    S.lead('ground', [[540, LTY], [540, 116], [620, 116], [620, 166], [597, 166]]);
    S.lead('white', [[546, LTY], [546, 128], [664, 128], [664, 140]]);
    S.cap(534, 96, 'spare', ['end', 522, 88]);
    S.lead('white', [[169, BOTY], [169, 640]]);
    S.lead('spare', [[175, BOTY], [175, 652]]);
    S.lead('ground', [[181, BOTY], [181, 630], [250, 630], [250, 550], [208, 550], [208, 540]]);
    S.cap(169, 640, 'N, capped', ['end', 156, 632]);
    S.cap(175, 652, 'spare', ['start', 183, 644]);
    if (all) {
      S.sheath([[748, LTY], [748, 248], [1160, 248], [1160, 800], [1100, 800], [1100, BOTY]], '14/2 neutral', ['middle', 960, 784], W2);
      S.lead('white', [[742, LTY], [742, 152], [664, 152], [664, 140]]);
      S.lead('ground', [[748, LTY], [748, 200]]);
      S.lead('spare', [[754, LTY], [754, 204]]);
      S.cap(754, 204, 'spare', ['start', 762, 196]);
      S.lead('white', [[1094, BOTY], [1094, 640]]);
      S.lead('spare', [[1100, BOTY], [1100, 652]]);
      S.lead('ground', [[1106, BOTY], [1106, 640], [1008, 640], [1008, 540]]);
      S.cap(1094, 640, 'N, capped', ['end', 1080, 632]);
      S.cap(1100, 652, 'spare', ['start', 1108, 644]);
    }
  }
  return S.scene();
}
