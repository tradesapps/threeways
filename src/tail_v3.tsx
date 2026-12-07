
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
        "The 14/2 from the breaker enters the ceiling box from the right. Its black is nutted to the red-taped white of the 14/2 that runs to Switch 1 (the always-hot supply to Switch 1). Its white goes only to the silver screw, so the neutral stays in this box. The black of the 14/2 to Switch 1 (the switched return) goes to the brass screw. Grounds nutted, with a pigtail to the fixture ground.",
    },
    {
      title: "Switch 1",
      detail:
        "The red-taped white of the 14/2 lands on the common (top, always hot). The 14/3 red and red-taped white land on the traveler screws (bottom). The 14/2 black is nutted to the 14/3 black (the switched return passing through this box, not on the switch). There is no neutral in this box. Grounds as usual.",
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
      "Yes. In the 14/2 to Switch 1 the white is the always-hot supply to the switch; in each 14/3 the white is a traveler. All are re-marked with red tape (NEC 200.7(C)). Per 200.7(C)(1) none is a switched return: the return is the black in the 14/2 and the black in the 14/3. There is no spare white left as a neutral in the switch boxes.",
    steps,
    cables: four
      ? [
          ["Breaker to light", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
          ["Light to Switch 1", "14/2 (or 12/2)", "White always-hot supply (re-marked with red tape), black switched return, bare ground"],
          ["Switch 1 to 4-way", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
          ["4-way to Switch 2", "14/3 (or 12/3)", "Black switched return, red T1, white T2 (re-marked with red tape), bare ground"],
        ]
      : [
          ["Breaker to light", "14/2 with ground (12/2 on 20 A)", "Black line, white neutral, bare ground"],
          ["Light to Switch 1", "14/2 (or 12/2)", "White always-hot supply (re-marked with red tape), black switched return, bare ground"],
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
          ? `Partly. A second 14/2 carries the neutral to Switch 2${four ? " and through the 4-way box" : ""}, with its black capped as a spare. Some inspectors question a neutral in a separate cable (NEC 300.3(B)). Prefer power at Switch 1 with the light at the end for new work.`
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
          <Callout tone="warning" lead="A separate neutral cable is still debatable">
            <Text>
              Running a 14/2 beside each 14/3 puts a neutral at {four ? "Switch 2 and in the 4-way box" : "Switch 2"}, but it splits one circuit across two cables. NEC 300.3(B) wants a circuit's conductors in the same cable so their currents cancel, and some inspectors question a separate neutral cable, because a smart switch's standby current would leave on one cable and return on the other. The cleanest options are a 14/4 on {four ? "both runs" : "the run"} between the switch boxes (rare and hard to find), or re-routing to the recommended layout: power at Switch 1, 14/3 to {four ? "the 4-way and on to Switch 2" : "Switch 2"}, and 14/2 from Switch 2 to the light.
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
              "The layouts where power enters Switch 1 and the light is at the end of the run provide a true neutral in every switch box and are the ones to use for new work when the feed can enter at the first switch. The layouts where power and the light are both at Switch 1 can add a 14/2 neutral cable (current code, with the debate shown in its warning) or use a single 14/3 (pre-2011 only, not for new work). The four power-at-the-light layouts leave at least one switch box without a neutral.",
              "NEC 200.7(C): a white or gray conductor in a cable that is used as an ungrounded (hot) conductor must be re-identified, usually with red or black tape or marker, at every termination where it is visible. Do not re-mark it white, gray, or green. NEC 200.7(C)(1): in a cable used for single-pole, 3-way, or 4-way switching, a re-marked white may be the supply to the switch but must not be used as the return from the switch to the switched outlet. On this page a re-marked white (shown with red tape) is only an always-hot supply or a traveler; the switched return is always a black conductor.",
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
