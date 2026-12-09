import {
  Page,
  Section,
  Text,
  Callout,
  Steps,
  Table,
  BulletList,
  Toggle,
  Properties,
  useState,
  useMemo,
  useGrokTheme,
  type GrokTheme,
  type ReactNode,
} from "grok/canvas";

type Switches = "two" | "four";
type PowerAt = "sw1" | "sw1Light" | "lightMid" | "lightEnd";
type Era = "now" | "old";
type WireKind = "black" | "white" | "red" | "ground" | "whiteHot";
type LabelPos = [string, number, number];

type SceneEl = { t: string; x: number; y: number; w: number; h: number; title: string; sub: string; ts: string; oct: number; flip?: number };
type SceneScrew = { x: number; y: number; k: string; l: string; lx?: number; ly?: number; la?: string; g: number };
type SceneSheath = { d: string; w: number; d0: string; w0: number; cls: number; label: string; lab: LabelPos };
type SceneWire = { k: string; d: string; g: number; tp: [number, number, number][] };
type SceneNut = { x: number; y: number; l: string; g: number; lp: LabelPos | null };
type Scene = {
  h: number;
  els: SceneEl[];
  screws: SceneScrew[];
  sheaths: SceneSheath[];
  wires: SceneWire[];
  nuts: SceneNut[];
  caps: SceneNut[];
};

type LayoutInfo = {
  title: string;
  order: string;
  steps: { title: string; detail: string }[];
  cables: string[][];
  satisfies404: boolean;
  remark: string;
};

const BOX_FILL = "#A8D4EB";
const BOX_STROKE = "#2E6A8C";
const BOX_INK = "#143044";
const BOX_INK_MUTED = "#2C5570";
const NUT_FILL = "#F3EEE6";
const NUT_STROKE = "#4A4A4A";
const PANEL_FILL = "#D9DDE2";
const PANEL_STROKE = "#6B7480";

function RadioGroup<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const theme = useGrokTheme();
  return (
    <div>
      <div
        style={{
          fontFamily: theme.font.family,
          fontSize: theme.font.label.fontSize,
          color: theme.text.secondary,
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        {options.map((opt) => (
          <label
            key={opt.value}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: theme.font.family,
              fontSize: theme.font.body2.fontSize,
              color: theme.text.primary,
              cursor: "pointer",
            }}
          >
            <input
              type="radio"
              name={name}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              style={{ accentColor: theme.fill.primary, width: 16, height: 16, margin: 0, flexShrink: 0 }}
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}

function paint(theme: GrokTheme, kind: string): { stroke: string; outline: string } {
  const dark = theme.kind === "dark";
  if (kind === "black") {
    return { stroke: dark ? "#5C5C5C" : "#171717", outline: dark ? "#EDEDED" : "#7A7A7A" };
  }
  if (kind === "white" || kind === "whiteHot") {
    return { stroke: dark ? "#D9D9D9" : "#F2F2F2", outline: dark ? "#8A8A8A" : "#4A4A4A" };
  }
  if (kind === "red") {
    return { stroke: dark ? "#F07878" : "#C62828", outline: dark ? "#3A1010" : "#5B1010" };
  }
  return { stroke: dark ? "#62C26C" : "#2E7D32", outline: dark ? "#143318" : "#1B4D1F" };
}

function screwPaint(theme: GrokTheme, k: string): { fill: string; outline: string; slot: string } {
  const dark = theme.kind === "dark";
  const outline = k === "common" ? (dark ? "#EDEDED" : "#6A6A6A") : dark ? "#1A1A1A" : "#3A3A3A";
  if (k === "brass") return { fill: dark ? "#E0B85A" : "#C49A3C", outline, slot: "#1A1A1A" };
  if (k === "green") return { fill: dark ? "#5FBF6A" : "#2E7D32", outline, slot: "#1A1A1A" };
  if (k === "silver") return { fill: dark ? "#D5D9DE" : "#C5CAD0", outline, slot: "#3A3A3A" };
  return { fill: dark ? "#2C2C2C" : "#1A1A1A", outline, slot: dark ? "#EEEEEE" : "#F0F0F0" };
}

function octPath(x: number, y: number, w: number, h: number, c: number): string {
  return `M${x + c} ${y}L${x + w - c} ${y}L${x + w} ${y + c}L${x + w} ${y + h - c}L${x + w - c} ${y + h}L${x + c} ${y + h}L${x} ${y + h - c}L${x} ${y + c}Z`;
}

function ConductorPath({ w, theme }: { w: SceneWire; theme: GrokTheme }) {
  const { stroke, outline } = paint(theme, w.k);
  const dark = theme.kind === "dark";
  return (
    <g>
      <path d={w.d} fill="none" stroke={outline} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={w.d}
        fill="none"
        stroke={stroke}
        strokeWidth={2.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={w.k === "ground" ? "5 3.5" : undefined}
      />
      {w.tp.map((p, i) => (
        <rect
          key={i}
          x={p[2] === 1 ? p[0] - 6 : p[0] - 2.5}
          y={p[2] === 1 ? p[1] - 2.5 : p[1] - 6}
          width={p[2] === 1 ? 12 : 5}
          height={p[2] === 1 ? 5 : 12}
          fill={dark ? "#F07878" : "#C62828"}
          stroke={dark ? "#3A1010" : "#5B1010"}
          strokeWidth={0.7}
        />
      ))}
    </g>
  );
}

function NutMark({ n, theme }: { n: SceneNut; theme: GrokTheme }) {
  return (
    <g>
      <polygon
        points={`${n.x},${n.y - 9} ${n.x + 6.5},${n.y + 1.5} ${n.x + 4.5},${n.y + 8} ${n.x - 4.5},${n.y + 8} ${n.x - 6.5},${n.y + 1.5}`}
        fill={NUT_FILL}
        stroke={NUT_STROKE}
        strokeWidth={1.2}
      />
      {n.lp && n.l ? (
        <text
          x={n.lp[1]}
          y={n.lp[2]}
          textAnchor={n.lp[0] as "start" | "middle" | "end"}
          fill={BOX_INK_MUTED}
          fontFamily={theme.font.family}
          fontSize={10}
        >
          {n.l}
        </text>
      ) : null}
    </g>
  );
}

function ElementFrame({ e, theme }: { e: SceneEl; theme: GrokTheme }) {
  const cx = e.x + e.w / 2;
  const isLight = e.t === "light";
  return (
    <g>
      {isLight ? (
        <path d={octPath(e.x, e.y, e.w, e.h, e.oct)} fill={BOX_FILL} stroke={BOX_STROKE} strokeWidth={1.75} />
      ) : (
        <rect x={e.x} y={e.y} width={e.w} height={e.h} rx={10} fill={BOX_FILL} stroke={BOX_STROKE} strokeWidth={1.75} />
      )}
      {isLight ? (
        <g>
          <text x={cx} y={e.y + 22} textAnchor="middle" fill={BOX_INK} fontFamily={theme.font.family} fontSize={15} fontWeight={600}>
            {e.title}
          </text>
          <text x={cx} y={e.y + 38} textAnchor="middle" fill={BOX_INK_MUTED} fontFamily={theme.font.family} fontSize={11}>
            {e.sub}
          </text>
          <text x={cx} y={e.y + 80} textAnchor="middle" fontSize={34}>
            💡
          </text>
          <rect x={cx - 50} y={e.y + 86} width={100} height={26} rx={3} fill="#E8E8E8" stroke="#4A5560" strokeWidth={1.2} />
        </g>
      ) : (
        <g>
          <rect x={cx - 32} y={e.y + 100} width={64} height={120} rx={4} fill="#E8E8E8" stroke="#4A5560" strokeWidth={1.2} />
          <text x={cx} y={e.y + 154} textAnchor="middle" fill={BOX_INK} fontFamily={theme.font.family} fontSize={12} fontWeight={600}>
            {e.title}
          </text>
          <text x={cx} y={e.y + 168} textAnchor="middle" fill={BOX_INK_MUTED} fontFamily={theme.font.family} fontSize={10}>
            {e.sub}
          </text>
        </g>
      )}
    </g>
  );
}

function LegendSwatch({
  x,
  y,
  kind,
  label,
  theme,
  taped,
}: {
  x: number;
  y: number;
  kind: WireKind;
  label: string;
  theme: GrokTheme;
  taped?: boolean;
}) {
  const w: SceneWire = { k: kind, d: `M${x} ${y}L${x + 28} ${y}`, g: 0, tp: taped ? [[x + 14, y, 0]] : [] };
  return (
    <g>
      <ConductorPath w={w} theme={theme} />
      <text x={x + 36} y={y + 4} fill={theme.text.secondary} fontFamily={theme.font.family} fontSize={11}>
        {label}
      </text>
    </g>
  );
}

function LegendDot({ x, y, k, label, theme }: { x: number; y: number; k: string; label: string; theme: GrokTheme }) {
  const sp = screwPaint(theme, k);
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={sp.fill} stroke={sp.outline} strokeWidth={1.3} />
      <text x={x + 12} y={y + 4} fill={theme.text.secondary} fontFamily={theme.font.family} fontSize={11}>
        {label}
      </text>
    </g>
  );
}

function Diagram({ scene, showGrounds }: { scene: Scene; showGrounds: boolean }) {
  const theme = useGrokTheme();
  const dark = theme.kind === "dark";
  const jacketFill = dark ? "#D8D2C6" : "#EFE8DC";
  const jacketStroke = dark ? "#8A8274" : "#8A8070";
  const ly = scene.h - 104;
  return (
    <svg width="100%" viewBox={`0 0 1280 ${scene.h}`} role="img" aria-label="Switch wiring diagram" style={{ display: "block" }}>
      <title>Switch wiring diagram</title>
      {scene.els.map((e, i) => (
        <ElementFrame key={i} e={e} theme={theme} />
      ))}
      {scene.sheaths.map((s, i) => (
        <g key={i}>
          <path d={showGrounds ? s.d : s.d0} fill="none" stroke={jacketStroke} strokeWidth={(showGrounds ? s.w : s.w0) + 2} strokeLinejoin="miter" />
          <path d={showGrounds ? s.d : s.d0} fill="none" stroke={jacketFill} strokeWidth={showGrounds ? s.w : s.w0} strokeLinejoin="miter" />
          {s.label ? (
            <text
              x={s.lab[1]}
              y={s.lab[2]}
              textAnchor={s.lab[0] as "start" | "middle" | "end"}
              fill={theme.text.secondary}
              fontFamily={theme.font.family}
              fontSize={12}
              fontWeight={theme.weight.medium}
            >
              {s.label}
            </text>
          ) : null}
        </g>
      ))}
      {scene.wires
        .filter((w) => showGrounds || !w.g)
        .map((w, i) => (
          <ConductorPath key={i} w={w} theme={theme} />
        ))}
      {scene.screws
        .filter((s) => showGrounds || !s.g)
        .map((s, i) => {
          const sp = screwPaint(theme, s.k);
          return (
            <g key={i}>
              <circle cx={s.x} cy={s.y} r={6.5} fill={sp.fill} stroke={sp.outline} strokeWidth={1.3} />
              {s.l ? (
                <text
                  x={s.lx}
                  y={s.ly}
                  textAnchor={(s.la ?? "middle") as "start" | "middle" | "end"}
                  fill={BOX_INK_MUTED}
                  fontFamily={theme.font.family}
                  fontSize={9.5}
                >
                  {s.l}
                </text>
              ) : null}
            </g>
          );
        })}
      {scene.nuts
        .filter((n) => showGrounds || !n.g)
        .map((n, i) => (
          <NutMark key={i} n={n} theme={theme} />
        ))}
      {scene.caps.map((n, i) => (
        <NutMark key={i} n={n} theme={theme} />
      ))}
      <LegendSwatch x={40} y={ly} kind="black" label="Black (hot, or switched return)" theme={theme} />
      <LegendSwatch x={290} y={ly} kind="white" label="White (neutral)" theme={theme} />
      <LegendSwatch x={450} y={ly} kind="red" label="Red (traveler)" theme={theme} />
      <LegendSwatch x={610} y={ly} kind="whiteHot" label="White re-marked with red tape (supply or traveler)" theme={theme} taped />
      {showGrounds ? <LegendSwatch x={960} y={ly} kind="ground" label="Bare ground (EGC)" theme={theme} /> : null}
      <LegendDot x={44} y={ly + 28} k="common" label="Common (dark screw)" theme={theme} />
      <LegendDot x={240} y={ly + 28} k="brass" label="Traveler, or lamp hot (brass)" theme={theme} />
      <LegendDot x={490} y={ly + 28} k="silver" label="Lamp neutral (silver)" theme={theme} />
      <g>
        <polygon points={`${680},${ly + 20} ${686.5},${ly + 30} ${684.5},${ly + 36} ${675.5},${ly + 36} ${673.5},${ly + 30}`} fill={NUT_FILL} stroke={NUT_STROKE} strokeWidth={1} />
        <text x={694} y={ly + 32} fill={theme.text.secondary} fontFamily={theme.font.family} fontSize={11}>
          Wire nut (splice or cap)
        </text>
      </g>
      <g>
        <rect x={880} y={ly + 22} width={28} height={12} rx={3} fill={jacketFill} stroke={jacketStroke} strokeWidth={1} />
        <text x={916} y={ly + 32} fill={theme.text.secondary} fontFamily={theme.font.family} fontSize={11}>
          NM cable jacket (conductors run together)
        </text>
      </g>
    </svg>
  );
}

const AWG =
  "Shown as 14 AWG for a 15-amp lighting circuit. Use 12 AWG (12/2 or 12/3) on a 20-amp circuit.";
const SCENES: Record<string, Scene> = {"two-sw1":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"brass","l":"hot","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"silver","l":"N","lx":664,"ly":122,"la":"middle","g":0},{"x":208,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1072,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M0 292L232 292L232 380","w":30,"d0":"M0 292L232 292L232 380","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["start",12,274]},{"d":"M188 700L188 768L1092 768L1092 700","w":38,"d0":"M188 700L188 768L1092 768L1092 700","w0":38,"cls":0,"label":"14/3","lab":["middle",640,804]},{"d":"M1048 380L1048 300L640 300L640 240","w":30,"d0":"M1048 380L1048 300L640 300L640 240","w0":30,"cls":0,"label":"14/2 to light","lab":["middle",844,284]}],"wires":[{"k":"black","d":"M0 284L240 284L240 480","g":0,"tp":[]},{"k":"white","d":"M0 300L224 300L224 430L176 430L176 462","g":0,"tp":[]},{"k":"ground","d":"M0 292L232 292L232 440L184 440L184 540","g":1,"tp":[]},{"k":"white","d":"M176 462L176 780L1104 780L1104 462","g":0,"tp":[]},{"k":"ground","d":"M184 540L184 772L1096 772L1096 540","g":1,"tp":[]},{"k":"red","d":"M224 600L224 624L192 624L192 764L1088 764L1088 624L1056 624L1056 600","g":0,"tp":[]},{"k":"black","d":"M256 600L256 640L200 640L200 756L1080 756L1080 640L1024 640L1024 600","g":0,"tp":[]},{"k":"black","d":"M1040 480L1040 308L632 308L632 190L616 190L616 132","g":0,"tp":[]},{"k":"white","d":"M1104 462L1104 430L1056 430L1056 292L648 292L648 180L664 180L664 132","g":0,"tp":[]},{"k":"ground","d":"M1096 540L1096 440L1048 440L1048 300L640 300L640 132","g":1,"tp":[]},{"k":"ground","d":"M184 540L208 540","g":1,"tp":[]},{"k":"ground","d":"M1096 540L1072 540","g":1,"tp":[]}],"nuts":[{"x":176,"y":462,"l":"neutrals","g":0,"lp":["start",190,466]},{"x":1104,"y":462,"l":"neutrals","g":0,"lp":["end",1090,466]},{"x":184,"y":540,"l":"","g":1,"lp":null},{"x":1096,"y":540,"l":"","g":1,"lp":null}],"caps":[]},"two-lightMid":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"brass","l":"hot","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"silver","l":"N","lx":664,"ly":122,"la":"middle","g":0},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":264,"y":480,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1016,"y":480,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M1280 148L760 148","w":30,"d0":"M1280 148L760 148","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["end",1268,130]},{"d":"M600 240L600 300L252 300L252 380","w":38,"d0":"M600 240L600 300L252 300L252 380","w0":38,"cls":0,"label":"14/3 to Switch 1","lab":["middle",426,282]},{"d":"M680 240L680 300L1028 300L1028 380","w":38,"d0":"M680 240L680 300L1028 300L1028 380","w0":38,"cls":0,"label":"14/3 to Switch 2","lab":["middle",854,282]}],"wires":[{"k":"white","d":"M1280 140L664 140L664 132","g":0,"tp":[]},{"k":"ground","d":"M1280 148L684 148L684 170","g":1,"tp":[]},{"k":"ground","d":"M684 170L640 170","g":1,"tp":[]},{"k":"black","d":"M1280 156L700 156L700 184","g":0,"tp":[]},{"k":"ground","d":"M640 170L640 132","g":1,"tp":[]},{"k":"black","d":"M616 132L616 160L588 160L588 288L240 288L240 480","g":0,"tp":[]},{"k":"ground","d":"M640 170L596 170L596 296L248 296L248 460L264 460L264 480","g":1,"tp":[]},{"k":"red","d":"M640 190L604 190L604 304L256 304L256 440L288 440L288 630L256 630L256 600","g":0,"tp":[]},{"k":"whiteHot","d":"M640 214L612 214L612 312L264 312L264 430L296 430L296 650L224 650L224 600","g":0,"tp":[[612,226,1],[612,216,1],[264,394,1],[264,404,1]]},{"k":"black","d":"M700 184L692 184L692 288L1040 288L1040 480","g":0,"tp":[]},{"k":"ground","d":"M684 170L684 296L1032 296L1032 460L1016 460L1016 480","g":1,"tp":[]},{"k":"red","d":"M640 190L676 190L676 304L1024 304L1024 440L992 440L992 630L1024 630L1024 600","g":0,"tp":[]},{"k":"whiteHot","d":"M640 214L668 214L668 312L1016 312L1016 430L984 430L984 650L1056 650L1056 600","g":0,"tp":[[668,226,1],[668,216,1],[1016,394,1],[1016,404,1]]}],"nuts":[{"x":684,"y":170,"l":"","g":1,"lp":null},{"x":700,"y":184,"l":"line","g":0,"lp":["start",712,188]},{"x":640,"y":170,"l":"","g":1,"lp":null},{"x":640,"y":190,"l":"","g":0,"lp":null},{"x":640,"y":214,"l":"travelers","g":0,"lp":["start",712,218]}],"caps":[]},"two-lightEnd":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"brass","l":"hot","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"silver","l":"N","lx":664,"ly":122,"la":"middle","g":0},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":208,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1072,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M1280 148L760 148","w":30,"d0":"M1280 148L760 148","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["end",1268,130]},{"d":"M600 240L600 300L232 300L232 380","w":30,"d0":"M600 240L600 300L232 300L232 380","w0":30,"cls":0,"label":"14/2 to Switch 1","lab":["middle",416,284]},{"d":"M188 700L188 768L1092 768L1092 700","w":38,"d0":"M188 700L188 768L1092 768L1092 700","w0":38,"cls":0,"label":"14/3","lab":["middle",640,804]}],"wires":[{"k":"white","d":"M1280 140L664 140L664 132","g":0,"tp":[]},{"k":"ground","d":"M1280 148L648 148L648 170L640 170","g":1,"tp":[]},{"k":"black","d":"M1280 156L700 156L700 184","g":0,"tp":[]},{"k":"ground","d":"M640 170L640 132","g":1,"tp":[]},{"k":"black","d":"M616 132L616 160L592 160L592 292L224 292L224 420L176 420L176 462","g":0,"tp":[]},{"k":"ground","d":"M640 170L600 170L600 300L232 300L232 430L184 430L184 540","g":1,"tp":[]},{"k":"whiteHot","d":"M700 184L608 184L608 308L240 308L240 480","g":0,"tp":[[608,226,1],[608,216,1],[240,394,1],[240,404,1]]},{"k":"black","d":"M176 462L176 780L1104 780L1104 450L1040 450L1040 480","g":0,"tp":[]},{"k":"ground","d":"M184 540L184 772L1096 772L1096 540","g":1,"tp":[]},{"k":"red","d":"M224 600L224 624L192 624L192 764L1088 764L1088 624L1056 624L1056 600","g":0,"tp":[]},{"k":"whiteHot","d":"M256 600L256 640L200 640L200 756L1080 756L1080 640L1024 640L1024 600","g":0,"tp":[[200,686,1],[200,676,1],[1080,686,1],[1080,676,1]]},{"k":"ground","d":"M184 540L208 540","g":1,"tp":[]},{"k":"ground","d":"M1096 540L1072 540","g":1,"tp":[]}],"nuts":[{"x":700,"y":184,"l":"line","g":0,"lp":["start",712,188]},{"x":640,"y":170,"l":"","g":1,"lp":null},{"x":176,"y":462,"l":"SW hot","g":0,"lp":["start",190,466]},{"x":184,"y":540,"l":"","g":1,"lp":null}],"caps":[]},"four-sw1":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw4","x":560,"y":380,"w":160,"h":320,"title":"4-way","sub":"","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":608,"y":520,"k":"common","l":"A1","lx":614,"ly":524,"la":"start","g":0},{"x":608,"y":560,"k":"common","l":"A2","lx":614,"ly":564,"la":"start","g":0},{"x":672,"y":520,"k":"brass","l":"B1","lx":666,"ly":524,"la":"end","g":0},{"x":672,"y":560,"k":"brass","l":"B2","lx":666,"ly":564,"la":"end","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"brass","l":"hot","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"silver","l":"N","lx":664,"ly":122,"la":"middle","g":0},{"x":208,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1072,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":612,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M0 292L232 292L232 380","w":30,"d0":"M0 292L232 292L232 380","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["start",12,274]},{"d":"M188 700L188 768L596 768L596 700","w":38,"d0":"M188 700L188 768L596 768L596 700","w0":38,"cls":0,"label":"14/3","lab":["middle",392,804]},{"d":"M684 700L684 768L1092 768L1092 700","w":38,"d0":"M684 700L684 768L1092 768L1092 700","w0":38,"cls":0,"label":"14/3","lab":["middle",888,804]},{"d":"M1048 380L1048 300L640 300L640 240","w":30,"d0":"M1048 380L1048 300L640 300L640 240","w0":30,"cls":0,"label":"14/2 to light","lab":["middle",844,284]}],"wires":[{"k":"black","d":"M0 284L240 284L240 480","g":0,"tp":[]},{"k":"white","d":"M0 300L224 300L224 430L176 430L176 462","g":0,"tp":[]},{"k":"ground","d":"M0 292L232 292L232 440L184 440L184 540","g":1,"tp":[]},{"k":"white","d":"M176 462L176 780L608 780L608 680L640 680","g":0,"tp":[]},{"k":"ground","d":"M184 540L184 772L600 772L600 660L640 660","g":1,"tp":[]},{"k":"red","d":"M224 600L224 624L192 624L192 764L592 764L592 560L608 560","g":0,"tp":[]},{"k":"black","d":"M256 600L256 640L200 640L200 756L584 756L584 520L608 520","g":0,"tp":[]},{"k":"white","d":"M640 680L672 680L672 780L1104 780L1104 462","g":0,"tp":[]},{"k":"ground","d":"M640 660L680 660L680 772L1096 772L1096 540","g":1,"tp":[]},{"k":"red","d":"M672 560L688 560L688 764L1088 764L1088 624L1056 624L1056 600","g":0,"tp":[]},{"k":"black","d":"M672 520L696 520L696 756L1080 756L1080 640L1024 640L1024 600","g":0,"tp":[]},{"k":"black","d":"M1040 480L1040 308L632 308L632 190L616 190L616 132","g":0,"tp":[]},{"k":"white","d":"M1104 462L1104 430L1056 430L1056 292L648 292L648 180L664 180L664 132","g":0,"tp":[]},{"k":"ground","d":"M1096 540L1096 440L1048 440L1048 300L640 300L640 132","g":1,"tp":[]},{"k":"ground","d":"M184 540L208 540","g":1,"tp":[]},{"k":"ground","d":"M1096 540L1072 540","g":1,"tp":[]},{"k":"ground","d":"M640 660L640 612","g":1,"tp":[]}],"nuts":[{"x":176,"y":462,"l":"neutrals","g":0,"lp":["start",190,466]},{"x":1104,"y":462,"l":"neutrals","g":0,"lp":["end",1090,466]},{"x":640,"y":680,"l":"N through","g":0,"lp":["middle",640,698]},{"x":184,"y":540,"l":"","g":1,"lp":null},{"x":1096,"y":540,"l":"","g":1,"lp":null},{"x":640,"y":660,"l":"","g":1,"lp":null}],"caps":[]},"four-lightMid":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw4","x":560,"y":380,"w":160,"h":320,"title":"4-way","sub":"","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":608,"y":520,"k":"common","l":"A1","lx":614,"ly":524,"la":"start","g":0},{"x":608,"y":560,"k":"common","l":"A2","lx":614,"ly":564,"la":"start","g":0},{"x":672,"y":520,"k":"brass","l":"B1","lx":666,"ly":524,"la":"end","g":0},{"x":672,"y":560,"k":"brass","l":"B2","lx":666,"ly":564,"la":"end","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"brass","l":"hot","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"silver","l":"N","lx":664,"ly":122,"la":"middle","g":0},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":612,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":272,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1016,"y":480,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M1280 148L760 148","w":30,"d0":"M1280 148L760 148","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["end",1268,130]},{"d":"M600 240L600 380","w":38,"d0":"M600 240L600 380","w0":38,"cls":0,"label":"14/3","lab":["end",582,330]},{"d":"M292 700L292 768L684 768L684 700","w":38,"d0":"M292 700L292 768L684 768L684 700","w0":38,"cls":0,"label":"14/3","lab":["middle",488,804]},{"d":"M680 240L680 300L1028 300L1028 380","w":38,"d0":"M680 240L680 300L1028 300L1028 380","w0":38,"cls":0,"label":"14/3 to Switch 2","lab":["middle",854,282]}],"wires":[{"k":"white","d":"M1280 140L664 140L664 132","g":0,"tp":[]},{"k":"ground","d":"M1280 148L684 148L684 170","g":1,"tp":[]},{"k":"ground","d":"M684 170L640 170","g":1,"tp":[]},{"k":"black","d":"M1280 156L700 156L700 184","g":0,"tp":[]},{"k":"ground","d":"M640 170L640 132","g":1,"tp":[]},{"k":"black","d":"M616 132L616 160L588 160L588 400L568 400L568 650L640 650","g":0,"tp":[]},{"k":"ground","d":"M640 170L596 170L596 410L576 410L576 630L640 630","g":1,"tp":[]},{"k":"red","d":"M640 190L604 190L604 420L584 420L584 560L608 560","g":0,"tp":[]},{"k":"whiteHot","d":"M640 214L612 214L612 430L592 430L592 520L608 520","g":0,"tp":[[612,226,1],[612,216,1],[612,394,1],[612,404,1]]},{"k":"black","d":"M240 480L240 450L304 450L304 756L672 756L672 650L640 650","g":0,"tp":[]},{"k":"ground","d":"M272 540L296 540L296 764L680 764L680 630L640 630","g":1,"tp":[]},{"k":"red","d":"M256 600L256 630L288 630L288 772L688 772L688 560L672 560","g":0,"tp":[]},{"k":"whiteHot","d":"M224 600L224 650L280 650L280 780L696 780L696 520L672 520","g":0,"tp":[[280,686,1],[280,676,1],[696,686,1],[696,676,1]]},{"k":"black","d":"M700 184L692 184L692 288L1040 288L1040 480","g":0,"tp":[]},{"k":"ground","d":"M684 170L684 296L1032 296L1032 460L1016 460L1016 480","g":1,"tp":[]},{"k":"red","d":"M640 190L676 190L676 304L1024 304L1024 440L992 440L992 630L1024 630L1024 600","g":0,"tp":[]},{"k":"whiteHot","d":"M640 214L668 214L668 312L1016 312L1016 430L984 430L984 650L1056 650L1056 600","g":0,"tp":[[668,226,1],[668,216,1],[1016,394,1],[1016,404,1]]},{"k":"ground","d":"M640 630L640 612","g":1,"tp":[]}],"nuts":[{"x":684,"y":170,"l":"","g":1,"lp":null},{"x":700,"y":184,"l":"line","g":0,"lp":["start",712,188]},{"x":640,"y":170,"l":"","g":1,"lp":null},{"x":640,"y":190,"l":"","g":0,"lp":null},{"x":640,"y":214,"l":"travelers","g":0,"lp":["start",712,218]},{"x":640,"y":650,"l":"SW hot through","g":0,"lp":["middle",640,690]},{"x":640,"y":630,"l":"","g":1,"lp":null}],"caps":[]},"four-lightEnd":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw4","x":560,"y":380,"w":160,"h":320,"title":"4-way","sub":"","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":608,"y":520,"k":"common","l":"A1","lx":614,"ly":524,"la":"start","g":0},{"x":608,"y":560,"k":"common","l":"A2","lx":614,"ly":564,"la":"start","g":0},{"x":672,"y":520,"k":"brass","l":"B1","lx":666,"ly":524,"la":"end","g":0},{"x":672,"y":560,"k":"brass","l":"B2","lx":666,"ly":564,"la":"end","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"brass","l":"hot","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"silver","l":"N","lx":664,"ly":122,"la":"middle","g":0},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":208,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1072,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":612,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M1280 148L760 148","w":30,"d0":"M1280 148L760 148","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["end",1268,130]},{"d":"M600 240L600 300L232 300L232 380","w":30,"d0":"M600 240L600 300L232 300L232 380","w0":30,"cls":0,"label":"14/2 to Switch 1","lab":["middle",416,284]},{"d":"M188 700L188 768L596 768L596 700","w":38,"d0":"M188 700L188 768L596 768L596 700","w0":38,"cls":0,"label":"14/3","lab":["middle",392,804]},{"d":"M684 700L684 768L1092 768L1092 700","w":38,"d0":"M684 700L684 768L1092 768L1092 700","w0":38,"cls":0,"label":"14/3","lab":["middle",888,804]}],"wires":[{"k":"white","d":"M1280 140L664 140L664 132","g":0,"tp":[]},{"k":"ground","d":"M1280 148L648 148L648 170L640 170","g":1,"tp":[]},{"k":"black","d":"M1280 156L700 156L700 184","g":0,"tp":[]},{"k":"ground","d":"M640 170L640 132","g":1,"tp":[]},{"k":"black","d":"M616 132L616 160L592 160L592 292L224 292L224 420L176 420L176 462","g":0,"tp":[]},{"k":"ground","d":"M640 170L600 170L600 300L232 300L232 430L184 430L184 540","g":1,"tp":[]},{"k":"whiteHot","d":"M700 184L608 184L608 308L240 308L240 480","g":0,"tp":[[608,226,1],[608,216,1],[240,394,1],[240,404,1]]},{"k":"black","d":"M176 462L176 780L608 780L608 680L640 680","g":0,"tp":[]},{"k":"ground","d":"M184 540L184 772L600 772L600 660L640 660","g":1,"tp":[]},{"k":"red","d":"M224 600L224 624L192 624L192 764L592 764L592 560L608 560","g":0,"tp":[]},{"k":"whiteHot","d":"M256 600L256 640L200 640L200 756L584 756L584 520L608 520","g":0,"tp":[[200,686,1],[200,676,1],[584,686,1],[584,676,1]]},{"k":"black","d":"M640 680L672 680L672 780L1104 780L1104 450L1040 450L1040 480","g":0,"tp":[]},{"k":"ground","d":"M640 660L680 660L680 772L1096 772L1096 540","g":1,"tp":[]},{"k":"red","d":"M672 560L688 560L688 764L1088 764L1088 624L1056 624L1056 600","g":0,"tp":[]},{"k":"whiteHot","d":"M672 520L696 520L696 756L1080 756L1080 640L1024 640L1024 600","g":0,"tp":[[696,686,1],[696,676,1],[1080,686,1],[1080,676,1]]},{"k":"ground","d":"M184 540L208 540","g":1,"tp":[]},{"k":"ground","d":"M1096 540L1072 540","g":1,"tp":[]},{"k":"ground","d":"M640 660L640 612","g":1,"tp":[]}],"nuts":[{"x":700,"y":184,"l":"line","g":0,"lp":["start",712,188]},{"x":640,"y":170,"l":"","g":1,"lp":null},{"x":176,"y":462,"l":"SW hot","g":0,"lp":["start",190,466]},{"x":640,"y":680,"l":"SW hot through","g":0,"lp":["middle",640,698]},{"x":184,"y":540,"l":"","g":1,"lp":null},{"x":640,"y":660,"l":"","g":1,"lp":null}],"caps":[]},"two-sw1Light-now":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"silver","l":"N","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"brass","l":"hot","lx":664,"ly":122,"la":"middle","g":0},{"x":272,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1008,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M0 292L248 292L248 380","w":30,"d0":"M0 292L248 292L248 380","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["start",12,274]},{"d":"M288 380L288 316L600 316L600 240","w":30,"d0":"M288 380L288 316L600 316L600 240","w0":30,"cls":0,"label":"14/2 to light","lab":["middle",444,300]},{"d":"M268 700L268 776L1004 776L1004 700","w":38,"d0":"M268 700L268 776L1004 776L1004 700","w0":38,"cls":0,"label":"14/3","lab":["middle",640,806]},{"d":"M304 700L304 740L976 740L976 700","w":30,"d0":"M308 700L308 736L972 736L972 700","w0":22,"cls":0,"label":"14/2 (neutral for Switch 2)","lab":["middle",640,728]}],"wires":[{"k":"black","d":"M0 300L240 300L240 480","g":0,"tp":[]},{"k":"white","d":"M0 284L256 284L256 420L268 420","g":0,"tp":[]},{"k":"ground","d":"M0 292L248 292L248 460L288 460","g":1,"tp":[]},{"k":"white","d":"M268 420L280 420L280 308L592 308L592 150L616 150L616 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 316L600 316L600 160L640 160L640 132","g":1,"tp":[]},{"k":"black","d":"M296 660L296 324L608 324L608 170L664 170L664 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 540","g":1,"tp":[]},{"k":"ground","d":"M288 540L272 540","g":1,"tp":[]},{"k":"red","d":"M224 600L224 650L256 650L256 788L1016 788L1016 650L1056 650L1056 600","g":0,"tp":[]},{"k":"whiteHot","d":"M256 600L256 630L264 630L264 780L1008 780L1008 630L1024 630L1024 600","g":0,"tp":[[264,686,1],[264,676,1],[1008,686,1],[1008,676,1]]},{"k":"ground","d":"M288 540L288 612L272 612L272 772L1000 772L1000 580","g":1,"tp":[]},{"k":"black","d":"M296 660L280 660L280 764L992 764L992 450L1040 450L1040 480","g":0,"tp":[]},{"k":"ground","d":"M1000 580L1000 540L1008 540","g":1,"tp":[]},{"k":"white","d":"M268 420L268 432L312 432L312 732L968 732L968 676","g":0,"tp":[]},{"k":"black","d":"M304 684L304 740L976 740L976 660","g":0,"tp":[]},{"k":"ground","d":"M288 612L288 680L296 680L296 748L984 748L984 600L1000 600L1000 580","g":1,"tp":[]}],"nuts":[{"x":268,"y":420,"l":"neutrals","g":0,"lp":["end",234,424]},{"x":296,"y":660,"l":"SW hot","g":0,"lp":["start",304,652]},{"x":288,"y":460,"l":"","g":1,"lp":null},{"x":288,"y":540,"l":"","g":1,"lp":null},{"x":1000,"y":580,"l":"","g":1,"lp":null}],"caps":[{"x":304,"y":684,"l":"spare","g":0,"lp":["start",312,694]},{"x":968,"y":676,"l":"N, capped","g":0,"lp":["end",960,668]},{"x":976,"y":660,"l":"spare","g":0,"lp":["end",962,648]}]},"two-sw1Light-old":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"silver","l":"N","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"brass","l":"hot","lx":664,"ly":122,"la":"middle","g":0},{"x":272,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1008,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M0 292L248 292L248 380","w":30,"d0":"M0 292L248 292L248 380","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["start",12,274]},{"d":"M288 380L288 316L600 316L600 240","w":30,"d0":"M288 380L288 316L600 316L600 240","w0":30,"cls":0,"label":"14/2 to light","lab":["middle",444,300]},{"d":"M268 700L268 776L1004 776L1004 700","w":38,"d0":"M268 700L268 776L1004 776L1004 700","w0":38,"cls":0,"label":"14/3","lab":["middle",640,806]}],"wires":[{"k":"black","d":"M0 300L240 300L240 480","g":0,"tp":[]},{"k":"white","d":"M0 284L256 284L256 420L268 420","g":0,"tp":[]},{"k":"ground","d":"M0 292L248 292L248 460L288 460","g":1,"tp":[]},{"k":"white","d":"M268 420L280 420L280 308L592 308L592 150L616 150L616 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 316L600 316L600 160L640 160L640 132","g":1,"tp":[]},{"k":"black","d":"M296 660L296 324L608 324L608 170L664 170L664 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 540","g":1,"tp":[]},{"k":"ground","d":"M288 540L272 540","g":1,"tp":[]},{"k":"red","d":"M224 600L224 650L256 650L256 788L1016 788L1016 650L1056 650L1056 600","g":0,"tp":[]},{"k":"whiteHot","d":"M256 600L256 630L264 630L264 780L1008 780L1008 630L1024 630L1024 600","g":0,"tp":[[264,686,1],[264,676,1],[1008,686,1],[1008,676,1]]},{"k":"ground","d":"M288 540L288 612L272 612L272 772L1000 772L1000 580","g":1,"tp":[]},{"k":"black","d":"M296 660L280 660L280 764L992 764L992 450L1040 450L1040 480","g":0,"tp":[]},{"k":"ground","d":"M1000 580L1000 540L1008 540","g":1,"tp":[]}],"nuts":[{"x":268,"y":420,"l":"neutrals","g":0,"lp":["end",234,424]},{"x":296,"y":660,"l":"SW hot","g":0,"lp":["start",304,652]},{"x":288,"y":460,"l":"","g":1,"lp":null},{"x":288,"y":540,"l":"","g":1,"lp":null},{"x":1000,"y":580,"l":"","g":1,"lp":null}],"caps":[]},"four-sw1Light-now":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw4","x":560,"y":380,"w":160,"h":320,"title":"4-way","sub":"","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":608,"y":520,"k":"common","l":"A1","lx":614,"ly":524,"la":"start","g":0},{"x":608,"y":560,"k":"common","l":"A2","lx":614,"ly":564,"la":"start","g":0},{"x":672,"y":520,"k":"brass","l":"B1","lx":666,"ly":524,"la":"end","g":0},{"x":672,"y":560,"k":"brass","l":"B2","lx":666,"ly":564,"la":"end","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"silver","l":"N","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"brass","l":"hot","lx":664,"ly":122,"la":"middle","g":0},{"x":272,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":612,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1016,"y":480,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M0 292L248 292L248 380","w":30,"d0":"M0 292L248 292L248 380","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["start",12,274]},{"d":"M288 380L288 316L600 316L600 240","w":30,"d0":"M288 380L288 316L600 316L600 240","w0":30,"cls":0,"label":"14/2 to light","lab":["middle",444,300]},{"d":"M268 700L268 776L684 776L684 700","w":38,"d0":"M268 700L268 776L684 776L684 700","w0":38,"cls":0,"label":"14/3","lab":["middle",476,806]},{"d":"M600 380L600 352L1028 352L1028 380","w":38,"d0":"M600 380L600 352L1028 352L1028 380","w0":38,"cls":0,"label":"14/3","lab":["middle",820,336]},{"d":"M304 700L304 740L640 740L640 700","w":30,"d0":"M308 700L308 736L636 736L636 700","w0":22,"cls":0,"label":"14/2","lab":["middle",476,728]},{"d":"M672 700L672 830L976 830L976 700","w":30,"d0":"M668 700L668 834L980 834L980 700","w0":22,"cls":0,"label":"14/2 (neutral for Switch 2)","lab":["middle",824,852]}],"wires":[{"k":"black","d":"M0 300L240 300L240 480","g":0,"tp":[]},{"k":"white","d":"M0 284L256 284L256 420L268 420","g":0,"tp":[]},{"k":"ground","d":"M0 292L248 292L248 460L288 460","g":1,"tp":[]},{"k":"white","d":"M268 420L280 420L280 308L592 308L592 150L616 150L616 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 316L600 316L600 160L640 160L640 132","g":1,"tp":[]},{"k":"black","d":"M296 660L296 324L608 324L608 170L664 170L664 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 540","g":1,"tp":[]},{"k":"ground","d":"M288 540L272 540","g":1,"tp":[]},{"k":"red","d":"M224 600L224 650L256 650L256 788L696 788L696 520L672 520","g":0,"tp":[]},{"k":"whiteHot","d":"M256 600L256 630L264 630L264 780L688 780L688 560L672 560","g":0,"tp":[[264,686,1],[264,676,1],[688,686,1],[688,676,1]]},{"k":"ground","d":"M288 540L288 612L272 612L272 772L680 772L680 630L640 630","g":1,"tp":[]},{"k":"black","d":"M296 660L280 660L280 764L672 764L672 650L640 650","g":0,"tp":[]},{"k":"black","d":"M640 650L568 650L568 400L588 400L588 340L1040 340L1040 480","g":0,"tp":[]},{"k":"ground","d":"M640 630L576 630L576 410L596 410L596 348L1032 348L1032 460L1016 460L1016 480","g":1,"tp":[]},{"k":"red","d":"M608 560L584 560L584 420L604 420L604 356L1024 356L1024 440L992 440L992 630L1024 630L1024 600","g":0,"tp":[]},{"k":"whiteHot","d":"M608 520L592 520L592 430L612 430L612 364L1016 364L1016 430L984 430L984 650L1056 650L1056 600","g":0,"tp":[[612,394,1],[612,404,1],[1016,394,1],[1016,404,1]]},{"k":"ground","d":"M640 630L640 612","g":1,"tp":[]},{"k":"white","d":"M268 420L268 432L312 432L312 732L632 732L632 688","g":0,"tp":[]},{"k":"black","d":"M304 684L304 740L640 740L640 692","g":0,"tp":[]},{"k":"ground","d":"M288 612L288 680L296 680L296 748L648 748L648 668L656 668L656 630L640 630","g":1,"tp":[]},{"k":"white","d":"M632 688L664 688L664 838L984 838L984 676","g":0,"tp":[]},{"k":"black","d":"M672 692L672 830L976 830L976 660","g":0,"tp":[]},{"k":"ground","d":"M640 630L680 630L680 822L968 822L968 588L1000 588","g":1,"tp":[]}],"nuts":[{"x":268,"y":420,"l":"neutrals","g":0,"lp":["end",234,424]},{"x":296,"y":660,"l":"SW hot","g":0,"lp":["start",304,652]},{"x":288,"y":460,"l":"","g":1,"lp":null},{"x":288,"y":540,"l":"","g":1,"lp":null},{"x":640,"y":650,"l":"SW hot through","g":0,"lp":["middle",640,674]},{"x":640,"y":630,"l":"","g":1,"lp":null},{"x":632,"y":688,"l":"N through","g":0,"lp":["end",624,690]}],"caps":[{"x":304,"y":684,"l":"spare","g":0,"lp":["start",312,694]},{"x":640,"y":692,"l":"","g":0,"lp":null},{"x":672,"y":692,"l":"","g":0,"lp":null},{"x":984,"y":676,"l":"N, capped","g":0,"lp":["end",960,668]},{"x":976,"y":660,"l":"spare","g":0,"lp":["end",962,648]}]},"four-sw1Light-old":{"h":900,"els":[{"t":"sw3","x":160,"y":380,"w":160,"h":320,"title":"Switch 1","sub":"3-way","ts":"l","oct":0},{"t":"sw4","x":560,"y":380,"w":160,"h":320,"title":"4-way","sub":"","ts":"l","oct":0},{"t":"sw3","x":960,"y":380,"w":160,"h":320,"title":"Switch 2","sub":"3-way","ts":"l","oct":0},{"t":"light","x":520,"y":20,"w":240,"h":220,"title":"Light","sub":"Ceiling box · one lamp","ts":"c","oct":56}],"screws":[{"x":240,"y":480,"k":"common","l":"COM","lx":240,"ly":498,"la":"middle","g":0},{"x":224,"y":600,"k":"brass","l":"T1","lx":224,"ly":586,"la":"middle","g":0},{"x":256,"y":600,"k":"brass","l":"T2","lx":256,"ly":586,"la":"middle","g":0},{"x":608,"y":520,"k":"common","l":"A1","lx":614,"ly":524,"la":"start","g":0},{"x":608,"y":560,"k":"common","l":"A2","lx":614,"ly":564,"la":"start","g":0},{"x":672,"y":520,"k":"brass","l":"B1","lx":666,"ly":524,"la":"end","g":0},{"x":672,"y":560,"k":"brass","l":"B2","lx":666,"ly":564,"la":"end","g":0},{"x":1040,"y":480,"k":"common","l":"COM","lx":1040,"ly":498,"la":"middle","g":0},{"x":1024,"y":600,"k":"brass","l":"T1","lx":1024,"ly":586,"la":"middle","g":0},{"x":1056,"y":600,"k":"brass","l":"T2","lx":1056,"ly":586,"la":"middle","g":0},{"x":616,"y":132,"k":"silver","l":"N","lx":616,"ly":122,"la":"middle","g":0},{"x":664,"y":132,"k":"brass","l":"hot","lx":664,"ly":122,"la":"middle","g":0},{"x":272,"y":540,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":132,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":640,"y":612,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1},{"x":1016,"y":480,"k":"green","l":"","lx":0,"ly":0,"la":"middle","g":1}],"sheaths":[{"d":"M0 292L248 292L248 380","w":30,"d0":"M0 292L248 292L248 380","w0":30,"cls":0,"label":"From breaker (15 A)","lab":["start",12,274]},{"d":"M288 380L288 316L600 316L600 240","w":30,"d0":"M288 380L288 316L600 316L600 240","w0":30,"cls":0,"label":"14/2 to light","lab":["middle",444,300]},{"d":"M268 700L268 776L684 776L684 700","w":38,"d0":"M268 700L268 776L684 776L684 700","w0":38,"cls":0,"label":"14/3","lab":["middle",476,806]},{"d":"M600 380L600 352L1028 352L1028 380","w":38,"d0":"M600 380L600 352L1028 352L1028 380","w0":38,"cls":0,"label":"14/3","lab":["middle",820,336]}],"wires":[{"k":"black","d":"M0 300L240 300L240 480","g":0,"tp":[]},{"k":"white","d":"M0 284L256 284L256 420L268 420","g":0,"tp":[]},{"k":"ground","d":"M0 292L248 292L248 460L288 460","g":1,"tp":[]},{"k":"white","d":"M268 420L280 420L280 308L592 308L592 150L616 150L616 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 316L600 316L600 160L640 160L640 132","g":1,"tp":[]},{"k":"black","d":"M296 660L296 324L608 324L608 170L664 170L664 132","g":0,"tp":[]},{"k":"ground","d":"M288 460L288 540","g":1,"tp":[]},{"k":"ground","d":"M288 540L272 540","g":1,"tp":[]},{"k":"red","d":"M224 600L224 650L256 650L256 788L696 788L696 520L672 520","g":0,"tp":[]},{"k":"whiteHot","d":"M256 600L256 630L264 630L264 780L688 780L688 560L672 560","g":0,"tp":[[264,686,1],[264,676,1],[688,686,1],[688,676,1]]},{"k":"ground","d":"M288 540L288 612L272 612L272 772L680 772L680 630L640 630","g":1,"tp":[]},{"k":"black","d":"M296 660L280 660L280 764L672 764L672 650L640 650","g":0,"tp":[]},{"k":"black","d":"M640 650L568 650L568 400L588 400L588 340L1040 340L1040 480","g":0,"tp":[]},{"k":"ground","d":"M640 630L576 630L576 410L596 410L596 348L1032 348L1032 460L1016 460L1016 480","g":1,"tp":[]},{"k":"red","d":"M608 560L584 560L584 420L604 420L604 356L1024 356L1024 440L992 440L992 630L1024 630L1024 600","g":0,"tp":[]},{"k":"whiteHot","d":"M608 520L592 520L592 430L612 430L612 364L1016 364L1016 430L984 430L984 650L1056 650L1056 600","g":0,"tp":[[612,394,1],[612,404,1],[1016,394,1],[1016,404,1]]},{"k":"ground","d":"M640 630L640 612","g":1,"tp":[]}],"nuts":[{"x":268,"y":420,"l":"neutrals","g":0,"lp":["end",234,424]},{"x":296,"y":660,"l":"SW hot","g":0,"lp":["start",304,652]},{"x":288,"y":460,"l":"","g":1,"lp":null},{"x":288,"y":540,"l":"","g":1,"lp":null},{"x":640,"y":650,"l":"SW hot through","g":0,"lp":["middle",640,674]},{"x":640,"y":630,"l":"","g":1,"lp":null}],"caps":[]}};

const BRK_STEP = {
  title: "Breaker",
  detail:
    "A 15 A breaker feeds the circuit with 14/2 (12-gauge and a 20 A breaker if you use 12/2). Black to the breaker, white to the neutral bar, bare to the ground bar. Always switch the breaker off before opening any box.",
};

function getLayout(switches: Switches, power: PowerAt, era: Era): LayoutInfo {
  const four = switches === "four";
  const fourWord = four ? " with a 4-way" : "";
  if (power === "sw1Light") {
    const now = era === "now";
    const s1: string = now
      ? "Both 14/2 cables meet here. The breaker black lands on the common (dark screw, top of the switch). The 14/3 red and the white re-marked with red tape land on the two traveler screws (bottom). The 14/3 black (the switched return from Switch 2) is nutted to the black of the 14/2 going to the light. The breaker white, the white of the 14/2 to the light and the white of the neutral 14/2 are nutted together (neutral). The black of the neutral 14/2 is capped as a spare. Grounds are nutted; pigtail to the green screw and to the box if it is metal."
      : "Both 14/2 cables meet here. The breaker black lands on the common (dark screw, top of the switch). The 14/3 red and the white re-marked with red tape land on the two traveler screws (bottom). The 14/3 black (the switched return from Switch 2) is nutted to the black of the 14/2 going to the light. The breaker white is nutted to the white of the 14/2 going to the light (neutral to the lamp only). Grounds are nutted; pigtail to the green screw and to the box if it is metal.";
    const fw: string = now
      ? "The 14/3 red and the red-taped white from Switch 1 land on one traveler pair (A); the red and red-taped white toward Switch 2 land on the other pair (B). Do not mix one wire from each cable on one pair. The two 14/3 blacks (the switched return) are spliced black-to-black and do not land on the device. The two neutral 14/2 whites are spliced through (neutral passes through this box); each neutral 14/2 black is capped as a spare. Grounds nutted with a pigtail to the green screw."
      : "The 14/3 red and the red-taped white from Switch 1 land on one traveler pair (A); the red and red-taped white toward Switch 2 land on the other pair (B). Do not mix one wire from each cable on one pair. The two 14/3 blacks (the switched return) are spliced black-to-black and do not land on the device. There is no neutral in this box. Grounds nutted with a pigtail to the green screw.";
    const s2: string = now
      ? "14/3 red and the red-taped white on the traveler screws (bottom). The 14/3 black lands on the common (top) and carries the switched return back to Switch 1. The neutral 14/2 arrives here: its white is capped but available as the neutral for a smart switch, and its black is capped as a spare. Grounds as in Switch 1."
      : "14/3 red and the red-taped white on the traveler screws (bottom). The 14/3 black lands on the common (top) and carries the switched return back to Switch 1. There is no neutral in this box. Grounds as in Switch 1.";
    const steps = [
      BRK_STEP,
      { title: "Switch 1", detail: s1 },
      ...(four ? [{ title: "4-way", detail: fw }] : []),
      { title: "Switch 2", detail: s2 },
      {
        title: "Light",
        detail:
          "One ceiling box with one lamp, fed by a 14/2 from Switch 1. Black (switched hot) to the brass screw, white to the silver screw, bare ground to the fixture ground.",
      },
    ];
    const k3 = "Red T1, white T2 (re-marked with red tape), black switched return, bare ground";
    const cables: string[][] = [
      ["Breaker to Switch 1", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
      ["Switch 1 to light", "14/2 (or 12/2)", "Black switched hot, white neutral, bare ground"],
      four
        ? ["Switch 1 to 4-way", "14/3 (or 12/3)", k3]
        : ["Switch 1 to Switch 2", "14/3 (or 12/3)", k3],
      ...(four ? [["4-way to Switch 2", "14/3 (or 12/3)", k3]] : []),
      ...(now
        ? four
          ? [
              ["Switch 1 to 4-way (neutral)", "14/2 (or 12/2)", "White neutral, black capped spare, bare ground"],
              ["4-way to Switch 2 (neutral)", "14/2 (or 12/2)", "White neutral, black capped spare, bare ground"],
            ]
          : [["Switch 1 to Switch 2 (neutral)", "14/2 (or 12/2)", "White neutral, black capped spare, bare ground"]]
        : []),
    ];
    return {
      title: `Power and light both at Switch 1${fourWord}`,
      order: four
        ? "Breaker and Light at Switch 1 — 4-way — Switch 2"
        : "Breaker and Light at Switch 1 — Switch 2",
      satisfies404: false,
      remark:
        "Yes. In each 14/3 the white is a traveler and is re-marked with red tape at both ends. Per NEC 200.7(C)(1), a re-marked white in a switching cable may be the supply to a switch or a traveler, but not the return from it, so the 14/3 black carries the switched return.",
      steps,
      cables,
    };
  }
  if (power === "sw1") {
    const steps = [
      BRK_STEP,
      {
        title: "Switch 1",
        detail:
          "The 14/2 from the breaker drops in from above. Its black lands on the common (dark screw, top of the switch). The 14/3 black and red land on the two traveler screws (bottom). The breaker white and the 14/3 white are nutted together (neutral, not on the switch). Grounds are nutted; pigtail to the green screw and to the box if it is metal.",
      },
      ...(four
        ? [
            {
              title: "4-way",
              detail:
                "Incoming 14/3 black and red land on one traveler pair (A, left side of the device); outgoing 14/3 black and red land on the other pair (B, right side). Do not mix one wire from each cable on one pair. The two whites are nutted through and do not land on the 4-way. It has no common and takes no line or load. Pair placement varies by brand; follow the diagram on the device.",
            },
          ]
        : []),
      {
        title: "Switch 2",
        detail:
          "14/3 black and red on the traveler screws (bottom). The common (top) takes the 14/2 black going up to the light (switched hot). The 14/3 white is nutted to the 14/2 white (neutral on to the light). Grounds as in Switch 1.",
      },
      {
        title: "Light",
        detail:
          "One ceiling box with one lamp. 14/2 switched hot to the brass screw, white to the silver screw, bare ground to the fixture ground.",
      },
    ];
    const n3 = "Black T1, red T2, white neutral, bare ground";
    return {
      title: four ? "Power at Switch 1, 4-way in the middle, light at the end" : "Power at Switch 1, light at the end",
      order: four ? "Breaker — Switch 1 — 4-way — Switch 2 — Light" : "Breaker — Switch 1 — Switch 2 — Light",
      satisfies404: true,
      remark: "No white is used as a hot in this layout, so nothing needs re-marking.",
      steps,
      cables: [
        ["Breaker to Switch 1", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
        four ? ["Switch 1 to 4-way", "14/3 (or 12/3)", n3] : ["Switch 1 to Switch 2", "14/3 (or 12/3)", n3],
        ...(four ? [["4-way to Switch 2", "14/3 (or 12/3)", n3]] : []),
        ["Switch 2 to light", "14/2 (or 12/2)", "Black switched hot, white neutral, bare ground"],
      ],
    };
  }
  const k3 = "Black, red T1, white T2 (re-marked with red tape), bare ground";
  if (power === "lightMid") {
    const steps = [
      BRK_STEP,
      {
        title: "Light",
        detail: four
          ? "The 14/2 from the breaker enters the ceiling box from the right. Its black is nutted to the black of the 14/3 that runs to Switch 2 (always hot to its common). Its white goes only to the silver screw, so the neutral stays in this box. The black of the 14/3 from the 4-way (the switched return from Switch 1) goes to the brass screw. The two reds are nutted (traveler 1 through) and the two red-taped whites are nutted (traveler 2 through). Grounds nutted, with a pigtail to the fixture ground."
          : "The 14/2 from the breaker enters the ceiling box from the right. Its black is nutted to the black of the 14/3 that runs to Switch 2 (always hot to its common). Its white goes only to the silver screw, so the neutral stays in this box. The black of the 14/3 from Switch 1 (the switched return) goes to the brass screw. The two reds are nutted (traveler 1 through) and the two red-taped whites are nutted (traveler 2 through). Grounds nutted, with a pigtail to the fixture ground.",
      },
      {
        title: "Switch 1",
        detail:
          "14/3 black on the common (top; it carries the switched return back to the light). Red and the red-taped white on the traveler screws (bottom). There is no neutral in this box. Ground pigtail to the green screw.",
      },
      ...(four
        ? [
            {
              title: "4-way",
              detail:
                "On the Switch 1 side, 14/3 red and the red-taped white land on one traveler pair (A); on the light side they land on the other pair (B). The two blacks (the switched return) are nutted through and do not land on the 4-way. There is no neutral in this box. Follow the pairing diagram on the device.",
            },
          ]
        : []),
      {
        title: "Switch 2",
        detail:
          "14/3 black on the common (top, always hot from the light box). Red and the red-taped white on the traveler screws (bottom). There is no neutral in this box. Ground as above.",
      },
    ];
    return {
      title: four
        ? "Power at the light, light between the 3-ways, 4-way in the traveler run"
        : "Power at the light, light between the switches",
      order: four
        ? "Breaker — Light; Switch 1 — 4-way — Light — Switch 2"
        : "Breaker — Light; Light — Switch 1 and Light — Switch 2",
      satisfies404: false,
      remark:
        "Yes. The white in each 14/3 is a traveler and is re-marked with red tape at both ends (NEC 200.7(C)). Per 200.7(C)(1) it is a traveler, never a switched return; the return from Switch 2 is the 14/3 black. There is no spare white left as a neutral in the switch boxes.",
      steps,
      cables: four
        ? [
            ["Breaker to light", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
            ["Switch 1 to 4-way", "14/3 (or 12/3)", "Black always hot, red T1, white T2 (re-marked with red tape), bare ground"],
            ["4-way to light", "14/3 (or 12/3)", "Black always hot, red T1, white T2 (re-marked with red tape), bare ground"],
            ["Light to Switch 2", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
          ]
        : [
            ["Breaker to light", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
            ["Light to Switch 1", "14/3 (or 12/3)", "Black always hot, red T1, white T2 (re-marked with red tape), bare ground"],
            ["Light to Switch 2", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
          ],
    };
  }
  const steps = [
    BRK_STEP,
    {
      title: "Light",
      detail:
        "The 14/2 from the breaker enters the ceiling box from the right. Its black is nutted to the black-taped white of the 14/2 that runs to Switch 1 (the always-hot supply to Switch 1). Its white goes only to the silver screw, so the neutral stays in this box. The black of the 14/2 to Switch 1 (the switched return) goes to the brass screw. Grounds nutted, with a pigtail to the fixture ground.",
    },
    {
      title: "Switch 1",
      detail:
        "The black-taped white of the 14/2 lands on the common (top, always hot). The 14/3 red and red-taped white land on the traveler screws (bottom). The 14/2 black is nutted to the 14/3 black (the switched return passing through this box, not on the switch). There is no neutral in this box. Grounds as usual.",
    },
    ...(four
      ? [
          {
            title: "4-way",
            detail:
              "Incoming 14/3 red and red-taped white on one traveler pair (A), outgoing 14/3 red and red-taped white on the other pair (B). The two blacks (the switched return) are spliced black-to-black and do not land on the 4-way. There is no neutral in this box. Follow the pairing diagram on the device.",
          },
        ]
      : []),
    {
      title: "Switch 2",
      detail:
        "14/3 red and red-taped white on the traveler screws (bottom). The 14/3 black on the common (top, the switched return). There is no neutral in this box. Ground as usual.",
    },
  ];
  return {
    title: four
      ? "Power at the light, light at the end of the run, 4-way between the 3-ways"
      : "Power at the light, light at the end of the run",
    order: four ? "Breaker — Light — Switch 1 — 4-way — Switch 2" : "Breaker — Light — Switch 1 — Switch 2",
    satisfies404: false,
    remark:
      "Yes. In the 14/2 to Switch 1 the white is the always-hot supply to the switch and is re-marked with black tape. In each 14/3 the white is a traveler and is re-marked with red tape (NEC 200.7(C)). Per 200.7(C)(1) none is a switched return: the return is the black in the 14/2 and the black in the 14/3. There is no spare white left as a neutral in the switch boxes.",
    steps,
    cables: four
      ? [
          ["Breaker to light", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
          ["Light to Switch 1", "14/2 (or 12/2)", "White always-hot supply (re-marked with black tape), black switched return, bare ground"],
          ["Switch 1 to 4-way", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
          ["4-way to Switch 2", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
        ]
      : [
          ["Breaker to light", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
          ["Light to Switch 1", "14/2 (or 12/2)", "White always-hot supply (re-marked with black tape), black switched return, bare ground"],
          ["Switch 1 to Switch 2", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
        ],
  };
}

export default function App() {
  const theme = useGrokTheme();
  const [switches, setSwitches] = useState<Switches>("two");
  const [power, setPower] = useState<PowerAt>("sw1");
  const [era, setEra] = useState<Era>("now");
  const [showGrounds, setShowGrounds] = useState(false);
  const layout = useMemo(() => getLayout(switches, power, era), [switches, power, era]);
  const sceneKey = power === "sw1Light" ? `${switches}-${power}-${era}` : `${switches}-${power}`;
  const scene = SCENES[sceneKey];
  const four = switches === "four";

  const neutralNote: string =
    power === "sw1"
      ? "Yes. This layout provides a true neutral at every switch box and is the one to use for new work (NEC 404.2(C))."
      : power === "sw1Light"
        ? era === "now"
          ? `Yes. A second 14/2 carries the neutral to Switch 2${four ? " and through the 4-way box" : ""}, with its black capped as a spare. For NM cable, NEC 300.3(B)(3) permits a circuit's conductors in separate nonmetallic cables, with the cables run together. Power at Switch 1 with the light at the end uses less wire, so prefer it when you can.`
          : `No. A single 14/3 leaves no neutral at Switch 2${four ? " or in the 4-way box" : ""}. It was allowed before the 2011 NEC added 404.2(C) (before July 1, 2014 in Washington). Not for new work.`
        : "No. This classic 14/2 and 14/3 layout leaves no neutral in the switch boxes, so it does not satisfy NEC 404.2(C) for typical new work. Prefer power at Switch 1 for new work.";

  return (
    <Page title="3-Way Switch Wiring" summary="Pick a layout to see the diagram." width="wide">
      <Text>Safety notes and permits are at the bottom of this page.</Text>

      <Section>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-end" }}>
          <RadioGroup
            name="switch-count"
            label="Switches"
            options={[
              { value: "two", label: "Two 3-ways" },
              { value: "four", label: "Two 3-ways + 4-way" },
            ]}
            value={switches}
            onChange={setSwitches}
          />
          <RadioGroup
            name="power-entry"
            label="Where power enters"
            options={[
              { value: "sw1", label: "At switch 1, light at the end" },
              { value: "sw1Light", label: "Power and light both at switch 1" },
              { value: "lightMid", label: "At the light, light between the switches" },
              { value: "lightEnd", label: "At the light, light at the end of the run" },
            ]}
            value={power}
            onChange={setPower}
          />
          {power === "sw1Light" ? (
            <RadioGroup
              name="era"
              label="Cable between the switch boxes"
              options={[
                { value: "now", label: "14/3 + 14/2 (current code)" },
                { value: "old", label: "Single 14/3 (pre-2011 NEC)" },
              ]}
              value={era}
              onChange={setEra}
            />
          ) : null}
          <Toggle label="Show grounds" value={showGrounds} onChange={setShowGrounds} />
        </div>
        <Diagram scene={scene} showGrounds={showGrounds} />
        <Properties
          items={[
            { label: "Layout", value: layout.title },
            { label: "Cable chain", value: layout.order },
            { label: "Neutral at switch boxes", value: neutralNote },
            { label: "White used as hot", value: layout.remark },
          ]}
        />
        {power === "sw1Light" && era === "now" ? (
          <Callout tone="info" lead="Neutral in a second 14/2 is permitted for NM cable">
            <Text>
              Running a 14/2 beside each 14/3 puts a neutral at {four ? "Switch 2 and in the 4-way box" : "Switch 2"}. It splits one circuit across two cables, which NEC 300.3(B)(3) permits for nonmetallic cable such as NM, as long as the cables are run together along the same route. If you would rather keep everything in one cable, a 14/4 on {four ? "both runs" : "the run"} between the switch boxes works but is rare and hard to find; or use the recommended layout: power at Switch 1, 14/3 to {four ? "the 4-way and on to Switch 2" : "Switch 2"}, and 14/2 from Switch 2 to the light.
            </Text>
            <Text>
              Several 3-ways or 4-ways on the same breaker in the same boxes can share one neutral at each location, because NEC 404.2(C) asks for a neutral at the switch location, not one per switch. Different circuits each need their own neutral (NEC 200.4), except a multiwire branch circuit with a handle-tied breaker.
            </Text>
          </Callout>
        ) : null}
        {power === "sw1Light" && era === "old" ? (
          <Callout tone="warning" lead="Pre-2011 method, not for new work">
            <Text>
              A single 14/3 between the switch boxes leaves no neutral at Switch 2{four ? " or in the 4-way box" : ""}. The neutral-at-the-switch rule, NEC 404.2(C), first appeared in the 2011 NEC. Washington did not adopt the 2011 edition: L&I went from the 2008 NEC to the 2014 NEC, effective July 1, 2014 (WAC 296-46B-010), so in Washington this wiring was allowed before that date. Use the 14/3 + 14/2 option, or better, the recommended layout, for anything new.
            </Text>
          </Callout>
        ) : null}
      </Section>

      <Section heading="Connections">
        <Text>
          A 3-way switch has one common (the dark screw, shown at the top of the switch) and two travelers (brass, at the bottom). Line (always hot) lands on one common; the switched hot to the light lands on the other. Flipping either switch changes which traveler is tied to its common, which turns the light on or off. A 4-way sits only in the traveler run and either passes the two travelers straight through or crosses them. The neutral is never switched. Cables between boxes run together as one jacketed bundle and fan out inside each box.
        </Text>
        <Steps steps={layout.steps} />
        <Section heading="Cable list" caption={AWG}>
          <Table columns={["Run", "Cable", "Conductors"]} rows={layout.cables} align={["start", "start", "start"]} />
        </Section>
        <Section heading="Code notes">
          <BulletList
            items={[
              "NEC 404.2(C) requires a grounded conductor (neutral) at lighting-control switch locations. It was added in the 2011 NEC; the 2011 text had exceptions for raceways and for cable runs with accessible framing cavities. Washington went from the 2008 NEC straight to the 2014 NEC, effective July 1, 2014 (L&I rule WSR 14-11-075, WAC 296-46B-010), so the rule applies in Washington from that date. Check WAC 296-46B-010 for the edition currently in force.",
              "The layouts where power enters Switch 1 and the light is at the end of the run provide a true neutral in every switch box and are the ones to use for new work when the feed can enter at the first switch. The layouts where power and the light are both at Switch 1 can add a 14/2 neutral cable (current code; permitted for NM cable under NEC 300.3(B)(3) when the cables run together) or use a single 14/3 (pre-2011 only, not for new work). The four power-at-the-light layouts leave at least one switch box without a neutral.",
              "NEC 200.7(C): a white or gray conductor in a cable that is used as an ungrounded (hot) conductor must be re-identified, usually with red or black tape or marker, at every termination where it is visible. Do not re-mark it white, gray, or green. NEC 200.7(C)(1): in a cable used for single-pole, 3-way, or 4-way switching, a re-marked white may be the supply to the switch but must not be used as the return from the switch to the switched outlet. On this page a re-marked white used as an always-hot supply is shown with black tape, and a re-marked white used as a traveler is shown with red tape. The switched return is always a black conductor.",
              "NEC 404.9(B): snap switches must be grounded. Splice every equipment grounding conductor in the box, pigtail to the green screw on each switch, and bond a metal box. Grounds are required even when the diagram toggle hides them.",
              "Sources for the adoption dates: https://lawfilesext.leg.wa.gov/law/wsr/2014/11/14-11-075.htm (Washington adopts the 2014 NEC, effective July 1, 2014) and https://www.mikeholt.com/documents/freestuff/Top_6_2011_Code_Changes_PDF_Typeset_5.pdf (404.2(C) new in the 2011 NEC).",
            ]}
          />
        </Section>
      </Section>

      <Section heading="Troubleshooting">
        <Table
          columns={["Symptom", "Likely cause"]}
          rows={[
            [
              "Light works only in one pair of 3-way positions (for example, only when both are up)",
              "Common and a traveler are swapped on one 3-way. The dark common screw must take the line or the switched hot to the light, never a traveler. The two travelers go on the brass screws.",
            ],
            [
              "One 3-way toggles the light; the other does nothing, or only works when the first is in one position",
              "A traveler is loose or on the wrong screw, or that switch's common is not the line or the switched hot. On a 4-way job, also check that each 4-way pair is the two wires from the same cable.",
            ],
            [
              "The 4-way does not change the light, or works in only one of its positions",
              "The two traveler cables are split across the two pairs (one wire from each cable on the same pair). Put both wires from one cable on one pair, and both wires of the other cable on the other pair. Brands differ; read the device diagram.",
            ],
            [
              "Breaker trips when the circuit is energized, or when a switch is flipped",
              "A hot is shorted to a neutral or to ground. Look for a bare ground touching a terminal, and for a white used as a traveler or supply that was nutted into the neutral bundle. A re-marked white is a hot, not a neutral. Check that a capped spare is really capped.",
            ],
            [
              "Light never comes on",
              "No always-hot on one common, no switched hot from the other common to the fixture, an open traveler, a bad switch, or a dead lamp. Confirm the panel feed is live, then trace common to common.",
            ],
            [
              "Light never turns off",
              "The fixture is still receiving an always-hot (a traveler or the switched hot is also tied to line), or the two commons are shorted together.",
            ],
          ]}
          align={["start", "start"]}
        />
      </Section>

      <Section heading="Safety and permits" id="safety">
        <Callout tone="warning" lead="Reference only">
          Kill the breaker and verify power is off before opening a box. Follow the NEC as adopted in Washington, plus any local amendments, and pull a permit and inspection where required. These diagrams are a wiring reference, not a design for a specific house and not a substitute for the code or a qualified electrician.
        </Callout>
      </Section>
    </Page>
  );
}
