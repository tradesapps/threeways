// Layout 5: power at the light, 4-way in the traveler run, light between the 3-ways
import { Scene, sw3, sw4, light, TOPY, BOTY, LTY, W2, W3, FEED_LIGHT, FEED_LAB } from './geom.mjs';

export default function (era = 'old', scope = 'all') {
  const now = era === 'now';
  const all = scope !== 'one';
  const S = new Scene('four-lightMid-' + (now ? 'now-' + (all ? 'all' : 'one') : 'old'));
  S.addEl(sw3('S1', 'Switch 1', '3-way'));
  S.addEl(sw4('F', '4-way', ''));
  S.addEl(sw3('S2', 'Switch 2', '3-way'));
  S.addEl(light());

  S.sheath(FEED_LIGHT, 'From breaker (15 A)', FEED_LAB, W2);
  // 4-way drop on the left of the gap; Switch 2 cable leaves to the right of that drop so the sheaths do not cross.
  S.sheath([[620, LTY], [620, TOPY]], '14/3', ['start', 632, 300], W3);
  S.sheath([[700, LTY], [700, 260], [1040, 260], [1040, TOPY]], '14/3 to Switch 2', ['middle', 870, 248], W3);
  S.sheath([[240, BOTY], [240, 800], [590, 800], [590, BOTY]], '14/3', ['middle', 400, 824], W3);

  // Light. x=620 cable is the switched return (lamp hot). x=700 cable is always-hot to Switch 2.
  // Same peel as layout 2: hot turns above the ground run; travelers turn closer to the sheath.
  S.lead('black', [[611, LTY], [611, 150], [616, 150], [616, 132]]);
  S.lead('ground', [[617, LTY], [617, 166], [640, 166]]);
  S.lead('red', [[623, LTY], [623, 186], [650, 186]]);
  S.lead('wt', [[629, LTY], [629, 198], [650, 198]], 'red');
  S.lead('wt', [[691, LTY], [691, 198], [650, 198]], 'red');
  S.lead('red', [[697, LTY], [697, 186], [650, 186]]);
  S.lead('ground', [[703, LTY], [703, 166], [640, 166]]);
  S.lead('black', [[709, LTY], [709, 174], [730, 174]]);
  S.nut(650, 186, '', null);
  S.nut(650, 198, 'travelers', ['start', 658, 194]);
  S.nut(640, 166, '', null, 1);
  S.lead('ground', [[640, 166], [640, 132]]);
  S.gscrew(640, 132);
  S.lead('white', [[732, 140], [664, 140], [664, 132]]);
  S.lead('ground', [[732, 148], [720, 148], [720, 166], [703, 166]]);
  S.lead('black', [[732, 158], [730, 158], [730, 174]]);
  S.nut(730, 174, 'line', ['start', 738, 170]);

  // Switch 1 from the bottom 14/3: black common (switched return), red + taped white travelers, ground.
  // Outer conductors leave along the walls; the two travelers peel short of the screws.
  S.lead('ground', [[231, BOTY], [186, BOTY], [186, 540], [208, 540]]);
  S.lead('red', [[237, BOTY], [237, 624], [224, 624], [224, 600]]);
  S.lead('black', [[243, BOTY], [243, 470], [240, 470], [240, 480]]);
  S.lead('wt', [[249, BOTY], [292, BOTY], [292, 636], [256, 636], [256, 600]], 'red');
  S.gscrew(208, 540);

  // 4-way. Bottom cable (Switch 1) lands on pair A. Top cable (light) lands on pair B.
  // The through-black and the ground approach the nuts on different rows so the two cables do not overlap.
  S.lead('wt', [[581, BOTY], [581, 520], [608, 520]], 'red');
  S.lead('red', [[587, BOTY], [587, 560], [608, 560]]);
  S.lead('ground', [[593, BOTY], [593, 636], [640, 636]]);
  S.lead('black', [[599, BOTY], [599, 656], [640, 656]]);
  // Top cable: ground peels above the through-black, which runs the right wall past both nuts.
  S.lead('ground', [[611, TOPY], [611, 620], [640, 620], [640, 614]]);
  S.lead('red', [[617, TOPY], [617, 540], [672, 540], [672, 560]]);
  S.lead('wt', [[623, TOPY], [623, 500], [672, 500], [672, 520]], 'red');
  S.lead('black', [[629, TOPY], [629, 430], [700, 430], [700, 664], [640, 664]]);
  S.lead('black', [[640, 664], [640, 656]]);
  S.lead('ground', [[640, 636], [640, 620]]);
  S.nut(640, 656, 'SW hot through', ['middle', 640, 674]);
  S.nut(640, 636, '', null, 1);
  S.gscrew(640, 614);

  // Switch 2 from above: black common is always-hot
  S.lead('red', [[1030, TOPY], [988, TOPY], [988, 620], [1024, 620], [1024, 600]], 'red');
  S.lead('ground', [[1038, TOPY], [1038, 540], [1008, 540]]);
  S.lead('black', [[1046, TOPY], [1046, 470], [1040, 470], [1040, 480]]);
  S.lead('wt', [[1054, TOPY], [1092, TOPY], [1092, 620], [1056, 620], [1056, 600]], 'red');
  S.gscrew(1008, 540);

  if (now) {
    S.sheath([[748, LTY], [748, 248], [1160, 248], [1160, 800], [1110, 800], [1110, BOTY]], '14/2 neutral', ['middle', 960, 784], W2);
    S.lead('white', [[742, LTY], [742, 152], [664, 152], [664, 140]]);
    S.lead('ground', [[748, LTY], [748, 200]]);
    S.lead('spare', [[754, LTY], [754, 204]]);
    S.cap(754, 204, 'spare', ['start', 762, 196]);
    S.lead('white', [[1104, BOTY], [1104, 640]]);
    S.lead('spare', [[1110, BOTY], [1110, 652]]);
    S.lead('ground', [[1116, BOTY], [1116, 640], [1050, 640], [1050, 540], [1038, 540]]);
    S.cap(1104, 640, 'N, capped', ['end', 1090, 632]);
    S.cap(1110, 652, 'spare', ['start', 1118, 644]);
    if (all) {
      S.sheath([[540, LTY], [540, 250], [140, 250], [140, 880], [175, 880], [175, BOTY]], '14/2 neutral', ['start', 118, 234], W2);
      S.lead('spare', [[534, LTY], [534, 96]]);
      S.lead('ground', [[540, LTY], [540, 116], [600, 116], [600, 166], [617, 166]]);
      S.lead('white', [[546, LTY], [546, 128], [664, 128], [664, 140]]);
      S.cap(534, 96, 'spare', ['end', 522, 88]);
      S.lead('white', [[169, BOTY], [169, 640]]);
      S.lead('spare', [[175, BOTY], [175, 652]]);
      S.lead('ground', [[181, BOTY], [181, 690], [208, 690], [208, 540]]);
      S.cap(169, 640, 'N, capped', ['end', 156, 632]);
      S.cap(175, 652, 'spare', ['start', 183, 644]);
      S.sheath([[210, BOTY], [210, 920], [650, 920], [650, BOTY]], '14/2 neutral', ['middle', 420, 904], W2);
      S.lead('white', [[204, BOTY], [204, 640], [169, 640]]);
      S.lead('spare', [[210, BOTY], [210, 656]]);
      S.lead('ground', [[216, BOTY], [216, 676], [186, 676], [186, 540], [208, 540]]);
      S.cap(210, 656, 'spare', ['start', 218, 648]);
      S.lead('white', [[644, BOTY], [644, 668]]);
      S.lead('spare', [[650, BOTY], [650, 674]]);
      S.lead('ground', [[656, BOTY], [656, 690], [760, 690], [760, 620], [640, 620]]);
      S.cap(644, 668, 'N, capped', ['start', 662, 660]);
      S.cap(650, 674, 'spare', ['end', 638, 686]);
    }
  }
  return S.scene();
}
