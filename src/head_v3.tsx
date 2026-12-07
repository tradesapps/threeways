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
