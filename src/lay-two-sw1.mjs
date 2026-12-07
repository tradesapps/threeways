// Layout 1: power at Switch 1, light after Switch 2
import { Scene, sw3, light } from './geom.mjs';
export default function () {
  const S = new Scene('two-sw1');
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(light());
  // feed 14/2 from the left edge into S1 top: white 224, ground 232, black 240 (COM)
  S.cable('c1', ['white', 'ground', 'black'], [[0, 292], [232, 292], [232, 380]], 'From breaker (15 A)', ['start', 12, 274]);
  S.wire('c1', 'black', [], [[240, 480]]);
  S.wire('c1', 'white', [], [[224, 430], [176, 430], [176, 462]]);
  S.wire('c1', 'ground', [], [[232, 440], [184, 440], [184, 540]]);
  // 14/3 under the boxes: S1 lanes 176 W,184 G,192 R,200 B -> S2 1104 W,1096 G,1088 R,1080 B
  S.cable('c2', ['white', 'ground', 'red', 'black'], [[188, 700], [188, 768], [1092, 768], [1092, 700]], '14/3', ['middle', 640, 804]);
  S.wire('c2', 'white', [[176, 462]], [[1104, 462]]);
  S.wire('c2', 'ground', [[184, 540]], [[1096, 540]]);
  S.wire('c2', 'red', [[224, 600], [224, 624], [192, 624]], [[1088, 624], [1056, 624], [1056, 600]]);
  S.wire('c2', 'black', [[256, 600], [256, 640], [200, 640]], [[1080, 640], [1024, 640], [1024, 600]]);
  // 14/2 from S2 top to the light: S2 black 1040 (COM), ground 1048, white 1056 -> light black 632, ground 640, white 648
  S.cable('c3', ['white', 'ground', 'black'], [[1048, 380], [1048, 300], [640, 300], [640, 240]], '14/2 to light', ['middle', 844, 284]);
  S.wire('c3', 'black', [[1040, 480]], [[632, 190], [616, 190], [616, 132]]);
  S.wire('c3', 'white', [[1104, 462], [1104, 430], [1056, 430]], [[648, 180], [664, 180], [664, 132]]);
  S.wire('c3', 'ground', [[1096, 540], [1096, 440], [1048, 440]], [[640, 132]]);
  // nuts, grounds
  S.nut(176, 462, 'neutrals', ['start', 190, 466]); S.nut(1104, 462, 'neutrals', ['end', 1090, 466]);
  S.nut(184, 540, '', null, 1); S.nut(1096, 540, '', null, 1);
  S.extra('ground', [[184, 540], [208, 540]], 1); S.gscrew(208, 540);
  S.extra('ground', [[1096, 540], [1072, 540]], 1); S.gscrew(1072, 540);
  S.gscrew(640, 132);
  return S.scene();
}
