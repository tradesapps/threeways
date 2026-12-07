// Layout 6: power at the light, light at the end of the run, 4-way between the 3-ways
import { Scene, sw3, sw4, light, spread, TOPY, BOTY, LTY, LRX, W2, W3, FEED_LIGHT, FEED_LAB } from './geom.mjs';

export default function (era = 'old', scope = 'all') {
  const now = era === 'now';
  const all = scope !== 'one';
  const S = new Scene('four-lightEnd-' + (now ? 'now-' + (all ? 'all' : 'one') : 'old'));
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw4('F', '4-way', ''));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());

  S.sheath(FEED_LIGHT, 'From breaker (15 A)', FEED_LAB, W2);
  S.sheath([[600, LTY], [600, 300], [240, 300], [240, TOPY]], '14/2 to Switch 1', ['middle', 420, 284], W2);
  S.sheath([[240, BOTY], [240, 800], [600, 800], [600, BOTY]], '14/3', ['middle', 420, 824], W3);
  S.sheath([[680, BOTY], [680, 860], [1040, 860], [1040, BOTY]], '14/3', ['middle', 860, 884], W3);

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

  S.lead('black', [[234, TOPY], [234, 450], [186, 450]]);
  S.lead('wt', [[240, TOPY], [240, 480]], 'black');
  S.lead('ground', [[246, TOPY], [246, 520], [300, 520]]);
  S.nut(186, 450, 'SW hot', ['start', 196, 454]);
  S.nut(300, 520, '', null, 1);
  S.lead('ground', [[300, 520], [300, 500], [272, 500]]);
  S.gscrew(272, 500);
  const b = spread(240, BOTY, 'v', 4);
  S.lead('black', [b[0], [186, b[0][1]], [186, 450]]);
  S.lead('red', [b[1], [b[1][0], 624], [224, 624], [224, 600]]);
  S.lead('wt', [b[2], [b[2][0], 636], [256, 636], [256, 600]], 'red');
  S.lead('ground', [b[3], [300, b[3][1]], [300, 520]]);

  // 4-way: red + taped white on the pairs, blacks splice through
  const A = spread(600, BOTY, 'v', 4);
  const B = spread(680, BOTY, 'v', 4);
  S.lead('wt', [A[0], [A[0][0], 520], [608, 520]], 'red');
  S.lead('red', [A[1], [A[1][0], 560], [608, 560]]);
  S.lead('ground', [A[2], [A[2][0], 636], [640, 636]]);
  S.lead('black', [A[3], [A[3][0], 656], [640, 656]]);
  S.lead('black', [B[0], [B[0][0], 656], [640, 656]]);
  S.lead('ground', [B[1], [B[1][0], 636], [640, 636]]);
  S.lead('red', [B[2], [B[2][0], 560], [672, 560]]);
  S.lead('wt', [B[3], [B[3][0], 520], [672, 520]], 'red');
  S.nut(640, 656, 'SW hot through', ['middle', 640, 674]);
  S.nut(640, 636, '', null, 1);
  S.lead('ground', [[640, 636], [640, 614]]);
  S.gscrew(640, 614);

  S.lead('ground', [[1031, BOTY], [980, BOTY], [980, 520]]);
  S.lead('red', [[1037, BOTY], [1037, 624], [1024, 624], [1024, 600]]);
  S.lead('wt', [[1043, BOTY], [1043, 636], [1056, 636], [1056, 600]], 'red');
  S.lead('black', [[1049, BOTY], [1092, BOTY], [1092, 460], [1040, 460], [1040, 480]]);
  S.nut(980, 520, '', null, 1);
  S.lead('ground', [[980, 520], [980, 500], [1008, 500]]);
  S.gscrew(1008, 500);

  if (now) {
    S.sheath([[540, LTY], [540, 270], [140, 270], [140, 880], [175, 880], [175, BOTY]], '14/2 neutral', ['start', 118, 254], W2);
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
      S.lead('white', [[754, LTY], [754, 200], [756, 200], [756, 152], [664, 152], [664, 142]]);
      S.lead('ground', [[748, LTY], [748, 206]]);
      S.lead('spare', [[742, LTY], [742, 210]]);
      S.cap(742, 210, 'spare', ['end', 730, 202]);
      S.sheath([[660, LTY], [660, 310], [500, 310], [500, 740], [570, 740], [570, BOTY]], '14/2 neutral', ['middle', 560, 724], W2);
      S.lead('white', [[654, LTY], [654, 200], [754, 200]]);
      S.lead('spare', [[660, LTY], [660, 206]]);
      S.lead('ground', [[666, LTY], [666, 206]]);
      S.cap(660, 206, 'spare', ['start', 668, 198]);
      S.lead('white', [[1104, BOTY], [1104, 640]]);
      S.lead('spare', [[1110, BOTY], [1110, 652]]);
      S.lead('ground', [[1116, BOTY], [1116, 690], [1008, 690], [1008, 500]]);
      S.cap(1104, 640, 'N, capped', ['end', 1090, 632]);
      S.cap(1110, 652, 'spare', ['start', 1118, 644]);
      S.lead('white', [[564, BOTY], [564, 668]]);
      S.lead('spare', [[570, BOTY], [570, 674]]);
      S.lead('ground', [[576, BOTY], [576, 678]]);
      S.cap(564, 668, 'N, capped', ['end', 552, 660]);
      S.cap(570, 674, 'spare', ['start', 578, 666]);
    }
  }
  return S.scene();
}
