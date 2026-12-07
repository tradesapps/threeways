// Layout 6: power at the light, light -> Switch 1 -> 4-way -> Switch 2
import { Scene, sw3, sw4, light } from './geom.mjs';
import { lightEndLight } from './lay-two-lightEnd.mjs';
export default function () {
  const S = new Scene('four-lightEnd');
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw4('F', '4-way', '')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(light());
  lightEndLight(S);
  S.cable('c2', ['black', 'ground', 'wt'], [[600, 240], [600, 300], [232, 300], [232, 380]], '14/2 to Switch 1', ['middle', 416, 284]);
  S.wire('c2', 'black', [[616, 132], [616, 160], [592, 160]], [[224, 420], [176, 420], [176, 462]]);
  S.wire('c2', 'ground', [[640, 170], [600, 170]], [[232, 430], [184, 430], [184, 540]]);
  S.wire('c2', 'wt', [[700, 184], [608, 184]], [[240, 480]]);
  // S1 -> F: S1 176 B,184 G,192 R,200 Wt -> F 608 B,600 G,592 R,584 Wt
  S.cable('c3', ['black', 'ground', 'red', 'wt'], [[188, 700], [188, 768], [596, 768], [596, 700]], '14/3', ['middle', 392, 804]);
  S.wire('c3', 'black', [[176, 462]], [[608, 680], [640, 680]]);
  S.wire('c3', 'ground', [[184, 540]], [[600, 660], [640, 660]]);
  S.wire('c3', 'red', [[224, 600], [224, 624], [192, 624]], [[592, 560], [608, 560]]);
  S.wire('c3', 'wt', [[256, 600], [256, 640], [200, 640]], [[584, 520], [608, 520]]);
  // F -> S2: F 672 B,680 G,688 R,696 Wt -> S2 1104 B,1096 G,1088 R,1080 Wt
  S.cable('c4', ['black', 'ground', 'red', 'wt'], [[684, 700], [684, 768], [1092, 768], [1092, 700]], '14/3', ['middle', 888, 804]);
  S.wire('c4', 'black', [[640, 680], [672, 680]], [[1104, 450], [1040, 450], [1040, 480]]);
  S.wire('c4', 'ground', [[640, 660], [680, 660]], [[1096, 540]]);
  S.wire('c4', 'red', [[672, 560], [688, 560]], [[1088, 624], [1056, 624], [1056, 600]]);
  S.wire('c4', 'wt', [[672, 520], [696, 520]], [[1080, 640], [1024, 640], [1024, 600]]);
  S.nut(176, 462, 'SW hot', ['start', 190, 466]); S.nut(640, 680, 'SW hot through', ['middle', 640, 698]);
  S.nut(184, 540, '', null, 1); S.extra('ground', [[184, 540], [208, 540]], 1); S.gscrew(208, 540);
  S.extra('ground', [[1096, 540], [1072, 540]], 1); S.gscrew(1072, 540);
  S.nut(640, 660, '', null, 1); S.extra('ground', [[640, 660], [640, 612]], 1); S.gscrew(640, 612);
  return S.scene();
}
