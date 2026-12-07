// Layout 3: power at the light, light -> Switch 1 (14/2: white taped = always-hot feed, black = switched return) -> Switch 2
import { Scene, sw3, light } from './geom.mjs';
export function lightEndLight(S, twoGrounds) {
  // feed from the right edge into the light's right side: white 140 (top), ground 148, black 156
  S.cable('c1', ['white', 'ground', 'black'], [[1280, 148], [760, 148]], 'From breaker (15 A)', ['end', 1268, 130]);
  S.wire('c1', 'white', [], [[664, 140], [664, 132]]);
  if (twoGrounds) { // a second cable ground arrives from the right: splice it with the feed ground first
    S.wire('c1', 'ground', [], [[684, 148], [684, 170]]);
    S.nut(684, 170, '', null, 1); S.extra('ground', [[684, 170], [640, 170]], 1);
  } else S.wire('c1', 'ground', [], [[648, 148], [648, 170], [640, 170]]);
  S.wire('c1', 'black', [], [[700, 156], [700, 184]]);
  S.nut(700, 184, 'line', ['start', 712, 188]);
  S.nut(640, 170, '', null, 1); S.extra('ground', [[640, 170], [640, 132]], 1); S.gscrew(640, 132);
}
export default function () {
  const S = new Scene('two-lightEnd');
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(light());
  lightEndLight(S);
  // light -> S1 14/2: at light 592 B, 600 G, 608 Wt ; at S1 224 B, 232 G, 240 Wt (COM)
  S.cable('c2', ['black', 'ground', 'wt'], [[600, 240], [600, 300], [232, 300], [232, 380]], '14/2 to Switch 1', ['middle', 416, 284]);
  S.wire('c2', 'black', [[616, 132], [616, 160], [592, 160]], [[224, 420], [176, 420], [176, 462]]);
  S.wire('c2', 'ground', [[640, 170], [600, 170]], [[232, 430], [184, 430], [184, 540]]);
  S.wire('c2', 'wt', [[700, 184], [608, 184]], [[240, 480]]);
  // S1 -> S2 14/3 under: S1 176 B,184 G,192 R,200 Wt -> S2 1104 B,1096 G,1088 R,1080 Wt
  S.cable('c3', ['black', 'ground', 'red', 'wt'], [[188, 700], [188, 768], [1092, 768], [1092, 700]], '14/3', ['middle', 640, 804]);
  S.wire('c3', 'black', [[176, 462]], [[1104, 450], [1040, 450], [1040, 480]]);
  S.wire('c3', 'ground', [[184, 540]], [[1096, 540]]);
  S.wire('c3', 'red', [[224, 600], [224, 624], [192, 624]], [[1088, 624], [1056, 624], [1056, 600]]);
  S.wire('c3', 'wt', [[256, 600], [256, 640], [200, 640]], [[1080, 640], [1024, 640], [1024, 600]]);
  S.nut(176, 462, 'SW hot', ['start', 190, 466]);
  S.nut(184, 540, '', null, 1); S.extra('ground', [[184, 540], [208, 540]], 1); S.gscrew(208, 540);
  S.extra('ground', [[1096, 540], [1072, 540]], 1); S.gscrew(1072, 540);
  return S.scene();
}
