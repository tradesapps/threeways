// Layout 3: power at the light, then Switch 1, then Switch 2.
// The 14/2 white is the always-hot supply (black tape). 14/3 white is a traveler (red tape).
import { Scene, sw3, light, spread, TOPY, BOTY, LTY, LRX, W2, W3, FEED_LIGHT, FEED_LAB } from './geom.mjs';

export default function (era = 'old', scope = 'all') {
  const now = era === 'now';
  const all = scope !== 'one';
  const S = new Scene('two-lightEnd-' + (now ? 'now-' + (all ? 'all' : 'one') : 'old'));
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());

  S.sheath(FEED_LIGHT, 'From breaker (15 A)', FEED_LAB, W2);
  S.sheath([[600, LTY], [600, 300], [240, 300], [240, TOPY]], '14/2 to Switch 1', ['middle', 420, 284], W2);
  S.sheath([[240, BOTY], [240, 820], [1040, 820], [1040, BOTY]], '14/3', ['middle', 640, 844], W3);

  const C = spread(600, LTY, 'v', 3);
  const F = spread(LRX, 148, 'h', 3);
  S.lead('black', [C[0], [C[0][0], 156], [616, 156], [616, 132]]);
  S.lead('ground', [C[1], [C[1][0], 170], [640, 170]]);
  S.lead('wt', [C[2], [C[2][0], 186], [720, 186]], 'black');
  S.lead('white', [F[0], [664, F[0][1]], [664, 132]]);
  S.lead('ground', [F[1], [650, F[1][1]], [650, 170], [640, 170]]);
  S.lead('black', [F[2], [732, F[2][1]], [732, 186], [720, 186]]);
  S.lead('ground', [[640, 170], [640, 132]]);
  S.gscrew(640, 132);
  S.nut(720, 186, 'line', ['start', 730, 190]);

  // Switch 1 top: switched black, always-hot white, ground
  S.lead('black', [[234, TOPY], [234, 450], [186, 450]]);
  S.lead('wt', [[240, TOPY], [240, 480]], 'black');
  S.lead('ground', [[246, TOPY], [246, 520], [300, 520]]);
  S.nut(186, 450, 'SW hot', ['start', 196, 454]);
  S.nut(300, 520, '', null, 1);
  S.lead('ground', [[300, 520], [300, 500], [272, 500]]);
  S.gscrew(272, 500);
  // Switch 1 bottom 14/3
  const b = spread(240, BOTY, 'v', 4);
  S.lead('black', [b[0], [186, b[0][1]], [186, 450]]);
  S.lead('red', [b[1], [b[1][0], 624], [224, 624], [224, 600]]);
  S.lead('wt', [b[2], [b[2][0], 636], [256, 636], [256, 600]], 'red');
  S.lead('ground', [b[3], [300, b[3][1]], [300, 520]]);

  // Switch 2
  S.lead('ground', [[1031, BOTY], [980, BOTY], [980, 520]]);
  S.lead('red', [[1037, BOTY], [1037, 624], [1024, 624], [1024, 600]]);
  S.lead('wt', [[1043, BOTY], [1043, 636], [1056, 636], [1056, 600]], 'red');
  S.lead('black', [[1049, BOTY], [1092, BOTY], [1092, 460], [1040, 460], [1040, 480]]);
  S.nut(980, 520, '', null, 1);
  S.lead('ground', [[980, 520], [980, 500], [1008, 500]]);
  S.gscrew(1008, 500);

  if (now) {
    // Original cables stay. A 14/2 under the boxes carries the neutral. White is not re-marked.
    S.sheath([[540, LTY], [540, 250], [140, 250], [140, 900], [175, 900], [175, BOTY]], '14/2 neutral', ['start', 118, 234], W2);
    S.lead('spare', [[534, LTY], [534, 96]]);
    S.lead('ground', [[540, LTY], [540, 116], [650, 116], [650, 148]]);
    S.lead('white', [[546, LTY], [546, 128], [644, 128], [644, 142], [664, 142]]);
    S.cap(534, 96, 'spare', ['end', 522, 88]);
    S.lead('white', [[169, BOTY], [169, 640]]);
    S.lead('spare', [[175, BOTY], [175, 652]]);
    S.lead('ground', [[181, BOTY], [181, 690], [272, 690], [272, 500]]);
    S.cap(169, 640, 'N, capped', ['end', 156, 632]);
    S.cap(175, 652, 'spare', ['start', 183, 644]);
    if (all) {
      S.sheath([[748, LTY], [748, 248], [1160, 248], [1160, 820], [1110, 820], [1110, BOTY]], '14/2 neutral', ['middle', 960, 804], W2);
      S.lead('white', [[742, LTY], [742, 152], [664, 152], [664, 142]]);
      S.lead('ground', [[748, LTY], [748, 200]]);
      S.lead('spare', [[754, LTY], [754, 204]]);
      S.cap(754, 204, 'spare', ['start', 762, 196]);
      S.lead('white', [[1104, BOTY], [1104, 640]]);
      S.lead('spare', [[1110, BOTY], [1110, 652]]);
      S.lead('ground', [[1116, BOTY], [1116, 690], [1008, 690], [1008, 500]]);
      S.cap(1104, 640, 'N, capped', ['end', 1090, 632]);
      S.cap(1110, 652, 'spare', ['start', 1118, 644]);
    }
  }
  return S.scene();
}
