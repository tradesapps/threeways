// Layout 2: power at the light, light between the switches (14/3 to each switch)
import { Scene, sw3, light } from './geom.mjs';
import { lightEndLight } from './lay-two-lightEnd.mjs';
// light side of the hot cable (left, lanes 588 B,596 G,604 red,612 wt) and the line cable (right, 668 wt,676 red,684 G,692 B)
export const L_HOT = { black: [[616, 132], [616, 160], [588, 160]], ground: [[640, 170], [596, 170]], red: [[640, 190], [604, 190]], wt: [[640, 214], [612, 214]] };
export const L_LINE = { wt: [[668, 214], [640, 214]], red: [[676, 190], [640, 190]], ground: [[684, 170], [640, 170]], black: [[692, 184], [700, 184]] };
export function lightMidNuts(S) { S.nut(640, 190, '', null); S.nut(640, 214, 'travelers', ['start', 712, 218]); }
export default function () {
  const S = new Scene('two-lightMid');
  S.addEl(sw3('S1', 'Switch 1', '3-way')); S.addEl(sw3('S2', 'Switch 2', '3-way')); S.addEl(light());
  lightEndLight(S, true);
  S.cable('c2', ['black', 'ground', 'red', 'wt'], [[600, 240], [600, 300], [252, 300], [252, 380]], '14/3 to Switch 1', ['middle', 426, 282]);
  S.wire('c2', 'black', L_HOT.black, [[240, 480]]);
  S.wire('c2', 'ground', L_HOT.ground, [[248, 460], [264, 460], [264, 480]]);
  S.wire('c2', 'red', L_HOT.red, [[256, 440], [288, 440], [288, 630], [256, 630], [256, 600]]);
  S.wire('c2', 'wt', L_HOT.wt, [[264, 430], [296, 430], [296, 650], [224, 650], [224, 600]]);
  S.cable('c3', ['wt', 'red', 'ground', 'black'], [[680, 240], [680, 300], [1028, 300], [1028, 380]], '14/3 to Switch 2', ['middle', 854, 282]);
  S.wire('c3', 'black', [[700, 184], [692, 184]], [[1040, 480]]);
  S.wire('c3', 'ground', [[684, 170]], [[1032, 460], [1016, 460], [1016, 480]]);
  S.wire('c3', 'red', [[640, 190], [676, 190]], [[1024, 440], [992, 440], [992, 630], [1024, 630], [1024, 600]]);
  S.wire('c3', 'wt', [[640, 214], [668, 214]], [[1016, 430], [984, 430], [984, 650], [1056, 650], [1056, 600]]);
  lightMidNuts(S);
  S.gscrew(264, 480); S.gscrew(1016, 480);
  return S.scene();
}
