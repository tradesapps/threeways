// Layout 8: power and light at Switch 1, 4-way between the 3-ways.
// era 'now' adds a 14/2 neutral beside each 14/3. 'old' is 14/3 only.
import { Scene, sw3, sw4, lightNL, TOPY, BOTY, LTY, W2, W3 } from './geom.mjs';

export default function (era = 'now') {
  const S = new Scene('four-sw1Light-' + era);
  const now = era === 'now';
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw4('F', '4-way', ''));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(lightNL());

  S.sheath([[0, 300], [200, 300], [200, TOPY]], 'From breaker (15 A)', ['start', 12, 282], W2);
  S.sheath([[260, TOPY], [260, 270], [560, 270], [560, LTY]], '14/2 to light', ['middle', 420, 254], W2);
  // Both 4-way to Switch 2 cables leave the bottom of each box. The neutral 14/2, when
  // present, sits closer to the boxes than the 14/3 so the two sheaths nest without crossing.
  S.sheath([[220, BOTY], [220, 770], [580, 770], [580, BOTY]], '14/3', ['middle', 400, 754], W3);
  S.sheath([[680, BOTY], [680, 860], [1100, 860], [1100, BOTY]], '14/3', ['middle', 900, 844], W3);
  if (now) {
    S.sheath([[170, BOTY], [170, 910], [630, 910], [630, BOTY]], '14/2', ['middle', 390, 894], W2);
    S.sheath(
      [[710, BOTY], [710, 730], [1000, 730], [1000, BOTY]],
      '14/2 (neutral for Switch 2)',
      ['middle', 860, 714],
      W2,
    );
  }

  // Switch 1 matches layout 7, including the current-code neutral on the left wall.
  S.lead('black', [[206, TOPY], [206, 416], [240, 416], [240, 480]]);
  S.lead('white', [[200, TOPY], [200, 492], [236, 492]]);
  S.lead('white', [[236, 492], [254, 492]]);
  S.lead('white', [[254, 492], [256, 492]]);
  if (now) {
    S.lead('ground', [[194, TOPY], [194, 470], [180, 470], [180, 496], [252, 496], [252, 508], [248, 508]]);
  } else {
    S.lead('ground', [[194, TOPY], [194, 508], [230, 508]]);
  }
  S.lead('ground', [[230, 508], [248, 508]]);
  S.lead('ground', [[248, 508], [248, 546], [292, 546]]);
  S.lead('ground', [[292, 508], [292, 546]]);
  S.lead('white', [[254, TOPY], [254, 492]]);
  S.lead('ground', [[260, TOPY], [260, 436], [292, 436]]);
  S.lead('black', [[266, TOPY], [266, 422], [308, 422], [308, 430]]);
  S.lead('ground', [[292, 436], [292, 452]]);
  S.lead('ground', [[292, 452], [292, 508]]);
  S.gscrew(292, 450);
  S.nut(268, 492, 'neutrals', ['start', 280, 488]);
  S.nut(308, 430, 'SW hot', ['start', 316, 422]);

  if (now) {
    S.lead('ground', [[211, BOTY], [186, BOTY], [186, 548], [252, 548], [252, 496]]);
  } else {
    S.lead('ground', [[211, BOTY], [186, BOTY], [186, 508], [194, 508]]);
  }
  S.lead('black', [[217, BOTY], [217, 630], [221, 630], [221, 564], [360, 564], [360, 448], [308, 448], [308, 430]]);
  S.lead('red', [[223, BOTY], [223, 656], [240, 656], [240, 608], [224, 608], [224, 600]]);
  S.lead('wt', [[229, BOTY], [229, 668], [256, 668], [256, 600]], 'red');
  if (now) {
    S.lead('white', [[164, BOTY], [164, 500], [236, 500], [236, 492]]);
    S.lead('spare', [[170, BOTY], [170, 656]]);
    S.lead('ground', [[176, BOTY], [176, 548], [186, 548]]);
    S.cap(170, 656, 'spare', ['end', 158, 652]);
  }

  S.lead('white', [[554, LTY], [554, 150], [616, 150], [616, 132]]);
  S.lead('ground', [[560, LTY], [560, 160], [640, 160], [640, 132]]);
  S.lead('black', [[566, LTY], [566, 170], [664, 170], [664, 132]]);
  S.gscrew(640, 132);

  // 4-way. Both traveler cables enter from the bottom. Blacks splice through.
  // Pair A (left cable) and pair B (right cable).
  S.lead('wt', [[571, BOTY], [571, 520], [608, 520]], 'red');
  S.lead('red', [[577, BOTY], [577, 560], [608, 560]]);
  S.lead('ground', [[583, BOTY], [583, 636], [640, 636]]);
  S.lead('black', [[589, BOTY], [589, 656], [640, 656]]);
  S.lead('black', [[671, BOTY], [671, 656], [640, 656]]);
  S.lead('ground', [[677, BOTY], [677, 636], [640, 636]]);
  S.lead('red', [[683, BOTY], [683, 560], [672, 560]]);
  S.lead('wt', [[689, BOTY], [689, 488], [672, 488], [672, 520]], 'red');
  S.lead('ground', [[640, 636], [640, 614]]);
  S.nut(640, 656, 'SW hot through', ['middle', 640, 678]);
  S.nut(640, 636, '', null, 1);
  S.gscrew(640, 614);

  if (now) {
    // Neutrals stay beside the traveler fans: whites splice low, grounds climb the open right side.
    S.lead('white', [[624, BOTY], [624, 668], [636, 668]]);
    S.lead('spare', [[630, BOTY], [630, 678]]);
    S.lead('ground', [[636, BOTY], [636, 668]]);
    S.cap(630, 678, 'spare', ['end', 618, 690]);
    S.lead('white', [[704, BOTY], [704, 455], [665, 455], [665, 668], [636, 668]]);
    S.lead('spare', [[710, BOTY], [710, 676]]);
    S.lead('ground', [[716, BOTY], [716, 440], [648, 440], [648, 614]]);
    S.cap(710, 676, 'spare', ['start', 718, 668]);
    S.nut(636, 668, 'N through', ['start', 644, 664]);
  }

  // Switch 2, both cables from below.
  S.lead('ground', now ? [[1091, BOTY], [1091, 640], [1006, 640]] : [[1091, BOTY], [1091, 640], [1020, 640]]);
  S.lead('red', [[1097, BOTY], [1097, 624], [1024, 624], [1024, 600]]);
  S.lead('wt', [[1103, BOTY], [1103, 600], [1056, 600]], 'red');
  S.lead('black', [[1109, BOTY], [1109, 460], [1040, 460], [1040, 480]]);
  S.lead('ground', [[1020, 640], [1020, 500]]);
  S.nut(1020, 520, '', null, 1);
  S.gscrew(1020, 500);
  if (now) {
    S.lead('white', [[994, BOTY], [994, 652]]);
    S.lead('spare', [[1000, BOTY], [1000, 664]]);
    S.lead('ground', [[1006, BOTY], [1006, 640], [1020, 640]]);
    S.cap(994, 652, 'N, capped', ['end', 978, 644]);
    S.cap(1000, 664, 'spare', ['start', 1008, 676]);
  }
  return S.scene();
}
