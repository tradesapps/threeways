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
  S.sheath([[220, BOTY], [220, 770], [590, 770], [590, BOTY]], '14/3', ['middle', 400, 794], W3);
  S.sheath([[620, TOPY], [620, 340], [1040, 340], [1040, TOPY]], '14/3', ['middle', 840, 324], W3);
  if (now) {
    S.sheath([[170, BOTY], [170, 840], [660, 840], [660, BOTY]], '14/2', ['middle', 400, 824], W2);
    S.sheath(
      [[710, BOTY], [710, 910], [980, 910], [980, BOTY]],
      '14/2 (neutral for Switch 2)',
      ['middle', 840, 932],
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
  S.nut(268, 492, 'neutrals', ['end', 276, 484]);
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
    S.cap(170, 656, 'spare', ['start', 178, 648]);
  }

  S.lead('white', [[554, LTY], [554, 150], [616, 150], [616, 132]]);
  S.lead('ground', [[560, LTY], [560, 160], [640, 160], [640, 132]]);
  S.lead('black', [[566, LTY], [566, 170], [664, 170], [664, 132]]);
  S.gscrew(640, 132);

  // 4-way. Bottom 14/3 on pair A, top 14/3 on pair B. Black splices through.
  S.lead('wt', [[581, BOTY], [581, 520], [608, 520]], 'red');
  S.lead('red', [[587, BOTY], [587, 560], [608, 560]]);
  S.lead('ground', [[593, BOTY], [593, 636], [640, 636]]);
  S.lead('black', [[599, BOTY], [599, 656], [640, 656]]);
  S.lead('ground', [[611, TOPY], [611, 620], [640, 620], [640, 614]]);
  S.lead('red', [[617, TOPY], [617, 540], [672, 540], [672, 560]]);
  S.lead('wt', [[623, TOPY], [623, 500], [672, 500], [672, 520]], 'red');
  S.lead('black', [[629, TOPY], [629, 430], [700, 430], [700, 624], [680, 624], [680, 656], [640, 656]]);
  S.lead('ground', [[640, 636], [640, 620]]);
  S.nut(640, 656, 'SW hot through', ['end', 588, 640]);
  S.nut(640, 636, '', null, 1);
  S.gscrew(640, 614);

  if (now) {
    S.lead('ground', [[654, BOTY], [654, 662], [716, 662]]);
    S.lead('spare', [[660, BOTY], [660, 664]]);
    S.lead('white', [[666, BOTY], [666, 668], [690, 668]]);
    S.cap(660, 664, 'spare', ['start', 668, 656]);
    S.lead('white', [[704, BOTY], [704, 668], [690, 668]]);
    S.lead('spare', [[710, BOTY], [710, 664]]);
    S.lead('ground', [[716, BOTY], [716, 662]]);
    S.cap(710, 664, 'spare', ['end', 718, 656]);
    S.nut(690, 668, 'N through', ['end', 678, 660]);
    S.lead('ground', [[716, 662], [720, 662], [720, 620], [640, 620]]);
  }

  // Switch 2 from above. The neutral 14/2, when present, enters from below.
  S.lead('red', [[1030, TOPY], [988, TOPY], [988, 620], [1024, 620], [1024, 600]], 'red');
  S.lead('ground', [[1038, TOPY], [1038, 540], [1008, 540]]);
  S.lead('black', [[1046, TOPY], [1046, 470], [1040, 470], [1040, 480]]);
  S.lead('wt', [[1054, TOPY], [1092, TOPY], [1092, 620], [1056, 620], [1056, 600]], 'red');
  S.gscrew(1008, 540);
  if (now) {
    S.lead('white', [[974, BOTY], [974, 650]]);
    S.lead('spare', [[980, BOTY], [980, 660]]);
    S.lead('ground', [[986, BOTY], [986, 672], [1038, 672], [1038, 540]]);
    S.cap(974, 650, 'N, capped', ['end', 962, 642]);
    S.cap(980, 660, 'spare', ['start', 988, 668]);
  }
  return S.scene();
}
