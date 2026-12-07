// Layout 5: power at the light; Switch 1 -> 4-way (under) -> light (straight up) ; light -> Switch 2
import { Scene, sw3, sw4, light } from './geom.mjs';
import { lightEndLight } from './lay-two-lightEnd.mjs';
import { L_HOT, lightMidNuts } from './lay-two-lightMid.mjs';
export default function () {
  const S = new Scene('four-lightMid');
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw4('F', '4-way', '')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(light());
  lightEndLight(S, true);
  // light -> 4-way, straight down: 588 B, 596 G, 604 red, 612 wt
  S.cable('c3', ['black', 'ground', 'red', 'wt'], [[600, 240], [600, 380]], '14/3', ['end', 582, 330]);
  S.wire('c3', 'black', L_HOT.black, [[588, 400], [568, 400], [568, 650], [640, 650]]);
  S.wire('c3', 'ground', L_HOT.ground, [[596, 410], [576, 410], [576, 630], [640, 630]]);
  S.wire('c3', 'red', L_HOT.red, [[604, 420], [584, 420], [584, 560], [608, 560]]);
  S.wire('c3', 'wt', L_HOT.wt, [[612, 430], [592, 430], [592, 520], [608, 520]]);
  // Switch 1 -> 4-way under: S1 280 wt, 288 red, 296 G, 304 B -> F 696 wt, 688 red, 680 G, 672 B
  S.cable('c2', ['wt', 'red', 'ground', 'black'], [[292, 700], [292, 768], [684, 768], [684, 700]], '14/3', ['middle', 488, 804]);
  S.wire('c2', 'black', [[240, 480], [240, 450], [304, 450]], [[672, 650], [640, 650]]);
  S.wire('c2', 'ground', [[272, 540], [296, 540]], [[680, 630], [640, 630]]);
  S.wire('c2', 'red', [[256, 600], [256, 630], [288, 630]], [[688, 560], [672, 560]]);
  S.wire('c2', 'wt', [[224, 600], [224, 650], [280, 650]], [[696, 520], [672, 520]]);
  S.cable('c4', ['wt', 'red', 'ground', 'black'], [[680, 240], [680, 300], [1028, 300], [1028, 380]], '14/3 to Switch 2', ['middle', 854, 282]);
  S.wire('c4', 'black', [[700, 184], [692, 184]], [[1040, 480]]);
  S.wire('c4', 'ground', [[684, 170]], [[1032, 460], [1016, 460], [1016, 480]]);
  S.wire('c4', 'red', [[640, 190], [676, 190]], [[1024, 440], [992, 440], [992, 630], [1024, 630], [1024, 600]]);
  S.wire('c4', 'wt', [[640, 214], [668, 214]], [[1016, 430], [984, 430], [984, 650], [1056, 650], [1056, 600]]);
  lightMidNuts(S);
  S.nut(640, 650, 'SW hot through', ['middle', 640, 690]);
  S.nut(640, 630, '', null, 1); S.extra('ground', [[640, 630], [640, 612]], 1); S.gscrew(640, 612);
  S.gscrew(272, 540); S.gscrew(1016, 480);
  return S.scene();
}
