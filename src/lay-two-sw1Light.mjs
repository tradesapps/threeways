// Layout 7: power and light both at Switch 1.
// era 'now' adds a 14/2 neutral to Switch 2. 'old' is a single 14/3.
import { Scene, sw3, lightNL, TOPY, BOTY, LTY, W2, W3 } from './geom.mjs';

export default function (era = 'now') {
  const S = new Scene('two-sw1Light-' + era);
  const now = era === 'now';
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(lightNL());

  // Feed and the 14/3 stay on the left of the switch. The light cable (and the
  // neutral 14/2, in current code) stay on the right, so the two sheaths never meet.
  S.sheath([[0, 300], [200, 300], [200, TOPY]], 'From breaker (15 A)', ['start', 12, 282], W2);
  S.sheath([[260, TOPY], [260, 270], [560, 270], [560, LTY]], '14/2 to light', ['middle', 420, 254], W2);
  S.sheath([[220, BOTY], [220, 820], [1040, 820], [1040, BOTY]], '14/3', ['middle', 640, 844], W3);
  // Current-code neutral enters Switch 1 on the left wall, runs under the 14/3,
  // and comes up into Switch 2. That keeps it off the 14/3 and out of the switch.
  if (now) {
    S.sheath(
      [[170, BOTY], [170, 860], [1110, 860], [1110, BOTY]],
      '14/2 (neutral for Switch 2)',
      ['middle', 640, 884],
      W2,
    );
  }

  // Feed black drops on the common. Neutrals meet just below it, grounds just under that.
  S.lead('black', [[206, TOPY], [206, 416], [240, 416], [240, 480]]);
  S.lead('white', [[200, TOPY], [200, 492], [236, 492]]);
  S.lead('white', [[236, 492], [254, 492]]);
  S.lead('white', [[254, 492], [256, 492]]);
  S.lead('white', [[256, 492], [268, 492]]);
  if (now) {
    // Step left above the neutral white, then back to the bus below that white.
    S.lead('ground', [[194, TOPY], [194, 470], [180, 470], [180, 496], [252, 496], [252, 508], [230, 508]]);
  } else {
    S.lead('ground', [[194, TOPY], [194, 508], [230, 508]]);
  }
  S.lead('ground', [[230, 508], [248, 508]]);
  S.lead('ground', [[248, 508], [248, 546], [292, 546]]);
  S.lead('ground', [[292, 508], [292, 546]]);

  // Light black turns above the neutral white. Its horizontal stops short of that white.
  S.lead('white', [[254, TOPY], [254, 492]]);
  S.lead('ground', [[260, TOPY], [260, 436], [292, 436]]);
  S.lead('black', [[266, TOPY], [266, 422], [308, 422], [308, 430]]);
  S.lead('ground', [[292, 436], [292, 452]]);
  S.lead('ground', [[292, 452], [292, 508]]);
  S.gscrew(292, 450);
  S.nut(268, 492, 'neutrals', ['end', 276, 484]);
  S.nut(308, 430, 'SW hot', ['start', 316, 422]);

  // 14/3. Ground takes the left wall to the bus. Black ducks left of the travelers.
  // Current code opens a gap in that wall so the neutral white can reach the nut.
  if (now) {
    S.lead('ground', [[211, BOTY], [186, BOTY], [186, 548], [252, 548], [252, 496]]);
  } else {
    S.lead('ground', [[211, BOTY], [186, BOTY], [186, 508], [194, 508]]);
  }
  S.lead('black', [[217, BOTY], [217, 630], [221, 630], [221, 564], [360, 564], [360, 448], [308, 448], [308, 430]]);
  S.lead('red', [[223, BOTY], [223, 656], [240, 656], [240, 608], [224, 608], [224, 600]]);
  S.lead('wt', [[229, BOTY], [229, 668], [256, 668], [256, 600]], 'red');

  if (now) {
    // 14/2 on the left wall. White climbs past the ground jog and joins the feed white.
    S.lead('white', [[164, BOTY], [164, 500], [236, 500], [236, 492]]);
    S.lead('spare', [[170, BOTY], [170, 656]]);
    S.lead('ground', [[176, BOTY], [176, 548], [186, 548]]);
    S.cap(170, 656, 'spare', ['start', 178, 648]);
  }

  // Light, neutral on the left. Mouth x=560.
  S.lead('white', [[554, LTY], [554, 150], [616, 150], [616, 132]]);
  S.lead('ground', [[560, LTY], [560, 160], [640, 160], [640, 132]]);
  S.lead('black', [[566, LTY], [566, 170], [664, 170], [664, 132]]);
  S.gscrew(640, 132);

  // Switch 2. Ground is the left conductor and leaves upward before crossing,
  // so it misses the sheath end and the other three leads.
  S.lead('ground', [[1031, BOTY], [1031, 640], [980, 640]]);
  S.lead('red', [[1037, BOTY], [1037, 624], [1024, 624], [1024, 600]]);
  S.lead('wt', [[1043, BOTY], [1043, 612], [1056, 612], [1056, 600]], 'red');
  S.lead('black', [[1049, BOTY], [1092, BOTY], [1092, 460], [1040, 460], [1040, 480]]);
  if (now) {
    S.lead('white', [[1104, BOTY], [1104, 640]]);
    S.lead('spare', [[1110, BOTY], [1110, 650]]);
    S.lead('ground', [[1000, 500], [1000, 450], [1116, 450], [1116, BOTY]]);
    S.cap(1104, 640, 'N, capped', ['end', 1092, 632]);
    S.cap(1110, 650, 'spare', ['start', 1118, 642]);
  }
  S.lead('ground', [[980, 640], [980, 520]]);
  S.nut(980, 520, '', null, 1);
  if (now) {
    S.lead('ground', [[980, 520], [980, 500], [1000, 500]]);
    S.lead('ground', [[1000, 500], [1008, 500]]);
  } else {
    S.lead('ground', [[980, 520], [980, 500], [1008, 500]]);
  }
  S.gscrew(1008, 500);
  return S.scene();
}
