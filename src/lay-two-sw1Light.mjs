// Layout 7: power and light both at Switch 1. era 'now' = 14/3 + 14/2 to Switch 2, 'old' = single 14/3
import { Scene, sw3, lightNL } from './geom.mjs';
export function s1Light(S, era) {
  // feed from the left edge: S1 top 240 black (COM), 248 ground, 256 white
  S.cable('c1', ['black', 'ground', 'white'], [[0, 292], [248, 292], [248, 380]], 'From breaker (15 A)', ['start', 12, 274]);
  S.wire('c1', 'black', [], [[240, 480]]);
  S.wire('c1', 'white', [], [[256, 420], [268, 420]]);
  S.wire('c1', 'ground', [], [[248, 460], [288, 460]]);
  // S1 -> light 14/2: S1 280 white, 288 ground, 296 black ; light 592 W, 600 G, 608 B (holder N left, hot right)
  S.cable('c2', ['black', 'ground', 'white'], [[288, 380], [288, 316], [600, 316], [600, 240]], '14/2 to light', ['middle', 444, 300]);
  S.wire('c2', 'white', [[268, 420], [280, 420]], [[592, 150], [616, 150], [616, 132]]);
  S.wire('c2', 'ground', [[288, 460]], [[600, 160], [640, 160], [640, 132]]);
  S.wire('c2', 'black', [[296, 660]], [[608, 170], [664, 170], [664, 132]]);
  S.nut(268, 420, 'neutrals', ['end', 234, 424]); S.nut(296, 660, 'SW hot', ['start', 304, 652]);
  S.nut(288, 460, '', null, 1); S.extra('ground', [[288, 460], [288, 540]], 1); S.nut(288, 540, '', null, 1);
  S.extra('ground', [[288, 540], [272, 540]], 1); S.gscrew(272, 540); S.gscrew(640, 132);
}
// S1 bottom: 14/3 256 red (T1), 264 wt (T2), 272 ground, 280 black (SW hot)
export const S1_14_3 = { red: [[224, 600], [224, 650], [256, 650]], wt: [[256, 600], [256, 630], [264, 630]], ground: [[288, 540], [288, 612], [272, 612]], black: [[296, 660], [280, 660]] };
export function s1Now(S, id, to, cap) { // 14/2 neutral cable, S1 lanes 296 ground, 304 spare, 312 white
  S.wire(id, 'white', [[268, 420], [268, 432], [312, 432]], to.white);
  S.wire(id, 'spare', [[304, 684]], to.spare);
  S.wire(id, 'ground', [[288, 612], [288, 680], [296, 680]], to.ground);
  S.cap(304, 684, 'spare', ['start', 312, 694]);
}
export default function (era = 'now') {
  const S = new Scene('two-sw1Light-' + era);
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(lightNL());
  s1Light(S, era);
  // S1 -> S2 14/3 (outer): S2 992 black, 1000 ground, 1008 wt, 1016 red
  S.cable('c3', ['red', 'wt', 'ground', 'black'], [[268, 700], [268, 776], [1004, 776], [1004, 700]], '14/3', ['middle', 640, 806]);
  S.wire('c3', 'red', S1_14_3.red, [[1016, 650], [1056, 650], [1056, 600]]);
  S.wire('c3', 'wt', S1_14_3.wt, [[1008, 630], [1024, 630], [1024, 600]]);
  S.wire('c3', 'ground', S1_14_3.ground, [[1000, 580]]);
  S.wire('c3', 'black', S1_14_3.black, [[992, 450], [1040, 450], [1040, 480]]);
  S.nut(1000, 580, '', null, 1); S.extra('ground', [[1000, 580], [1000, 540], [1008, 540]], 1); S.gscrew(1008, 540);
  if (era === 'now') {
    S.cable('c4', ['ground', 'spare', 'white'], [[304, 700], [304, 740], [976, 740], [976, 700]], '14/2 (neutral for Switch 2)', ['middle', 640, 728]);
    s1Now(S, 'c4', { white: [[968, 676]], spare: [[976, 660]], ground: [[984, 600], [1000, 600], [1000, 580]] });
    S.cap(968, 676, 'N, capped', ['end', 960, 668]); S.cap(976, 660, 'spare', ['end', 962, 648]);
  }
  return S.scene();
}
