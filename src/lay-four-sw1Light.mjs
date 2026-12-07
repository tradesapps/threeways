// Layout 8: power and light at Switch 1, 4-way between. 'now' adds 14/2 neutral cables S1->F->S2.
import { Scene, sw3, sw4, lightNL } from './geom.mjs';
import { s1Light, S1_14_3, s1Now } from './lay-two-sw1Light.mjs';
export default function (era = 'now') {
  const S = new Scene('four-sw1Light-' + era);
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw4('F', '4-way', '')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(lightNL());
  s1Light(S, era);
  // S1 -> 4-way 14/3 under, arrives at F bottom-right: 672 black, 680 ground, 688 wt, 696 red
  S.cable('c3', ['red', 'wt', 'ground', 'black'], [[268, 700], [268, 776], [684, 776], [684, 700]], '14/3', ['middle', 476, 806]);
  S.wire('c3', 'red', S1_14_3.red, [[696, 520], [672, 520]]);
  S.wire('c3', 'wt', S1_14_3.wt, [[688, 560], [672, 560]]);
  S.wire('c3', 'ground', S1_14_3.ground, [[680, 630], [640, 630]]);
  S.wire('c3', 'black', S1_14_3.black, [[672, 650], [640, 650]]);
  // 4-way -> S2 14/3 over the top channel: F top 588 B, 596 G, 604 red, 612 wt -> S2 1040 B, 1032 G, 1024 red, 1016 wt
  S.cable('c5', ['wt', 'red', 'ground', 'black'], [[600, 380], [600, 352], [1028, 352], [1028, 380]], '14/3', ['middle', 820, 336]);
  S.wire('c5', 'black', [[640, 650], [568, 650], [568, 400], [588, 400]], [[1040, 480]]);
  S.wire('c5', 'ground', [[640, 630], [576, 630], [576, 410], [596, 410]], [[1032, 460], [1016, 460], [1016, 480]]);
  S.wire('c5', 'red', [[608, 560], [584, 560], [584, 420], [604, 420]], [[1024, 440], [992, 440], [992, 630], [1024, 630], [1024, 600]]);
  S.wire('c5', 'wt', [[608, 520], [592, 520], [592, 430], [612, 430]], [[1016, 430], [984, 430], [984, 650], [1056, 650], [1056, 600]]);
  S.nut(640, 650, 'SW hot through', ['middle', 640, 674]);
  S.nut(640, 630, '', null, 1); S.extra('ground', [[640, 630], [640, 612]], 1); S.gscrew(640, 612); S.gscrew(1016, 480);
  if (era === 'now') {
    // 14/2 S1 -> F (inner, under): F 632 white, 640 spare, 648 ground
    S.cable('c4', ['ground', 'spare', 'white'], [[304, 700], [304, 740], [640, 740], [640, 700]], '14/2', ['middle', 476, 728]);
    s1Now(S, 'c4', { white: [[632, 688]], spare: [[640, 692]], ground: [[648, 668], [656, 668], [656, 630], [640, 630]] });
    S.cap(640, 692, '', null);
    // 14/2 F -> S2 (deep, under): F 664 white, 672 spare... 
    S.cable('c6', ['white', 'spare', 'ground'], [[672, 700], [672, 830], [976, 830], [976, 700]], '14/2 (neutral for Switch 2)', ['middle', 824, 852]);
    S.wire('c6', 'white', [[632, 688], [664, 688]], [[984, 676]]);
    S.wire('c6', 'spare', [[672, 692]], [[976, 660]]);
    S.wire('c6', 'ground', [[640, 630], [680, 630], [680, 690]], [[968, 600], [968, 588], [1000, 588]]);
    S.nut(632, 688, 'N through', ['end', 624, 690]); S.cap(672, 692, '', null);
    S.cap(984, 676, 'N, capped', ['end', 960, 668]); S.cap(976, 660, 'spare', ['end', 962, 648]);
  }
  return S.scene();
}
