import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Layers3,
  Maximize,
  Menu,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  X,
  Zap,
} from "lucide-react";
import {
  chargingEstimate,
  motorRPM,
  phaseValues,
  rangeEstimate,
  scenarios,
  stepEnergy,
} from "./engineering";
import type { Scenario } from "./engineering";
import type { View } from "./Scene";
import "./style.css";
import "./visual.css";
const Scene = lazy(() => import("./Scene"));
const disclosure =
  "VOLT is an independent conceptual design and educational visualization project. V1 is a fictional electric mobility platform. Vehicle specifications, engineering models and simulated telemetry are illustrative and do not represent a validated commercial vehicle or battery system.";
function Wordmark() {
  return (
    <svg className="wordmark" viewBox="0 0 180 40" role="img" aria-label="VOLT">
      <path
        d="M2 3h10l13 25L38 3h10L28 38h-7Zm62 0h20l10 10v15L84 38H64L54 28V13Zm4 8-5 5v9l5 5h12l5-5v-9l-5-5Zm37-8h9v27h26v8h-35Zm31 0h43v8h-17v27h-9V11h-17Z"
        fill="currentColor"
      />
    </svg>
  );
}
const nav = [
  ["V1 Platform", "#platform"],
  ["Energy Architecture", "#architecture"],
  ["Battery Lab", "#battery"],
  ["Powertrain", "#powertrain"],
  ["Charging", "#charging"],
];
function Navigation() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a href="/" aria-label="VOLT home">
        <Wordmark />
      </a>
      <nav
        className={open ? "links open" : "links"}
        aria-label="Main navigation"
      >
        {nav.map(([title, url]) => (
          <a key={url} href={"/" + url} onClick={() => setOpen(false)}>
            {title}
          </a>
        ))}
        <a href="/control-centre">Control Centre</a>
      </nav>
      <a className="nav-cta" href="/#platform">
        Explore V1 <span>＋</span>
      </a>
      <button
        className="mobile-toggle"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}
function SceneWrap(props: React.ComponentProps<typeof Scene>) {
  return (
    <Suspense
      fallback={
        <div className="scene-loading">
          <Wordmark />
          <span>PREPARING THE STUDIO</span>
        </div>
      }
    >
      <Scene {...props} />
    </Suspense>
  );
}
const colors = [
  ["Brushed Silver", "#bbc1c5"],
  ["Porcelain White", "#eceee7"],
  ["Graphite Black", "#343d3c"],
  ["Energy Green", "#b1cb48"],
  ["Midnight Blue", "#35496c"],
];
function Hero() {
  const [color, setColor] = useState(() => {
    try {
      const stored = localStorage.getItem("volt-color");
      return colors.some(([, hex]) => hex === stored) ? stored! : colors[0][1];
    } catch {
      return colors[0][1];
    }
  });
  const [view, setView] = useState<View>("exterior");
  const [reset, setReset] = useState(0);
  const [angle, setAngle] = useState("Perspective");
  const [wheel, setWheel] = useState("Aero");
  const [finish, setFinish] = useState("Gloss");
  const [config, setConfig] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem("volt-color", color);
    } catch {
      /* optional persistence */
    }
  }, [color]);
  return (
    <section className="hero" id="platform">
      <div className="hero-topline">
        <Label>
          <span className="tiny-symbol">⌁</span> THE ARCHITECTURE OF ENERGY
        </Label>
        <span className="mono">VOLT DESIGN STUDIO / CONCEPT V1</span>
      </div>
      <div className="hero-title">
        <h1>
          Energy,
          <br />
          <span>engineered.</span>
        </h1>
        <div className="hero-intro">
          <span className="cross" aria-hidden="true">
            ⌁
          </span>
          <p>
            Every movement begins with energy.
            <br />
            Discover the systems that give it direction.
          </p>
        </div>
      </div>
      <div className="hero-studio">
        <div className="studio-orbit" aria-hidden="true" />
        <div className="giant-v1" aria-hidden="true">
          V1
        </div>
        <div className="studio-rule horizontal" />
        <div className="studio-rule vertical" />
        <span className="studio-label">
          V1 / INTEGRATED ELECTRIC MOBILITY PLATFORM
        </span>
        <SceneWrap
          color={color}
          view={view}
          reset={reset}
          angle={angle}
          wheel={wheel}
          finish={finish}
        />
        <div className="vehicle-annotation">
          <span /> V1 / ELECTRIC MOBILITY CONCEPT
          <br />
          <small>Designed around energy.</small>
        </div>
        <div className="orbit-hint">
          <Move3d size={16} /> DRAG TO EXPLORE <span>360°</span>
        </div>
        <button
          className="icon reset-camera"
          aria-label="Reset vehicle camera"
          onClick={() => {
            setAngle("Perspective");
            setReset(reset + 1);
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      <div className="hero-controls">
        <div className="view-switch" aria-label="Vehicle visibility">
          {(["exterior", "transparent", "chassis"] as View[]).map((v) => (
            <button
              key={v}
              className={view === v ? "active" : ""}
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v === "exterior" ? <Layers3 size={15} /> : null}
              {v}
            </button>
          ))}
        </div>
        <div className="swatches">
          {colors.map(([name, hex]) => (
            <button
              key={hex}
              title={name}
              aria-label={name}
              aria-pressed={color === hex}
              style={{ background: hex }}
              className={color === hex ? "selected" : ""}
              onClick={() => setColor(hex)}
            />
          ))}
          <span>{colors.find((c) => c[1] === color)?.[0]}</span>
          <button
            className="configure"
            aria-label="Open vehicle configuration"
            aria-expanded={config}
            onClick={() => setConfig(!config)}
          >
            Configure ＋
          </button>
        </div>
      </div>
      {config && (
        <div className="config-panel">
          <label>
            Wheel design
            <select value={wheel} onChange={(e) => setWheel(e.target.value)}>
              <option>Aero</option>
              <option>Radial</option>
            </select>
          </label>
          <label>
            Finish
            <select value={finish} onChange={(e) => setFinish(e.target.value)}>
              <option>Satin</option>
              <option>Gloss</option>
            </select>
          </label>
          <label>
            Camera
            <select value={angle} onChange={(e) => setAngle(e.target.value)}>
              <option>Perspective</option>
              <option>Side</option>
              <option>Top</option>
            </select>
          </label>
          <button
            onClick={() => {
              setColor(colors[0][1]);
              setWheel("Aero");
              setFinish("Gloss");
              setAngle("Perspective");
              setReset(reset + 1);
            }}
          >
            Reset configuration
          </button>
        </div>
      )}
      <div className="hero-bottom">
        <div>
          <p>
            Designed around energy.
            <br />
            Built to make it understandable.
          </p>
          <a className="primary" href="#architecture">
            Explore the Architecture <span>＋</span>
          </a>
          <a className="text-link" href="#journey">
            Follow the Energy
          </a>
        </div>
        <div className="concept-specs">
          <div>
            <strong>Electric.</strong>
            <span>SINGLE-MOTOR PLATFORM</span>
          </div>
          <div>
            <strong>Modular.</strong>
            <span>CELL TO PACK ARCHITECTURE</span>
          </div>
          <div>
            <strong>Intelligent.</strong>
            <span>CONNECTED ENERGY SYSTEMS</span>
          </div>
        </div>
        <a
          className="scroll-cue"
          href="#manifesto"
          aria-label="Scroll to manifesto"
        >
          <ArrowDown size={22} />
        </a>
      </div>
    </section>
  );
}
function Manifesto() {
  return (
    <section className="manifesto" id="manifesto">
      <Label>THE VOLT PHILOSOPHY</Label>
      <p>
        Energy is potential.
        <br />
        Engineering gives it <em>direction.</em>
        <br />
        Intelligence gives it purpose.
        <br />
        <span>Movement gives it meaning.</span>
      </p>
      <div className="manifesto-foot">
        <span className="symbol">⋁</span>
        <p>
          We look beyond the vehicle.
          <br />
          Into everything that makes it move.
        </p>
      </div>
    </section>
  );
}
const systems = [
  [
    "Battery pack",
    "Stores energy electrochemically. Eight conceptual modules sit low in the chassis, connected to the high-voltage DC bus.",
    "STORAGE / DC",
  ],
  [
    "Electric motor",
    "A single rear motor converts electrical energy to mechanical rotation. During regeneration, mechanical energy can be converted back to electrical energy.",
    "CONVERSION / ROTATION",
  ],
  [
    "Power inverter",
    "Electronic switching controls three-phase power supplied to the motor from the DC battery bus.",
    "CONTROL / DC ⇄ AC",
  ],
  [
    "Charging system",
    "AC charging uses an onboard charger to convert AC to DC. Compatible DC charging supplies DC through a separate charging path.",
    "INPUT / AC OR DC",
  ],
  [
    "Cooling system",
    "An illustrative liquid loop links the cooling plates, motor and power electronics to a heat exchanger. Blue pathways denote coolant, not electricity.",
    "THERMAL / LIQUID LOOP",
  ],
  [
    "Control electronics",
    "Monitoring electronics collect voltage, current and temperature information. State of charge is estimated using measurements and a model.",
    "MONITORING / ESTIMATION",
  ],
  [
    "Reduction gearing",
    "A fixed reduction connects the motor shaft to the drive axle, trading rotational speed for torque in a conceptual single-speed drivetrain.",
    "MECHANICAL / TORQUE",
  ],
];
function Architecture() {
  const [view, setView] = useState<View>("transparent");
  const [selected, setSelected] = useState(0);
  const [reset, setReset] = useState(0);
  return (
    <section className="architecture section" id="architecture">
      <div className="section-heading">
        <div>
          <Label>THE V1 PLATFORM</Label>
          <h2>
            Everything beneath
            <br />
            the surface.
          </h2>
        </div>
        <p>
          One integrated system.
          <br />A different way to see movement.
        </p>
      </div>
      <div className="architecture-layout">
        <div className="technical-studio">
          <div className="panel-top">
            <span className="mono">V1 / SYSTEM EXPLORER</span>
            <button
              className="icon"
              aria-label="Reset architecture view"
              onClick={() => {
                setView("transparent");
                setSelected(0);
                setReset(reset + 1);
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <SceneWrap
            view={view}
            onSelect={setSelected}
            stage={[1, 4, 3, 0, 0, 2, 5][selected]}
            reset={reset}
            angle={
              selected === 0 || selected === 5
                ? "Top"
                : selected === 1 || selected === 6
                  ? "Rear"
                  : "Perspective"
            }
            flow={view === "electrical"}
          />
          <div className="mode-tabs">
            {(
              [
                "exterior",
                "transparent",
                "chassis",
                "electrical",
                "thermal",
              ] as View[]
            ).map((v) => (
              <button
                key={v}
                aria-pressed={view === v}
                className={view === v ? "active" : ""}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>
          <p className="caption">
            Conceptual geometry · Select a component or a system below. Drag to
            orbit.
          </p>
        </div>
        <aside className="system-panel">
          <Label>EXPLORE THE SYSTEMS</Label>
          <div className="system-list">
            {systems.map(([name], i) => (
              <button
                key={name}
                className={selected === i ? "selected" : ""}
                aria-pressed={selected === i}
                onClick={() => {
                  setSelected(i);
                  if (i === 4) setView("thermal");
                  if (view === "exterior") setView("transparent");
                }}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {name}
                <span>＋</span>
              </button>
            ))}
          </div>
          <div className="system-detail" aria-live="polite">
            <Label>{systems[selected][2]}</Label>
            <h3>{systems[selected][0]}</h3>
            <p>{systems[selected][1]}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
const stages = [
  [
    "Charging infrastructure",
    "From grid to vehicle.",
    "AC energy passes through the onboard charger. Compatible DC charging uses external conversion and a separate path to the battery.",
    "SOURCE → CHARGER → BATTERY",
  ],
  [
    "Battery pack",
    "Potential, stored.",
    "Electrical input becomes stored chemical potential. The battery later supplies DC electrical energy to the powertrain.",
    "ELECTRICAL → CHEMICAL POTENTIAL",
  ],
  [
    "Battery management",
    "Intelligence, connected.",
    "Measured voltage, current and temperature inform monitoring and control. State of charge is an estimate, rather than a directly measured quantity.",
    "MEASUREMENTS → ESTIMATES → CONTROL",
  ],
  [
    "Power electronics",
    "Power, given direction.",
    "The inverter uses electronic switching to control three-phase electrical power delivered to the motor.",
    "BATTERY DC → INVERTER → THREE-PHASE AC",
  ],
  [
    "Electric motor",
    "A field becomes a force.",
    "A rotating magnetic field interacts with the rotor to produce torque. This schematic does not simulate electromagnetic field strength.",
    "ELECTRICAL POWER → SHAFT ROTATION",
  ],
  [
    "Mechanical transmission",
    "Rotation becomes traction.",
    "A fixed reduction transfers motor torque to the rear axle and wheels. Gearing changes the relationship between shaft speed and torque.",
    "MOTOR → REDUCTION → DRIVE AXLE",
  ],
  [
    "Movement",
    "Energy, in motion.",
    "Mechanical output moves the vehicle. Real operation also loses energy through electrical resistance, drag, rolling resistance and heat.",
    "MECHANICAL OUTPUT → VEHICLE MOTION",
  ],
  [
    "Regeneration",
    "Some energy returns.",
    "During deceleration, the motor can operate as a generator. Recovery is limited by losses, battery charge acceptance and operating conditions.",
    "WHEELS → MOTOR → INVERTER → BATTERY",
  ],
];
function Journey() {
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(false);
  const [scrollFollow, setScrollFollow] = useState(false);
  const host = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!scrollFollow) return;
    const update = () => {
      const el = host.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(
          0.999,
          -rect.top / Math.max(1, el.offsetHeight - window.innerHeight),
        ),
      );
      setStage(Math.floor(progress * 8));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [scrollFollow]);
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(
      () =>
        setStage((s) => {
          if (s === 7) {
            setAuto(false);
            return s;
          }
          return s + 1;
        }),
      5500,
    );
    return () => clearInterval(timer);
  }, [auto]);
  return (
    <section
      className={"journey section" + (scrollFollow ? " scroll-journey" : "")}
      id="journey"
      ref={host}
    >
      <div className="journey-sticky">
        <div className="section-heading">
          <div>
            <Label>FOLLOW THE ENERGY</Label>
            <h2>
              Every movement.
              <br />
              An extraordinary journey.
            </h2>
          </div>
          <span className="journey-count">
            {String(stage + 1).padStart(2, "0")}
            <small> / 08</small>
          </span>
        </div>
        <div className="journey-layout">
          <div className="journey-scene">
            <SceneWrap
              view={stage === 6 ? "exterior" : "electrical"}
              stage={stage}
              flow
              reverse={stage === 7}
              angle={
                stage === 1 || stage === 2
                  ? "Top"
                  : stage === 4 || stage === 5
                    ? "Rear"
                    : stage === 6
                      ? "Side"
                      : "Perspective"
              }
              station={stage === 0}
            />
            <div className="energy-path" aria-label="Current energy pathway">
              {stages[stage][3]}
            </div>
            <div className="legend">
              <i /> ENERGY DIRECTION{" "}
              <span>— → Illustrative energy, not electron trajectories</span>
            </div>
          </div>
          <div className="journey-copy" aria-live="polite">
            <Label>
              STAGE {String(stage + 1).padStart(2, "0")} / {stages[stage][0]}
            </Label>
            <h3>{stages[stage][1]}</h3>
            <p>{stages[stage][2]}</p>
            <div className="journey-buttons">
              <button
                className="icon"
                aria-label="Previous energy stage"
                disabled={stage === 0}
                onClick={() => {
                  setAuto(false);
                  setStage(stage - 1);
                }}
              >
                <ChevronLeft />
              </button>
              <button
                className="play-journey"
                onClick={() => {
                  if (stage === 7) setStage(0);
                  setAuto(!auto);
                }}
              >
                {auto ? <Pause size={16} /> : <Play size={16} />}{" "}
                {auto ? "Pause journey" : "Play journey"}
              </button>
              <button
                className="icon"
                aria-label="Next energy stage"
                disabled={stage === 7}
                onClick={() => {
                  setAuto(false);
                  setStage(stage + 1);
                }}
              >
                <ChevronRight />
              </button>
            </div>
            <button
              className="text-reset"
              onClick={() => {
                setStage(0);
                setAuto(false);
              }}
            >
              Reset to overview
            </button>
            <label className="scroll-follow">
              <input
                type="checkbox"
                checked={scrollFollow}
                onChange={(e) => {
                  setAuto(false);
                  setScrollFollow(e.target.checked);
                }}
              />{" "}
              Link journey to page scroll
            </label>
          </div>
        </div>
        <div className="stage-nav" aria-label="Energy journey stages">
          {stages.map(([title], i) => (
            <button
              key={title}
              className={stage === i ? "active" : ""}
              aria-current={stage === i ? "step" : undefined}
              onClick={() => {
                setAuto(false);
                setStage(i);
              }}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Slider({
  label,
  value,
  set,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}) {
  return (
    <label className="slider">
      <span>
        {label}
        <output>
          {Number(value.toFixed(1))} <small>{unit}</small>
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
      <span className="slider-bounds">
        <small>
          {min} {unit}
        </small>
        <small>
          {max} {unit}
        </small>
      </span>
    </label>
  );
}
function BatteryLab() {
  const [level, setLevel] = useState("Pack");
  const [explode, setExplode] = useState(0.35);
  const [module, setModule] = useState(0);
  const [reset, setReset] = useState(0);
  return (
    <section className="battery section" id="battery">
      <div className="section-heading">
        <div>
          <Label>BATTERY ARCHITECTURE</Label>
          <h2>Energy, at every scale.</h2>
        </div>
        <p>
          From a single cell to an integrated pack.
          <br />
          Explore the architecture within.
        </p>
      </div>
      <div className="battery-layout">
        <div className="battery-visual">
          <div className="panel-top">
            <span className="mono">
              {level.toUpperCase()} / CONCEPTUAL ASSEMBLY
            </span>
            <button
              className="icon"
              aria-label="Reset battery assembly"
              onClick={() => {
                setExplode(0);
                setLevel("Pack");
                setModule(0);
                setReset(reset + 1);
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <SceneWrap
            kind="battery"
            level={level === "Internal" ? "Cell" : level}
            explode={level === "Internal" ? Math.max(0.55, explode) : explode}
            selected={module}
            onSelect={setModule}
            reset={reset}
            angle="Perspective"
          />
          <div className="battery-scale">
            {["Pack", "Module", "Cell", "Internal"].map((l) => (
              <button
                key={l}
                aria-pressed={level === l}
                className={level === l ? "active" : ""}
                onClick={() => setLevel(l)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <aside className="battery-info">
          <Label>DESIGNED AS A SYSTEM</Label>
          <h3>
            {level === "Pack"
              ? "More than the sum of its cells."
              : level === "Module"
                ? "Individual cells. Shared purpose."
                : level === "Cell"
                  ? "A small store of potential."
                  : "A layered relationship."}
          </h3>
          <p>
            {level === "Pack"
              ? "Protective housing, eight modules, a cooling plate and monitoring electronics form one conceptual assembly."
              : level === "Module"
                ? "Each visual module groups 18 cylindrical cells. This is a geometric illustration; it does not define a real series/parallel wiring design."
                : level === "Cell"
                  ? "The main platform uses one consistent cylindrical format. Cell capacity and electrochemical performance are not specified."
                  : "Current collectors, negative and positive electrodes, electrolyte and separator are simplified layers. This view is an artistic cross-section."}
          </p>
          <Slider
            label="Exploded view"
            value={explode * 100}
            set={(n) => setExplode(n / 100)}
            unit="%"
          />
          <div className="assembly-key">
            <span>
              <i style={{ background: "#c7f432" }} /> CELL MODULES
            </span>
            <span>
              <i style={{ background: "#527dff" }} /> COOLING PLATE
            </span>
            <span>
              <i style={{ background: "#8e9998" }} /> PROTECTIVE HOUSING
            </span>
          </div>
          <p className="caption">
            Selected module: M{String(module + 1).padStart(2, "0")}
            <br />
            Educational visualization. Geometry is conceptual and is not a real
            assembly or service procedure.
          </p>
        </aside>
      </div>
      <Chemistry />
    </section>
  );
}
function Chemistry() {
  const [mode, setMode] = useState("Discharging");
  const [soc, setSoc] = useState(60);
  return (
    <div className="chemistry">
      <div>
        <Label>INSIDE THE CELL</Label>
        <h3>
          Energy stored
          <br />
          in chemistry.
        </h3>
        <p>
          Electrons travel through the external circuit. Lithium ions pass
          through the electrolyte and porous separator.
        </p>
        <div className="mode-tabs">
          {["Charging", "Discharging", "Resting"].map((m) => (
            <button
              key={m}
              className={mode === m ? "active" : ""}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <Slider label="Illustrative state of charge" value={soc} set={setSoc} />
      </div>
      <div
        className={
          "cell-diagram " +
          (mode === "Resting"
            ? "resting"
            : mode === "Charging"
              ? "charging"
              : "discharging")
        }
      >
        <div className="external-path">
          <span>
            e⁻ {mode === "Charging" ? "←" : "→"} EXTERNAL CIRCUIT{" "}
            {mode === "Charging" ? "←" : "→"} e⁻
          </span>
          <b>{mode === "Charging" ? "SOURCE" : "LOAD"}</b>
        </div>
        <div className="cell-inside">
          <div className="electrode negative">
            <strong>−</strong>
            <span>
              Negative
              <br />
              electrode
            </span>
            <b>
              {mode === "Charging"
                ? "Li⁺ received"
                : mode === "Discharging"
                  ? "Li⁺ released"
                  : "Equilibrium"}
            </b>
          </div>
          <div className="electrolyte">
            <span>Li⁺ {mode === "Charging" ? "←" : "→"}</span>
            <i />
            <i />
            <i />
            <small>Electrolyte</small>
          </div>
          <div className="separator">
            <span>SEPARATOR</span>
          </div>
          <div className="electrolyte">
            <span>Li⁺ {mode === "Charging" ? "←" : "→"}</span>
            <i />
            <i />
            <i />
          </div>
          <div className="electrode positive">
            <strong>＋</strong>
            <span>
              Positive
              <br />
              electrode
            </span>
            <b>
              {mode === "Charging"
                ? "Li⁺ released"
                : mode === "Discharging"
                  ? "Li⁺ received"
                  : "Equilibrium"}
            </b>
          </div>
        </div>
        <div className="soc-bar">
          <span style={{ width: soc + "%" }} />
        </div>
        <p className="caption">
          {mode === "Resting"
            ? "No net current in this idealized resting state."
            : mode === "Charging"
              ? "Charging: ions move from positive to negative electrode."
              : "Discharging: ions move from negative to positive electrode."}{" "}
          Illustrative ion motion; not a molecular simulation. SOC slider
          changes the display only.
        </p>
      </div>
    </div>
  );
}
function Calculators() {
  const [tab, setTab] = useState("Charging");
  const [capacity, setCapacity] = useState(75);
  const [start, setStart] = useState(20);
  const [target, setTarget] = useState(80);
  const [power, setPower] = useState(11);
  const [eff, setEff] = useState(90);
  const [reserve, setReserve] = useState(10);
  const [consumption, setConsumption] = useState(170);
  const [chargingMode, setChargingMode] = useState("AC");
  const charge = chargingEstimate(capacity, start, target, power, eff);
  const range = rangeEstimate(capacity, start, reserve, consumption);
  const isCharge = tab === "Charging";
  return (
    <section className="calculators section" id="charging">
      <div className="section-heading">
        <div>
          <Label>THE NUMBERS BEHIND THE MOVEMENT</Label>
          <h2>
            {isCharge
              ? "Ready for the next movement."
              : "Go further. Understand why."}
          </h2>
        </div>
      </div>
      <div className="calculator-shell">
        <div className="calculator-inputs">
          <div className="calc-tabs">
            {["Charging", "Range"].map((t) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                aria-pressed={tab === t}
                onClick={() => setTab(t)}
              >
                {t === "Charging" ? <Zap size={18} /> : <Maximize size={18} />}{" "}
                {t} estimator
              </button>
            ))}
          </div>
          <Slider
            label="Usable battery capacity"
            value={capacity}
            set={setCapacity}
            min={20}
            max={120}
            unit="kWh"
          />
          <Slider
            label="Starting state of charge"
            value={start}
            set={setStart}
          />
          {isCharge ? (
            <>
              <Slider
                label="Target state of charge"
                value={target}
                set={setTarget}
              />
              <div className="mode-tabs">
                {["AC", "DC"].map((m) => (
                  <button
                    key={m}
                    className={chargingMode === m ? "active" : ""}
                    aria-pressed={chargingMode === m}
                    onClick={() => {
                      setChargingMode(m);
                      setPower(m === "AC" ? 11 : 50);
                    }}
                  >
                    {m} charging
                  </button>
                ))}
              </div>
              <Slider
                label="Constant source-side power"
                value={power}
                set={setPower}
                min={1}
                max={chargingMode === "AC" ? 22 : 250}
                unit="kW"
              />
              <Slider
                label="Assumed charging efficiency"
                value={eff}
                set={setEff}
                min={50}
                max={100}
              />
            </>
          ) : (
            <>
              <Slider
                label="Reserve state of charge"
                value={reserve}
                set={setReserve}
              />
              <Slider
                label="Assumed energy consumption"
                value={consumption}
                set={setConsumption}
                min={80}
                max={350}
                unit="Wh/km"
              />
              <div className="mode-tabs">
                <button onClick={() => setConsumption(150)}>Urban · 150</button>
                <button onClick={() => setConsumption(200)}>
                  Highway · 200
                </button>
                <button onClick={() => setConsumption(240)}>Cold · 240</button>
              </div>
              <p className="caption">
                Scenario buttons select explicit illustrative consumption
                assumptions, not measured vehicle results.
              </p>
            </>
          )}
        </div>
        <div className="calculator-result" aria-live="polite">
          <Label>
            {isCharge
              ? "APPROXIMATE CHARGING TIME"
              : "ESTIMATED REMAINING RANGE"}
          </Label>
          <div className="big-result">
            {isCharge
              ? charge.hours < 1
                ? Math.round(charge.hours * 60)
                : charge.hours.toFixed(1)
              : Math.round(range.range)}
            <span>{isCharge ? (charge.hours < 1 ? "min" : "hrs") : "km"}</span>
          </div>
          <div className="charge-graphic">
            {Array.from({ length: 20 }, (_, i) => (
              <span
                key={i}
                className={i < (isCharge ? target : start) / 5 ? "filled" : ""}
              />
            ))}
          </div>
          <div className="result-stats">
            <div>
              <span>
                {isCharge ? "Battery energy added" : "Available battery energy"}
              </span>
              <strong>
                {(isCharge ? charge.energy : range.energy).toFixed(1)} kWh
              </strong>
            </div>
            <div>
              <span>
                {isCharge ? "Source energy required" : "Assumed consumption"}
              </span>
              <strong>
                {isCharge
                  ? charge.source.toFixed(1) + " kWh"
                  : consumption + " Wh/km"}
              </strong>
            </div>
          </div>
          <p className="formula">
            {isCharge
              ? "t = ΔE ÷ (Psource × η)"
              : "range = Eavailable × 1000 ÷ consumption"}
          </p>
          <p className="caption">
            <CircleHelp size={15} />
            {isCharge
              ? `Constant source-side power and efficiency. ${chargingMode === "AC" ? "Onboard AC-to-DC conversion." : "External DC conversion; onboard AC charger bypassed."} Real charging varies with temperature, SOC and equipment limits. No tapering model is applied.`
              : "Simplified energy budget. Weather, speed, terrain and auxiliary loads affect real consumption. This is not a certified driving-range prediction."}
          </p>
          {(isCharge ? target < start : reserve > start) && (
            <p className="input-note">
              {isCharge
                ? "Target is below starting charge. No charging energy required."
                : "Reserve exceeds starting charge. Available range is zero."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
function Powertrain() {
  const [frequency, setFrequency] = useState(80);
  const [pairs, setPairs] = useState(4);
  const [explode, setExplode] = useState(0);
  return (
    <section className="powertrain section" id="powertrain">
      <div className="section-heading">
        <div>
          <Label>ELECTRIC MOTOR LAB</Label>
          <h2>
            Electricity becomes
            <br />
            movement.
          </h2>
        </div>
        <p>
          A rotating field. A magnetic rotor.
          <br />
          One elegant transformation.
        </p>
      </div>
      <div className="motor-layout">
        <div className="motor-scene">
          <SceneWrap
            kind="motor"
            explode={explode}
            motorSpeed={motorRPM(frequency, pairs)}
          />
          <div className="motor-key mono">
            COPPER WINDINGS / STATOR / ROTOR / SHAFT
          </div>
        </div>
        <div className="motor-controls">
          <Label>IDEAL SYNCHRONOUS SPEED</Label>
          <div className="rpm">
            {motorRPM(frequency, pairs).toLocaleString()}
            <span>RPM</span>
          </div>
          <Slider
            label="Electrical frequency"
            value={frequency}
            set={setFrequency}
            min={0}
            max={200}
            unit="Hz"
          />
          <Slider
            label="Pole pairs"
            value={pairs}
            set={setPairs}
            min={1}
            max={8}
            unit="pairs"
          />
          <Slider
            label="Separate assembly"
            value={explode * 100}
            set={(v) => setExplode(v / 100)}
          />
          <Waveforms />
          <p className="caption">
            n = 60f / p. Ideal synchronous steady state. Animation is slowed for
            clarity and does not depict calculated RPM. Magnetic forces,
            switching and torque control are not simulated.
          </p>
        </div>
      </div>
    </section>
  );
}
function Waveforms() {
  return (
    <svg
      viewBox="0 0 400 95"
      role="img"
      aria-label="Three sinusoidal phase waveforms, 120 electrical degrees apart"
    >
      <path d="M0 47H400" stroke="currentColor" opacity=".2" />
      {["#697f65", "#527dff", "#aa764e"].map((color, k) => (
        <polyline
          key={color}
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={Array.from(
            { length: 201 },
            (_, i) =>
              `${i * 2},${47 - 30 * phaseValues((i / 200) * Math.PI * 4)[k]}`,
          ).join(" ")}
        />
      ))}
      <text x="0" y="93" fill="currentColor" fontSize="11">
        PHASE A / B / C · 120° DISPLACEMENT
      </text>
    </svg>
  );
}
function Campaign() {
  return (
    <section className="campaign section">
      <Label>THE POWER TO MOVE.</Label>
      <h2>
        From electrons
        <br />
        to <em>possibility.</em>
      </h2>
      <div className="campaign-grid">
        {[
          ["energy-engineered", "Energy, engineered."],
          ["beneath-surface", "Beneath the surface."],
          ["cell-to-motion", "From cell to motion."],
          ["intelligence-motion", "Intelligence in motion."],
        ].map(([file, title]) => (
          <a key={file} href={"/assets/" + file + ".svg"} download>
            <img
              src={"/assets/" + file + ".svg"}
              alt={title + " — original VOLT campaign composition"}
              loading="lazy"
            />
            <span>
              {title}
              <small>SVG / DOWNLOAD</small>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <Wordmark />
        <span>THE ARCHITECTURE OF ENERGY.</span>
        <a href="#">Back to top ↑</a>
      </div>
      <div className="footer-bottom">
        <p>{disclosure}</p>
        <div>
          <a href="/specifications">Concept specifications</a>
          <a href="/TECHNICAL_REFERENCES.md">Technical references</a>
          <a href="/assets/architecture.svg" download>
            Download architecture diagram
          </a>
        </div>
        <span>
          INDEPENDENT DESIGN EXPLORATION
          <br />© VOLT CONCEPT 2026
        </span>
      </div>
    </footer>
  );
}
function Dashboard() {
  const [scenario, setScenario] = useState<Scenario>("urban");
  const [energy, setEnergy] = useState(56.25);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [thermal, setThermal] = useState(false);
  const [module, setModule] = useState(0);
  const [cell, setCell] = useState(0);
  const [balancing, setBalancing] = useState(false);
  const [chargePower, setChargePower] = useState(50);
  const [history, setHistory] = useState<number[]>([56.25]);
  const power =
    scenario === "charging" ? -chargePower * 0.9 : scenarios[scenario].power;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setEnergy((e) => stepEnergy(e, power, speed));
    }, 1000);
    return () => clearInterval(timer);
  }, [running, power, speed]);
  useEffect(() => {
    setHistory((h) => [...h.slice(-59), energy]);
  }, [energy]);
  const soc = (energy / 75) * 100;
  const cellV =
    3.3 + (0.8 * soc) / 100 + (balancing ? 0 : ((cell % 7) - 3) * 0.005);
  return (
    <main className="dashboard section" id="main">
      <div className="section-heading">
        <div>
          <Label>SIMULATED SYSTEMS / V1</Label>
          <h1>Energy Control Centre.</h1>
        </div>
        <span className="live-status">
          {running ? "SIMULATION RUNNING" : "SIMULATION PAUSED"}
        </span>
      </div>
      <div className="dashboard-stats">
        <div>
          <Label>ESTIMATED STATE OF CHARGE</Label>
          <strong>
            {soc.toFixed(1)}
            <small>%</small>
          </strong>
        </div>
        <div>
          <Label>REMAINING ENERGY</Label>
          <strong>
            {energy.toFixed(2)}
            <small>kWh</small>
          </strong>
        </div>
        <div>
          <Label>BATTERY POWER</Label>
          <strong>
            {power > 0 ? "+" : ""}
            {power.toFixed(1)}
            <small>kW</small>
          </strong>
        </div>
        <div>
          <Label>ENERGY-BUDGET RANGE</Label>
          <strong>
            {Math.round(
              rangeEstimate(75, soc, 10, scenarios[scenario].consumption).range,
            )}
            <small>km</small>
          </strong>
        </div>
      </div>
      <div className="dashboard-main">
        <div className="dashboard-vehicle">
          <div className="panel-top">
            <span className="mono">
              {scenarios[scenario].label.toUpperCase()}
            </span>
            <button
              className="small-button"
              aria-pressed={thermal}
              onClick={() => setThermal(!thermal)}
            >
              {thermal ? "Hide thermal" : "Show thermal"}
            </button>
          </div>
          <SceneWrap
            view={thermal ? "thermal" : "electrical"}
            flow={running}
            reverse={power < 0}
            onSelect={setModule}
          />
          <div className="energy-path">
            {power < 0
              ? "SOURCE / WHEELS → BATTERY"
              : "BATTERY → INVERTER → MOTOR → WHEELS"}
          </div>
          <p className="caption">
            Positive power depletes battery energy; negative power adds energy.
            Thermal colours are illustrative, without a heat-transfer model.
          </p>
        </div>
        <aside className="dashboard-controls">
          <Label>SCENARIO CONTROLS</Label>
          {Object.entries(scenarios).map(([key, s]) => (
            <button
              key={key}
              className={scenario === key ? "selected" : ""}
              onClick={() => setScenario(key as Scenario)}
            >
              {s.label}
              <span>{scenario === key ? "●" : "○"}</span>
            </button>
          ))}
          <Slider
            label="Simulation speed"
            value={speed}
            set={setSpeed}
            min={1}
            max={60}
            unit="×"
          />
          {scenario === "charging" && (
            <Slider
              label="Source charging power · η 90%"
              value={chargePower}
              set={setChargePower}
              min={1}
              max={150}
              unit="kW"
            />
          )}
          <div className="simulation-actions">
            <button className="primary" onClick={() => setRunning(!running)}>
              {running ? <Pause size={16} /> : <Play size={16} />}{" "}
              {running ? "Pause" : "Start"} simulation
            </button>
            <button
              className="icon"
              aria-label="Reset simulation"
              onClick={() => {
                setRunning(false);
                setEnergy(56.25);
                setScenario("urban");
                setSpeed(1);
                setHistory([56.25]);
                setThermal(false);
                setModule(0);
                setCell(0);
                setBalancing(false);
                setChargePower(50);
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </aside>
      </div>
      <div className="dashboard-lower">
        <div>
          <Label>
            SIMULATED CELL MONITORING / MODULE M
            {String(module + 1).padStart(2, "0")}
          </Label>
          <div className="module-select">
            {Array.from({ length: 8 }, (_, i) => (
              <button
                key={i}
                className={module === i ? "active" : ""}
                onClick={() => setModule(i)}
              >
                M{i + 1}
              </button>
            ))}
          </div>
          <div className="cell-grid">
            {Array.from({ length: 18 }, (_, i) => (
              <button
                key={i}
                aria-label={"Inspect cell " + (i + 1)}
                aria-pressed={cell === i}
                className={cell === i ? "selected" : ""}
                onClick={() => setCell(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p>
            Cell {cell + 1} · {cellV.toFixed(3)} V synthetic voltage · SOC{" "}
            {soc.toFixed(1)}% estimated
          </p>
          <button
            className="small-button"
            aria-pressed={balancing}
            onClick={() => setBalancing(!balancing)}
          >
            {balancing ? "Disable" : "Enable"} balancing illustration
          </button>
          <p className="caption">
            Voltage is synthetic and linearly related to shared SOC for display
            only. Balancing equalizes displayed offsets without changing pack
            energy. No real cell chemistry, SOH or protection thresholds are
            modeled.
          </p>
        </div>
        <div>
          <Label>BATTERY ENERGY / RECENT SIMULATION SAMPLES</Label>
          <svg
            className="history-chart"
            viewBox="0 0 500 170"
            role="img"
            aria-label={`Battery energy history. Current energy ${energy.toFixed(2)} kWh, scale zero to 75 kWh.`}
          >
            <path
              d="M35 15V140H490M35 77H490"
              fill="none"
              stroke="#8c9894"
              opacity=".4"
            />
            <polyline
              points={history
                .map(
                  (v, i) =>
                    `${35 + (i / Math.max(1, history.length - 1)) * 450},${140 - (v / 75) * 125}`,
                )
                .join(" ")}
              fill="none"
              stroke="#4c684c"
              strokeWidth="3"
            />
            <text x="0" y="20">
              75
            </text>
            <text x="7" y="140">
              0
            </text>
            <text x="35" y="163">
              kWh · one sample per energy update
            </text>
          </svg>
          <p className="caption">
            Enew = clamp(E − Pbattery × Δt / 3600, 0, 75). Fixed illustrative
            scenario power; no vehicle dynamics. Charging power shown after
            assumed 90% source-to-battery efficiency. Paused values describe the
            selected scenario, not active energy transfer.
          </p>
        </div>
      </div>
    </main>
  );
}
function Specifications() {
  return (
    <main className="section specs-page" id="main">
      <Label>V1 / CONCEPT DOCUMENTATION</Label>
      <h1>Designed around energy.</h1>
      <p className="specs-intro">
        An original single-motor electric mobility architecture. The values
        below are educational model parameters, not tested product
        specifications.
      </p>
      {[
        [
          "Vehicle architecture",
          "Original procedural crossover; rear single-motor skateboard layout. Geometry is artistic and has no crash, aerodynamic or structural validation.",
        ],
        [
          "Battery platform",
          "Eight visual modules, each containing 18 cylindrical representations. No cell chemistry, electrical topology or validated cell capacity specified. Calculator default: adjustable 75 kWh usable energy assumption.",
        ],
        [
          "Electric powertrain",
          "Simplified permanent-magnet synchronous motor, three-phase inverter and fixed reduction. No torque, power or performance rating claimed.",
        ],
        [
          "Charging architecture",
          "Separate conceptual AC/onboard-conversion and DC/external-conversion paths. Constant source-power estimator with adjustable efficiency. No real charging curve or compatibility validation.",
        ],
        [
          "Thermal management",
          "Illustrative liquid pathway and temperature colours. No computational fluid dynamics, temperature prediction or safety analysis.",
        ],
        [
          "Battery management",
          "Voltage, current and temperature monitoring concepts; estimated SOC. Dashboard values are synthetic and derive from the energy-budget model.",
        ],
        [
          "Control systems",
          "Shared conceptual battery energy state, bounded between zero and assumed usable capacity. Scenarios use explicit fixed battery-power assumptions.",
        ],
        ["Conceptual limitations", disclosure],
      ].map(([title, text]) => (
        <article key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </article>
      ))}
      <a className="primary" href="/assets/architecture.svg" download>
        Download conceptual architecture
      </a>
    </main>
  );
}
function App() {
  const path = window.location.pathname;
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navigation />
      {path === "/control-centre" ? (
        <Dashboard />
      ) : path === "/specifications" ? (
        <Specifications />
      ) : (
        <main id="main">
          <Hero />
          <Manifesto />
          <Architecture />
          <Journey />
          <BatteryLab />
          <Calculators />
          <Powertrain />
          <section className="control-invitation section">
            <Label>INTELLIGENCE IN EVERY MOVEMENT</Label>
            <h2>
              Take a seat
              <br />
              at the controls.
            </h2>
            <p>
              Explore a connected energy model.
              <br />
              Change the scenario. See the system respond.
            </p>
            <a href="/control-centre" className="primary">
              Enter the Control Centre <span>＋</span>
            </a>
            <div className="signal-art" aria-hidden="true">
              {Array.from({ length: 26 }, (_, i) => (
                <i
                  key={i}
                  style={{ height: 40 + Math.sin(i * 0.4) * 90 + 100 + "px" }}
                />
              ))}
            </div>
          </section>
          <Campaign />
        </main>
      )}
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
